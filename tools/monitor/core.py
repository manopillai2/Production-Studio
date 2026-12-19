"""Session monitor core (Windows, standard library only): reads Claude sessions, processes and resources,
and holds (suspends) lower-priority jobs when memory gets tight. No window code here, so it can be tested."""
import ctypes as C
import ctypes.wintypes as W
import glob
import json
import os
import re
import subprocess
import threading
import time
from datetime import datetime

HOME = os.path.expanduser("~/.claude")
HERE = os.path.dirname(os.path.abspath(__file__))
STATE_FILE = os.path.join(HERE, "state.json")
LOG_FILE = os.path.join(HERE, "monitor.log")  # what the monitor did and why (holds, releases, kills it saw, resumes)
MEM_LOG = os.path.join(HERE, "memory.csv")  # one row every ~5 s: the worst memory reading of that stretch
NO_WINDOW = 0x08000000

k32 = C.WinDLL("kernel32", use_last_error=True)
ntdll = C.WinDLL("ntdll")
k32.OpenProcess.restype = W.HANDLE
k32.OpenProcess.argtypes = [W.DWORD, W.BOOL, W.DWORD]
k32.CloseHandle.argtypes = [W.HANDLE]
k32.CreateToolhelp32Snapshot.restype = W.HANDLE
k32.ReadProcessMemory.argtypes = [W.HANDLE, C.c_void_p, C.c_void_p, C.c_size_t, C.POINTER(C.c_size_t)]
ntdll.NtSuspendProcess.argtypes = [W.HANDLE]
ntdll.NtResumeProcess.argtypes = [W.HANDLE]
ntdll.NtQueryInformationProcess.argtypes = [W.HANDLE, C.c_int, C.c_void_p, W.ULONG, C.POINTER(W.ULONG)]

QUERY_LIMITED, SUSPEND_RESUME = 0x1000, 0x0800


# ---------- processes ----------
class PROCESSENTRY32(C.Structure):
    _fields_ = [("dwSize", W.DWORD), ("cntUsage", W.DWORD), ("th32ProcessID", W.DWORD),
                ("th32DefaultHeapID", C.c_size_t), ("th32ModuleID", W.DWORD), ("cntThreads", W.DWORD),
                ("th32ParentProcessID", W.DWORD), ("pcPriClassBase", W.LONG), ("dwFlags", W.DWORD),
                ("szExeFile", W.WCHAR * 260)]


class UNICODE_STRING(C.Structure):
    _fields_ = [("Length", W.USHORT), ("MaximumLength", W.USHORT), ("Buffer", C.c_void_p)]


def list_processes():
    """{pid: (parent_pid, exe_name_lower)}"""
    snap = k32.CreateToolhelp32Snapshot(0x2, 0)
    e = PROCESSENTRY32()
    e.dwSize = C.sizeof(e)
    out = {}
    ok = k32.Process32FirstW(W.HANDLE(snap), C.byref(e))
    while ok:
        out[e.th32ProcessID] = (e.th32ParentProcessID, e.szExeFile.lower())
        ok = k32.Process32NextW(W.HANDLE(snap), C.byref(e))
    k32.CloseHandle(snap)
    return out


def times(pid):
    """(creation_time, cpu_seconds) or None. Creation time guards against reused process ids."""
    h = k32.OpenProcess(QUERY_LIMITED, False, pid)
    if not h:
        return None
    c, x, kt, ut = W.FILETIME(), W.FILETIME(), W.FILETIME(), W.FILETIME()
    ok = k32.GetProcessTimes(W.HANDLE(h), C.byref(c), C.byref(x), C.byref(kt), C.byref(ut))
    k32.CloseHandle(h)
    if not ok:
        return None
    val = lambda f: (f.dwHighDateTime << 32) | f.dwLowDateTime
    return val(c), (val(kt) + val(ut)) / 1e7


def command_line(pid):
    h = k32.OpenProcess(QUERY_LIMITED, False, pid)
    if not h:
        return ""
    size = W.ULONG(0)
    ntdll.NtQueryInformationProcess(h, 60, None, 0, C.byref(size))
    text = ""
    if size.value:
        buf = C.create_string_buffer(size.value)
        if ntdll.NtQueryInformationProcess(h, 60, buf, size, C.byref(size)) == 0:
            u = UNICODE_STRING.from_buffer(buf)
            if u.Buffer:
                text = C.wstring_at(u.Buffer, u.Length // 2)
    k32.CloseHandle(h)
    return text


_session_of = {}  # (pid, created) -> session id ('' when none)


def session_of(pid, created):
    """CLAUDE_CODE_SESSION_ID from the process's own environment. Claude gives it to everything it starts, so a job
    whose parent shell has exited can still be traced. Only that one variable is kept."""
    key = (pid, created)
    if key not in _session_of:
        _session_of[key] = _read_session_id(pid)
    return _session_of[key]


def _read_session_id(pid):
    h = k32.OpenProcess(0x0410, False, pid)  # query information + read memory
    if not h:
        return ""

    def read(address, size):
        buf, got = C.create_string_buffer(size), C.c_size_t(0)
        ok = k32.ReadProcessMemory(W.HANDLE(h), C.c_void_p(address), buf, size, C.byref(got))
        return buf.raw[:got.value] if ok else b""

    try:
        basic = (C.c_void_p * 6)()  # PROCESS_BASIC_INFORMATION; [1] is the PEB address (64-bit Windows)
        if ntdll.NtQueryInformationProcess(h, 0, basic, C.sizeof(basic), None) != 0 or not basic[1]:
            return ""
        params = int.from_bytes(read(basic[1] + 0x20, 8), "little")
        env = int.from_bytes(read(params + 0x80, 8), "little") if params else 0
        size = int.from_bytes(read(params + 0x3F0, 8), "little") if env else 0
        if not 0 < size < 1_000_000:
            return ""
        block = read(env, size).decode("utf-16-le", "replace")
        m = re.search(r"(?:^|\0)CLAUDE_CODE_SESSION_ID=([0-9a-f-]{36})", block)
        return m.group(1) if m else ""
    finally:
        k32.CloseHandle(h)


def set_suspended(pid, created, suspend):
    """Suspend or resume one process, only if it is still the same process. Returns success."""
    t = times(pid)
    if not t or t[0] != created:
        return False
    h = k32.OpenProcess(SUSPEND_RESUME, False, pid)
    if not h:
        return False
    status = (ntdll.NtSuspendProcess if suspend else ntdll.NtResumeProcess)(h)
    k32.CloseHandle(h)
    return status == 0


class KEY_EVENT(C.Structure):
    _fields_ = [("bKeyDown", W.BOOL), ("wRepeatCount", W.WORD), ("wVirtualKeyCode", W.WORD),
                ("wVirtualScanCode", W.WORD), ("uChar", W.WCHAR), ("dwControlKeyState", W.DWORD)]


class INPUT_RECORD(C.Structure):
    class _U(C.Union):
        _fields_ = [("KeyEvent", KEY_EVENT)]
    _anonymous_ = ("U",)
    _fields_ = [("EventType", W.WORD), ("U", _U)]


k32.CreateFileW.restype = W.HANDLE
k32.CreateFileW.argtypes = [W.LPCWSTR, W.DWORD, W.DWORD, C.c_void_p, W.DWORD, W.DWORD, W.HANDLE]
k32.WriteConsoleInputW.argtypes = [W.HANDLE, C.c_void_p, W.DWORD, C.POINTER(W.DWORD)]
k32.AttachConsole.argtypes = [W.DWORD]
_console_lock = threading.Lock()


def _keys(text):
    out = []
    for ch in text:
        for down in (1, 0):
            r = INPUT_RECORD()
            r.EventType = 1  # KEY_EVENT
            r.KeyEvent.bKeyDown, r.KeyEvent.wRepeatCount, r.KeyEvent.uChar = down, 1, ch
            out.append(r)
    return out


def type_into(pid, text, submit=True):
    """Type text into the console of process pid, as if the owner typed it, then press Enter (a moment later, so a
    terminal UI does not take the Enter as part of a paste). Returns True when the keys were handed to the console."""
    with _console_lock:
        k32.FreeConsole()
        if not k32.AttachConsole(pid):
            return False
        try:
            h = k32.CreateFileW("CONIN$", 0xC0000000, 3, None, 3, 0, None)  # read+write, share read+write, open existing
            if not h or h == W.HANDLE(-1).value:
                return False
            try:
                def send(records):
                    arr = (INPUT_RECORD * len(records))(*records)
                    n = W.DWORD(0)
                    return bool(k32.WriteConsoleInputW(h, arr, len(records), C.byref(n))) and n.value == len(records)
                ok = send(_keys(text))
                if ok and submit:
                    time.sleep(0.4)
                    ok = send(_keys("\r"))
                return ok
            finally:
                k32.CloseHandle(h)
        finally:
            k32.FreeConsole()


# ---------- resources ----------
class MEMSTAT(C.Structure):
    _fields_ = [("dwLength", W.DWORD), ("dwMemoryLoad", W.DWORD), ("ullTotalPhys", C.c_ulonglong),
                ("ullAvailPhys", C.c_ulonglong), ("ullTotalPageFile", C.c_ulonglong),
                ("ullAvailPageFile", C.c_ulonglong), ("ullTotalVirtual", C.c_ulonglong),
                ("ullAvailVirtual", C.c_ulonglong), ("ullAvailExtendedVirtual", C.c_ulonglong)]


def memory():
    m = MEMSTAT()
    m.dwLength = C.sizeof(m)
    k32.GlobalMemoryStatusEx(C.byref(m))
    ram = 100 * (1 - m.ullAvailPhys / m.ullTotalPhys)
    commit = 100 * (1 - m.ullAvailPageFile / m.ullTotalPageFile)
    return {"ram": ram, "commit": commit, "free_gb": m.ullAvailPhys / 2**30}


def effective_level(mem, st):
    """One number the governor acts on. Percentages alone missed real shortages (Claude Code killed jobs while the
    reading was 63%), so the free gigabytes count too: below the limits the level is lifted to the matching threshold."""
    level = max(mem["ram"], mem["commit"])
    free = mem["free_gb"]
    if free <= st["critical_free_gb"]:
        return max(level, st["critical"])
    if free <= st["high_free_gb"]:
        return max(level, st["high"])
    if free < st["resume_free_gb"]:
        return max(level, st["resume"] + 1)  # not enough room to let anything go yet
    return level


_cpu_last = None


def cpu_percent():
    global _cpu_last
    i, kt, ut = W.FILETIME(), W.FILETIME(), W.FILETIME()
    k32.GetSystemTimes(C.byref(i), C.byref(kt), C.byref(ut))
    val = lambda f: (f.dwHighDateTime << 32) | f.dwLowDateTime
    now = (val(i), val(kt) + val(ut))
    prev, _cpu_last = _cpu_last, now
    if not prev or now[1] == prev[1]:
        return 0.0
    return max(0.0, min(100.0, 100 * (1 - (now[0] - prev[0]) / (now[1] - prev[1]))))


def gpu():
    try:
        out = subprocess.run(["nvidia-smi", "--query-gpu=utilization.gpu,memory.used,memory.total",
                              "--format=csv,noheader,nounits"], capture_output=True, text=True, stdin=subprocess.DEVNULL,
                             timeout=20, creationflags=NO_WINDOW).stdout.splitlines()[0]
        util, used, total = (float(x) for x in out.split(","))
        return {"util": util, "vram": 100 * used / total}
    except Exception as e:
        append_log(os.path.join(os.path.dirname(os.path.abspath(__file__)), "monitor.log"),
                   f"{time.strftime('%Y-%m-%d %H:%M:%S')} GPU read failed: {type(e).__name__}: {e}")
        return None


# ---------- sessions ----------
MEMORY_ERROR = re.compile(r"heap out of memory|CUDA out of memory|std::bad_alloc|\bMemoryError\b|Cannot allocate memory|"
                          r"\bENOMEM\b|not enough memory resources|paging file is too small", re.I)
# Claude Code's own protection kills a session's background jobs when the machine is critically short of memory and tells
# the session not to restart them. That notice is the only trace, so it is read here.
REAPED = re.compile(r"<task-id>(\w+)</task-id>.*?<summary>(.*?)</summary>", re.S)
STATUS_TEXT = {"busy": "Working", "idle": "Idle", "shell": "Background task running", "waiting": "NEEDS YOU"}


def clean(text, limit=220):
    text = re.sub(r"<[^>]{1,60}>", " ", str(text or ""))
    text = re.sub(r"[*`#|>]+", "", text)
    text = re.sub(r"\s+", " ", text).strip()
    return text if len(text) <= limit else text[:limit - 1].rstrip() + "…"


def plain_step(tool, what):
    """One readable phrase for a tool call."""
    if tool in ("Bash", "PowerShell", "Agent") and what:
        return what
    verb = {"Read": "Reading", "Edit": "Editing", "Write": "Writing", "Grep": "Searching for", "Glob": "Finding files"}.get(tool)
    if verb:
        return f"{verb} {what}".strip()
    if tool.startswith("mcp__"):
        parts = tool.split("__")
        return f"Using {parts[1].replace('-', ' ').replace('_', ' ')}: {parts[-1].replace('_', ' ')}"
    return f"{tool} {what}".strip()


# things that arrive as "user" text but were not typed by the owner
NOT_THE_OWNER = ("<", "[Request interrupted", "[Cross-session", "[Artifact", "[Image", "Tool loaded", "Workspace manager check",
                 "This session is being continued", "Base directory for this skill", "Caveat:", "Another Claude session")


def owner_prompt(entry):
    """The text the owner typed in this transcript entry, or ''."""
    if entry.get("isMeta") or entry.get("isCompactSummary"):
        return ""
    if entry.get("type") == "attachment":
        a = entry.get("attachment") or {}
        content = a.get("prompt") if a.get("type") == "queued_command" else None
    else:
        content = (entry.get("message") or {}).get("content")
    if isinstance(content, list):
        if any(isinstance(b, dict) and b.get("type") == "tool_result" for b in content):
            return ""
        content = " ".join(b.get("text", "") for b in content if isinstance(b, dict) and b.get("type") == "text")
    text = re.sub(r"<(pasted_content|system-reminder)[^>]*>.*?</\1[^>]*>", " ", str(content or ""), flags=re.S).strip()
    return "" if not text or text.startswith(NOT_THE_OWNER) else clean(text, 700)


def parse_transcript(lines):
    info = {"title": "", "asked": "", "doing": "", "said": "", "summary": "", "memory_error": False,
            "prompts": [], "reply": "", "reaped": []}
    error_age = 99
    reaped = {}  # task id -> {"id", "summary", "ts"}: jobs Claude Code stopped for low memory since the owner last wrote
    for line in lines:
        try:
            d = json.loads(line)
        except Exception:
            continue
        kind = d.get("type")
        if d.get("isSidechain"):
            continue
        if "running low on memory" in line and "task-notification" in line:
            text = d.get("content") if isinstance(d.get("content"), str) else json.dumps((d.get("message") or {}).get("content"))
            m = REAPED.search(text.replace("\\n", "\n"))
            if m and m.group(1) not in reaped:
                try:
                    ts = datetime.fromisoformat(str(d.get("timestamp", "")).replace("Z", "+00:00")).timestamp()
                except ValueError:
                    ts = 0
                reaped[m.group(1)] = {"id": m.group(1), "summary": clean(m.group(2), 160), "ts": ts}
            continue
        if kind == "ai-title":
            info["title"] = d.get("aiTitle", "")
        elif kind == "last-prompt":
            p = d.get("lastPrompt", "")
            if not p.lstrip().startswith(NOT_THE_OWNER):
                info["asked"] = clean(p)
        elif kind == "system" and d.get("subtype") == "away_summary":
            info["summary"] = clean(d.get("content"), 300)
        elif kind in ("assistant", "user", "attachment"):
            if kind != "assistant":
                typed = owner_prompt(d)
                if typed and typed not in info["prompts"][-1:]:
                    info["prompts"].append(typed)
                    info["asked"] = clean(typed)
                if typed:
                    reaped.clear()  # the owner wrote after the kill: they know, and may have restarted it
            content = (d.get("message") or {}).get("content")
            if not isinstance(content, list):
                continue
            for b in content:
                if not isinstance(b, dict):
                    continue
                if kind == "assistant" and b.get("type") == "text" and b.get("text", "").strip():
                    info["said"] = clean(b["text"])
                    info["reply"] = b["text"].strip()[-1200:]
                    error_age += 1
                elif kind == "assistant" and b.get("type") == "tool_use":
                    i = b.get("input") or {}
                    what = i.get("description") or os.path.basename(str(i.get("file_path", ""))) or i.get("pattern") or ""
                    info["doing"] = clean(plain_step(b.get("name", ""), str(what)))
                    error_age += 1
                elif b.get("type") == "tool_result" and b.get("is_error") and MEMORY_ERROR.search(json.dumps(b.get("content"))):
                    error_age = 0
    info["memory_error"] = error_age < 4
    info["reaped"] = list(reaped.values())
    return info


_cache = {}


def transcript_info(session_id):
    hits = glob.glob(os.path.join(HOME, "projects", "*", session_id + ".jsonl"))
    if not hits:
        return {}
    path = hits[0]
    st = os.stat(path)
    key = (st.st_mtime, st.st_size)
    old = _cache.get(path)
    if old and old[0] == key:
        return old[1]
    for tail in (600_000, 8_000_000):  # request dumps can be huge: look further back only when needed
        with open(path, "rb") as f:
            f.seek(max(0, st.st_size - tail))
            lines = f.read().decode("utf-8", "replace").splitlines()
        info = parse_transcript([ln for ln in lines if not ln.startswith('{"type":"api-request')])
        if (info["doing"] and info["prompts"]) or tail >= st.st_size or old:
            break
    if old:  # a long reply can push the title or question out of the tail: keep the earlier value
        for k in ("title", "asked", "summary", "doing", "said", "reply"):
            info[k] = info[k] or old[1].get(k, "")
        earlier = [p for p in old[1].get("prompts", []) if p not in info["prompts"]]
        info["prompts"] = earlier + info["prompts"]
    if not info["prompts"] and info["asked"]:
        info["prompts"] = [info["asked"]]
    info["prompts"] = info["prompts"][-5:]
    info["mtime"] = st.st_mtime  # when the transcript last changed: a session quiet for a while is really idle
    _cache[path] = (key, info)
    return info


def helpers(session_id):
    """Descriptions of this session's helper agents that wrote something in the last two minutes."""
    out = []
    for path in glob.glob(os.path.join(HOME, "projects", "*", session_id, "subagents", "agent-*.jsonl")):
        try:
            if time.time() - os.path.getmtime(path) > 120:
                continue
            meta = json.load(open(path[:-6] + ".meta.json", encoding="utf-8"))
        except Exception:
            continue
        if not meta.get("finished"):
            out.append("Helper: " + clean(meta.get("description") or meta.get("agentType"), 60))
    return sorted(out)


def clean_env():
    """Environment for a claude we start ourselves: drop the variables of whichever session launched the monitor."""
    return {k: v for k, v in os.environ.items() if not k.upper().startswith("CLAUDE") or k.upper() == "CLAUDE_CONFIG_DIR"}


def read_sessions(procs):
    out = []
    for rec in glob.glob(os.path.join(HOME, "sessions", "*.json")):
        try:
            r = json.load(open(rec, encoding="utf-8"))
        except Exception:
            continue
        if r.get("pid") not in procs or "claude" not in procs[r["pid"]][1] or str(r.get("entrypoint")).startswith("sdk"):
            continue
        out.append(r)
    return out


# ---------- jobs ----------
JOB_EXES = ("python.exe", "pythonw.exe", "node.exe", "ffmpeg.exe", "msedge.exe", "chrome.exe", "blender.exe")
SHELLS = ("bash.exe", "powershell.exe", "pwsh.exe", "cmd.exe")
# Long-running servers and tools that must never be held.
PROTECTED = re.compile(r"vite|concurrently|npm-cli|server\.mjs|src[\\/]index\.js|mcp|monitor\.pyw|comfy.*main\.py", re.I)


def _episode_titles(cwd_roots):
    titles = {}
    for root in cwd_roots:
        for d in glob.glob(os.path.join(root, "projects", "ep*-*")):
            m = re.match(r"ep(\d+)-(.+)$", os.path.basename(d))
            if m:
                titles[int(m.group(1))] = m.group(2).replace("-", " ").title()
    return titles


def describe_job(cmd, exe, titles):
    """A short human name for one process, or None when it is only a helper of another job."""
    low = cmd.lower().replace("\\", "/")

    def ep(pattern):
        m = re.search(pattern, low)
        if not m:
            return ""
        n = int(m.group(1))
        return f", episode {n}" + (f" ({titles[n]})" if n in titles else "")

    if "scene-voice" in low:
        m = re.search(r"scene-voice\.mjs\"?\s+(\S+)\s+(\d+)", low)
        return f"Tamil story voice: {m.group(1)}, section {m.group(2)}" if m else "Tamil story voice"
    if "shorts-vertical" in low or "build-ep" in low:
        return "Shorts render" + (ep(r"build-ep\d+\.mjs\"?\s+(\d+)") or ep(r"shorts-vertical[^ ]*\.mjs\"?\s+(\d+)") or ep(r"build-ep(\d+)"))
    if "export" in low and ".mjs" in low:
        return "Final video render" + ep(r"export[^ ]*\.mjs\"?\s+(\d+)")
    if "preview.mjs" in low:
        return "Preview render" + ep(r"preview\.mjs\"?\s+(\d+)")
    if "check-all" in low:
        return "Quality checks"
    if "indicspeak" in low:
        return "Tamil speech generation"
    if "gate.py" in low:
        return "Tamil voice quality check"
    if exe == "ffmpeg.exe":
        return "Video encoding"
    if exe == "blender.exe":
        return "Blender 3D work"
    if exe in ("msedge.exe", "chrome.exe"):
        return None if "--type=" in low else "Browser drawing video frames"
    m = re.search(r"([\w.-]+\.(?:mjs|cjs|js|py))", low)
    return f"Script {m.group(1)}" if m else None


BROWSERS = ("msedge.exe", "chrome.exe")


def headless_browser(pid, procs):
    """True only for a render browser. A normal browser window the owner is using must never be held."""
    for _ in range(6):
        if pid not in procs or procs[pid][1] not in BROWSERS:
            return False
        if "--headless" in command_line(pid):
            return True
        pid = procs[pid][0]
    return False


def find_jobs(procs, sessions, own_pid):
    """{sessionId: [(pid, created, cpu_seconds, exe, cmd)]} for work a session started."""
    kids = {}
    for pid, (ppid, _) in procs.items():
        kids.setdefault(ppid, []).append(pid)
    session_pids = {s["pid"] for s in sessions}
    result = {s["sessionId"]: [] for s in sessions}
    seen = set()

    def job(pid):
        exe = procs[pid][1]
        cmd, t = command_line(pid), times(pid)
        if not t or PROTECTED.search(cmd) or (exe in BROWSERS and not headless_browser(pid, procs)):
            return None
        return pid, t[0], t[1], exe, cmd

    # 1. through the process tree: anything below a shell that belongs to the session
    for s in sessions:
        stack = [(k, False) for k in kids.get(s["pid"], [])]
        while stack:
            pid, under_shell = stack.pop()
            if pid in seen or pid in session_pids or pid == own_pid:
                continue
            seen.add(pid)
            exe = procs[pid][1]
            if under_shell and exe in JOB_EXES:
                if PROTECTED.search(command_line(pid)):
                    # a server: leave it and everything it starts alone
                    seen.update(_below(pid, kids))
                    continue
                found = job(pid)
                if found:
                    result[s["sessionId"]].append(found)
            stack += [(k, under_shell or exe in SHELLS) for k in kids.get(pid, [])]

    # 2. detached jobs (the parent shell has exited): trace them by the session id they carry
    for pid, (_, exe) in procs.items():
        if pid in seen or pid in session_pids or pid == own_pid or exe not in JOB_EXES:
            continue
        t = times(pid)
        sid = session_of(pid, t[0]) if t else ""
        if sid in result:
            found = job(pid)
            if found:
                result[sid].append(found)
    return result


def _below(pid, kids):
    out, stack = set(), list(kids.get(pid, []))
    while stack:
        p = stack.pop()
        if p not in out:
            out.add(p)
            stack += kids.get(p, [])
    return out


def job_labels(job_procs, titles):
    seen = []
    for pid, _, _, exe, cmd in sorted(job_procs, key=lambda p: p[1]):
        label = describe_job(cmd, exe, titles)
        if label and label not in seen:
            seen.append(label)
    return seen


# ---------- governor ----------
def decide(order, running, held, level, high, critical, resume):
    """Pure decision. order: session ids, highest priority first. running/held: sets of ids with jobs.
    Returns (ids_to_hold, id_to_release_or_None). The highest-priority job is never held."""
    ranked = [s for s in order if s in running or s in held]
    active = [s for s in ranked if s not in held]
    waiting = [s for s in ranked if s in held]
    first_waits = bool(ranked) and ranked[0] in held  # e.g. the owner just dragged a paused job to the top
    if level >= critical:
        if first_waits or (ranked and not active):
            return active, ranked[0]
        return active[1:], None
    if level >= high:
        if waiting and active and ranked.index(waiting[0]) < ranked.index(active[-1]):
            return [active[-1]], waiting[0]  # priority changed: swap them
        return (active[-1:] if len(active) > 1 else []), None
    if waiting and (level <= resume or not active or first_waits):
        return [], waiting[0]
    if waiting and active and ranked.index(waiting[0]) < ranked.index(active[-1]):
        return [active[-1]], waiting[0]
    return [], None


# ---------- status and order ----------
LABELS = {"progress": "IN PROGRESS", "paused": "PAUSED", "command": "NEEDS YOUR COMMAND",
          "review": "DONE · YOUR TURN", "completed": "COMPLETED ✓"}
GROUP = {"progress": 0, "paused": 0, "command": 0, "review": 1, "completed": 2}


def category(status, has_jobs, held, stalled, closed, label_state):
    """label_state is the titler's reading of an idle session: running, needs_you, review, completed or None."""
    if held:
        return "paused"
    if closed or stalled or status == "waiting":
        return "command"
    if status == "busy" or has_jobs:
        return "progress"
    return {"needs_you": "command", "completed": "completed", "running": "progress"}.get(label_state, "review")


def reorder(order, group_ids, dragged, to):
    """Move one session within its group; every other session keeps its place in the saved priority."""
    ids = [s for s in group_ids if s != dragged]
    ids.insert(max(0, min(to, len(ids))), dragged)
    slots = sorted(order.index(s) for s in group_ids)
    out = list(order)
    for slot, sid in zip(slots, ids):
        out[slot] = sid
    return out


DEFAULTS = {"order": [], "modes": {}, "held": {}, "known": {}, "auto": True, "topmost": True, "smart": True,
            "phone": False, "phone_token": "",
            "high": 85, "critical": 90, "resume": 78,
            # free-gigabyte limits (the percentages above missed real shortages), and resuming stopped sessions
            "high_free_gb": 9, "critical_free_gb": 6, "resume_free_gb": 12,
            "auto_resume": True, "resume_window_h": 6, "resume_cooldown": 600, "resume_tries": 2, "resumed": {}}


def load_state():
    state = json.loads(json.dumps(DEFAULTS))
    try:
        state.update(json.load(open(STATE_FILE, encoding="utf-8")))
    except Exception:
        pass
    return state


def save_state(state):
    tmp = STATE_FILE + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(state, f, indent=1)
    os.replace(tmp, STATE_FILE)


def carry_over(state, sessions):
    """A window that starts a new conversation gets a new session id. It keeps its place, choice and holds."""
    for s in sessions:
        new = s["sessionId"]
        old_ids = {f.get("sessionId") for f in s.get("formerNames", [])}
        old_ids |= {sid for sid, k in state["known"].items() if k.get("pid") == s["pid"]}
        for old in old_ids - {new, None}:
            if old in state["order"]:
                if new in state["order"]:
                    state["order"].remove(new)
                state["order"][state["order"].index(old)] = new
            for key in ("modes", "held"):
                if old in state[key]:
                    state[key][new] = state[key].pop(old)
            state["known"].pop(old, None)


def core_title(prompts, name):
    """Title when no model label exists: the newest request, shortened."""
    return clean(prompts[-1], 70) if prompts else name


def worst(a, b):
    """The more worrying of two memory readings (None = no reading yet)."""
    if not a:
        return b
    return {"ram": max(a["ram"], b["ram"]), "commit": max(a["commit"], b["commit"]),
            "free_gb": min(a["free_gb"], b["free_gb"])}


def append_log(path, line, header=None, limit=2_000_000):
    """Append one line to a log file; past `limit` bytes the old file becomes .1 (one generation kept). Never raises."""
    try:
        if os.path.exists(path) and os.path.getsize(path) > limit:
            os.replace(path, path + ".1")
        new = not os.path.exists(path)
        with open(path, "a", encoding="utf-8") as f:
            if new and header:
                f.write(header + "\n")
            f.write(line + "\n")
    except Exception:
        pass


class Monitor:
    """One tick() reads everything, applies holds/releases and returns rows for the window."""

    STEP_SECONDS = 12  # at most one automatic change per step, so memory readings can settle

    def __init__(self, act=True, titler=None):
        self.titler = titler
        self.state = load_state()
        self.act = act  # False = look only, never suspend (used by --snapshot)
        self.gpu = None
        self.last_step = 0
        self.cpu_seen = {}  # sessionId -> (cpu_seconds, time it last advanced)
        self.log = []
        self.window = None  # worst memory reading since the last tick, kept by the sampler
        self.sampler = None
        self.last_resume = 0
        self.last_row = 0

    def note(self, text):
        self.log = (self.log + [time.strftime("%H:%M ") + text])[-30:]
        append_log(LOG_FILE, f"{time.strftime('%Y-%m-%d %H:%M:%S')} {text}")

    # ----- memory sampling: a spike between two 3 s ticks must not go unseen -----
    def start_sampler(self, every=0.5):
        if self.sampler:
            return

        def run():
            while True:
                try:
                    self.window = worst(self.window, memory())
                except Exception:
                    pass
                time.sleep(every)
        self.sampler = threading.Thread(target=run, daemon=True)
        self.sampler.start()

    def take_memory(self):
        """The worst reading since the last call (or one fresh reading when no sampler runs)."""
        now = memory()
        w, self.window = worst(self.window, now), None
        return w

    def hold(self, sid, jobs, name):
        held = self.state["held"].get(sid, [])
        have = {(p, c) for p, c in held}
        for pid, created, *_ in jobs:
            if (pid, created) not in have and set_suspended(pid, created, True):
                held.append([pid, created])
        if held:
            if sid not in self.state["held"]:
                self.note(f"Held: {name}")
            self.state["held"][sid] = held
            save_state(self.state)  # on disk at once, so a restart can always release them

    def release(self, sid, name=""):
        held = self.state["held"].pop(sid, [])
        for pid, created in held:
            set_suspended(pid, created, False)
        if held:
            self.note(f"Released: {name or sid[:8]}")
            save_state(self.state)

    def release_all(self):
        for sid in list(self.state["held"]):
            self.release(sid)

    def tick(self):
        st = self.state
        procs = list_processes()
        sessions = read_sessions(procs)
        jobs = find_jobs(procs, sessions, os.getpid())
        mem = self.take_memory()
        level = effective_level(mem, st)
        now = time.time()

        live = {s["sessionId"]: s for s in sessions}
        carry_over(st, sessions)
        for sid in live:
            if sid not in st["order"]:
                st["order"].append(sid)

        titles = _episode_titles({s["cwd"] for s in sessions} | {os.path.dirname(os.path.dirname(HERE))})
        rows = {}
        for sid, s in live.items():
            info = transcript_info(sid)
            name = s.get("name") or info.get("title") or sid[:8]
            status = s.get("status", "?")
            reaped = [r for r in info.get("reaped", []) if now - r["ts"] < st["resume_window_h"] * 3600] if not jobs[sid] else []
            stalled = (info.get("memory_error") or reaped) and status == "idle"
            text = "Stopped: job killed for low memory" if reaped else "Stopped: memory error"
            rows[sid] = {"id": sid, "name": name, "status": status, "cwd": s.get("cwd", ""), "pid": s.get("pid"),
                         "status_text": text if stalled else STATUS_TEXT.get(status, status),
                         "waiting_for": s.get("waitingFor", ""), "info": info, "jobs": job_labels(jobs[sid], titles) + helpers(sid),
                         "stalled": bool(stalled), "closed": False, "reaped": reaped}
            for r in reaped:  # leave a trace of every kill, with the readings around it
                if f"seen:{r['id']}" not in st["resumed"]:
                    st["resumed"][f"seen:{r['id']}"] = 1
                    self.note(f"Claude Code stopped a job of '{name}' for low memory: {r['summary']} "
                              f"(now ram {mem['ram']:.0f}%, commit {mem['commit']:.0f}%, free {mem['free_gb']:.1f} GB)")
                    save_state(st)
            st["known"][sid] = {"pid": s.get("pid"), "name": name, "cwd": s.get("cwd", ""), "status": status, "seen": now,
                                "level": round(level), "asked": info.get("asked", "")}

        # sessions that disappeared while they were working can be reopened
        for sid, k in list(st["known"].items()):
            if sid in live:
                continue
            if k["status"] in ("busy", "shell") and now - k["seen"] < 86400:
                rows[sid] = {"id": sid, "name": k["name"], "status": "closed", "cwd": k["cwd"],
                             "status_text": "Closed while working", "waiting_for": "", "jobs": [],
                             "info": {"asked": k.get("asked", "")}, "stalled": False, "closed": True}
                if (st["auto"] and self.act and k["level"] >= st["critical"] and not k.get("reopened")
                        and level <= st["resume"]):
                    self.reopen(sid)
            else:
                del st["known"][sid]
                if sid in st["order"]:
                    st["order"].remove(sid)
                st["modes"].pop(sid, None)

        # a held session that vanished, or whose processes ended
        for sid in list(st["held"]):
            st["held"][sid] = [[p, c] for p, c in st["held"][sid] if (times(p) or (None,))[0] == c]
            if not st["held"][sid] or (sid not in live and self.act):
                self.release(sid)

        if self.act:
            self.govern(jobs, rows, level, now)
            self.resume_stalled(rows, jobs, level, now, mem)
        self.log_row(mem, level, rows, jobs, now)

        for sid, row in rows.items():
            row["held"] = sid in st["held"]
            row["mode"] = st["modes"].get(sid, "auto")
            busy = row["status"] == "busy" or bool(row["jobs"])
            label = None
            if self.titler:
                if st["smart"] and not row["closed"]:
                    context = f"Session name (may be out of date): {row['name']}\nRunning now: {', '.join(row['jobs']) or 'nothing'}\n"
                    self.titler.want(sid, row["info"].get("prompts", []), row["info"].get("reply", ""), busy, context)
                label = self.titler.get(sid)
            prompts = row["info"].get("prompts") or []
            row["title"] = label["title"] if label else core_title(prompts, row["name"])
            row["detail"] = label["detail"] if label else ""
            # a reading made while it was still working says nothing about how the turn ended
            state = label["state"] if label and not label.get("working") else None
            row["category"] = category(row["status"], bool(row["jobs"]), row["held"], row["stalled"], row["closed"], state)
        ordered = sorted((rows[s] for s in st["order"] if s in rows), key=lambda r: GROUP[r["category"]])
        return {"rows": ordered, "mem": mem, "level": level, "cpu": cpu_percent(), "gpu": self.gpu}

    def govern(self, jobs, rows, level, now):
        st = self.state
        name = lambda sid: rows.get(sid, {}).get("name", sid[:8])
        # manual choices come first
        for sid, mode in st["modes"].items():
            if mode == "hold" and jobs.get(sid):
                self.hold(sid, jobs[sid], name(sid))
            elif mode == "run" and sid in st["held"]:
                self.release(sid, name(sid))
        if not st["auto"]:
            for sid in list(st["held"]):
                if st["modes"].get(sid) != "hold":
                    self.release(sid, name(sid))
            return

        # processes started after a hold belong to the hold too
        for sid in list(st["held"]):
            if jobs.get(sid):
                self.hold(sid, jobs[sid], name(sid))

        # if nothing that is allowed to run has used any CPU for 90 s (e.g. it waits for a lock a held job owns), let one go
        active = [s for s, j in jobs.items() if j and s not in st["held"]]
        advanced = False
        for sid in active:
            total = sum(p[2] for p in jobs[sid])
            old = self.cpu_seen.get(sid)
            if not old or total > old[0] + 0.5:
                self.cpu_seen[sid] = (total, now)
            advanced |= now - self.cpu_seen[sid][1] < 90

        if now - self.last_step < self.STEP_SECONDS and level < st["critical"]:
            return  # one step per interval, except in a real shortage, which is answered at once
        running = {s for s, j in jobs.items() if j and st["modes"].get(s) not in ("hold", "run")}
        held = {s for s in st["held"] if st["modes"].get(s) != "hold"}
        order = [s for s in st["order"] if s in running or s in held]
        to_hold, to_release = decide(order, running, held, level, st["high"], st["critical"], st["resume"])
        if not to_release and held and active and not advanced and level < st["critical"]:
            to_release = next((s for s in order if s in held), None)
        for sid in to_hold:
            self.hold(sid, jobs[sid], name(sid))
        if to_release and to_release in st["held"]:
            self.release(to_release, name(to_release))
        if to_hold or to_release:
            self.last_step = now

    # ----- resume -----
    RESUME_QUIET = 20  # seconds a session must have written nothing before the monitor types into it
    RESUME_GAP = 45  # seconds between two resumes, so the first one's memory use shows before the next starts

    def resume_stalled(self, rows, jobs, level, now, mem):
        """Type a 'carry on' message into the highest-priority session whose job was stopped for low memory, once
        memory is free again. One at a time; each stop is tried at most `resume_tries` times."""
        st = self.state
        if not (st["auto"] and st["auto_resume"]) or level > st["resume"] or now - self.last_resume < self.RESUME_GAP:
            return
        for sid in st["order"]:
            row = rows.get(sid)
            if not row or not row["stalled"] or row["closed"] or row["status"] != "idle" or jobs.get(sid) or sid in st["held"]:
                continue
            if st["modes"].get(sid) == "hold" or now - row["info"].get("mtime", 0) < self.RESUME_QUIET:
                continue
            key = "reap:" + row["reaped"][0]["id"] if row["reaped"] else "err:" + row["info"].get("doing", "")
            key = f"{sid}:{key}"
            tries = st["resumed"].get(key, 0)
            if tries >= st["resume_tries"] or now - st["resumed"].get(f"at:{sid}", 0) < st["resume_cooldown"]:
                continue
            if self.resume(sid, row, key, mem, now):
                return

    def resume(self, sid, row, key=None, mem=None, now=None):
        st, now = self.state, now or time.time()
        what = "; ".join(r["summary"] for r in row.get("reaped", [])) or "the work that stopped on a memory error"
        text = (f"Memory is free again. Claude Code had stopped this earlier because the system was low on memory: {what}. "
                "Restart only that work and carry on with what you were already asked to do. "
                "This message is not approval for any 4K render, publishing or new version.")
        ok = bool(row.get("pid")) and type_into(row["pid"], text)
        if mem:
            self.note(f"{'Resumed' if ok else 'Could not type into'}: {row['name']} (free {mem['free_gb']:.1f} GB)")
        else:
            self.note(f"{'Resumed' if ok else 'Could not type into'}: {row['name']}")
        if ok:
            key = key or f"{sid}:manual"
            st["resumed"][key] = st["resumed"].get(key, 0) + 1
            st["resumed"][f"at:{sid}"] = now
            self.last_resume = now
            if len(st["resumed"]) > 200:  # keep the file small: drop the oldest half
                for k in list(st["resumed"])[:100]:
                    del st["resumed"][k]
            save_state(st)
        return ok

    # ----- memory log -----
    def log_row(self, mem, level, rows, jobs, now):
        if now - self.last_row < 5:
            return
        self.last_row = now
        g = self.gpu or {}
        n_jobs = sum(len(j) for j in jobs.values())
        append_log(MEM_LOG, f"{time.strftime('%Y-%m-%d %H:%M:%S')},{mem['ram']:.1f},{mem['commit']:.1f},{mem['free_gb']:.2f},"
                            f"{g.get('vram', 0):.0f},{level:.0f},{len(self.state['held'])},{n_jobs}",
                   header="time,ram_pct,commit_pct,free_gb,gpu_mem_pct,level,held_sessions,jobs")

    def reopen(self, sid):
        """Open a closed or stalled session again in its own terminal window."""
        k = self.state["known"].get(sid)
        if not k or not os.path.isdir(k["cwd"]):
            return False
        prompt = ("The session monitor reopened you after your work stopped. Continue only the work you were already "
                  "asked to do. This is not approval for any 4K render, publishing or new version.")
        subprocess.Popen(["cmd", "/k", "claude", "--resume", sid, prompt], cwd=k["cwd"],
                         env=clean_env(), creationflags=subprocess.CREATE_NEW_CONSOLE)
        k["reopened"] = True
        self.note(f"Reopened: {k['name']}")
        save_state(self.state)
        return True
