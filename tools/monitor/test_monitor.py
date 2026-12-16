"""python tools/monitor/test_monitor.py  (only ever suspends a dummy process it starts itself)"""
import json
import os
import subprocess
import sys
import tempfile
import time
import unittest

import core
import titles
import urllib.error
import urllib.request
import web

_tmp = tempfile.mkdtemp()  # tests never write the real logs or state
core.LOG_FILE, core.MEM_LOG = os.path.join(_tmp, "monitor.log"), os.path.join(_tmp, "memory.csv")
core.STATE_FILE = os.path.join(_tmp, "state.json")


class Decide(unittest.TestCase):
    def run_(self, running, held, level):
        return core.decide(["a", "b", "c", "d"], set(running), set(held), level, 85, 90, 78)

    def test_plenty_of_room_changes_nothing(self):
        self.assertEqual(self.run_("abcd", "", 60), ([], None))

    def test_high_holds_only_the_lowest(self):
        self.assertEqual(self.run_("abcd", "", 86), (["d"], None))

    def test_critical_keeps_only_the_first(self):
        self.assertEqual(self.run_("abcd", "", 93), (["b", "c", "d"], None))

    def test_first_job_is_never_held(self):
        self.assertEqual(self.run_("a", "", 99), ([], None))

    def test_release_one_at_a_time_in_priority_order(self):
        self.assertEqual(self.run_("a", "cb", 70), ([], "b"))

    def test_between_thresholds_waits(self):
        self.assertEqual(self.run_("a", "b", 82), ([], None))

    def test_never_leaves_everything_paused(self):
        self.assertEqual(self.run_("", "bc", 95), ([], "b"))


    def test_paused_job_dragged_to_top_swaps_in(self):
        self.assertEqual(core.decide(["b", "a"], {"a", "b"}, {"b"}, 82, 85, 90, 78), ([], "b"))
        self.assertEqual(core.decide(["b", "a"], {"a", "b"}, {"b"}, 93, 85, 90, 78), (["a"], "b"))

    def test_reorder_among_lower_jobs_swaps_them(self):
        self.assertEqual(core.decide(["a", "c", "b"], {"a", "b", "c"}, {"c"}, 87, 85, 90, 78), (["b"], "c"))


class StatusAndOrder(unittest.TestCase):
    def test_categories(self):
        c = core.category
        self.assertEqual(c("busy", False, False, False, False, None), "progress")
        self.assertEqual(c("shell", True, False, False, False, "completed"), "progress")
        self.assertEqual(c("shell", False, False, False, False, "review"), "review")
        self.assertEqual(c("waiting", False, False, False, False, None), "command")
        self.assertEqual(c("idle", False, False, False, False, "needs_you"), "command")
        self.assertEqual(c("idle", False, False, False, False, "completed"), "completed")
        self.assertEqual(c("busy", True, True, False, False, None), "paused")
        self.assertEqual(c("idle", False, False, False, False, "running"), "progress")

    def test_drag_keeps_other_sessions_in_place(self):
        self.assertEqual(core.reorder(["done", "a", "b", "x", "c"], ["a", "b", "c"], "c", 0),
                         ["done", "c", "a", "x", "b"])

    def test_new_conversation_keeps_its_place(self):
        st = {"order": ["a", "old", "b", "new"], "modes": {"old": "run"}, "held": {}, "known": {"old": {"pid": 7}}}
        core.carry_over(st, [{"sessionId": "new", "pid": 7}])
        self.assertEqual((st["order"], st["modes"], st["known"]), (["a", "new", "b"], {"new": "run"}, {}))

    def test_owner_prompts_only(self):
        entry = lambda c, **k: dict(type="user", message={"content": c}, **k)
        self.assertEqual(core.owner_prompt(entry("Make the poster")), "Make the poster")
        self.assertEqual(core.owner_prompt(entry("[Verse 1] May your Christmas")), "[Verse 1] May your Christmas")
        for not_typed in ("Tool loaded.", "<cross-session-message>hi", "Workspace manager check (x)"):
            self.assertEqual(core.owner_prompt(entry(not_typed)), "", not_typed)
        self.assertEqual(core.owner_prompt(entry("skill text", isMeta=True)), "")
        self.assertEqual(core.owner_prompt(entry([{"type": "tool_result", "content": "x"}])), "")

    def test_title_reply(self):
        got = titles.parse_answer('```json\n{"title": "Tamil story audio redo", "state": "odd"}\n```')
        self.assertEqual((got["title"], got["state"]), ("Tamil story audio redo", "review"))
        self.assertIsNone(titles.parse_answer("sorry"))


class Suspend(unittest.TestCase):
    def test_suspend_stops_cpu_and_resume_restarts_it(self):
        p = subprocess.Popen([sys.executable, "-c", "while True: pass"], creationflags=core.NO_WINDOW)
        try:
            time.sleep(0.5)
            created = core.times(p.pid)[0]
            self.assertTrue(core.set_suspended(p.pid, created, True))
            a = core.times(p.pid)[1]
            time.sleep(0.6)
            self.assertLess(core.times(p.pid)[1] - a, 0.05)
            self.assertTrue(core.set_suspended(p.pid, created, False))
            time.sleep(0.6)
            self.assertGreater(core.times(p.pid)[1] - a, 0.2)
            self.assertFalse(core.set_suspended(p.pid, created + 1, True), "a reused process id is left alone")
            self.assertIn("while True", core.command_line(p.pid))
        finally:
            p.kill()


class HoldAndRelease(unittest.TestCase):
    def test_hold_is_saved_and_release_resumes(self):
        core.STATE_FILE = os.path.join(tempfile.mkdtemp(), "state.json")  # never touch the real state
        p = subprocess.Popen([sys.executable, "-c", "while True: pass"], creationflags=core.NO_WINDOW)
        try:
            time.sleep(0.4)
            mon = core.Monitor()
            created, _ = core.times(p.pid)
            mon.hold("x", [(p.pid, created)], "dummy")
            self.assertEqual(core.load_state()["held"]["x"], [[p.pid, created]])
            before = core.times(p.pid)[1]
            time.sleep(0.5)
            self.assertLess(core.times(p.pid)[1] - before, 0.05)
            core.Monitor().release_all()  # a restarted monitor releases what an earlier one held
            time.sleep(0.5)
            self.assertGreater(core.times(p.pid)[1] - before, 0.15)
            self.assertEqual(core.load_state()["held"], {})
        finally:
            p.kill()


class Detached(unittest.TestCase):
    def test_job_is_traced_by_its_session_id(self):
        sid = "11111111-2222-3333-4444-555555555555"
        p = subprocess.Popen([sys.executable, "-c", "import time; time.sleep(20)"], creationflags=core.NO_WINDOW,
                             env=dict(os.environ, CLAUDE_CODE_SESSION_ID=sid))
        try:
            time.sleep(0.5)
            self.assertEqual(core.session_of(p.pid, core.times(p.pid)[0]), sid)
            procs = {p.pid: (0, "python.exe")}  # parent gone, as after a detached shell
            jobs = core.find_jobs(procs, [{"sessionId": sid, "pid": 1}], own_pid=0)
            self.assertEqual([j[0] for j in jobs[sid]], [p.pid])
        finally:
            p.kill()

    def test_normal_browser_is_never_a_job(self):
        self.assertFalse(core.headless_browser(0, {0: (0, "msedge.exe")}))


class PhonePage(unittest.TestCase):
    def test_only_the_secret_link_works(self):
        phone = web.Phone("s3cret-token", host="127.0.0.1", port=0)
        try:
            phone.data = {"top": "ok", "rows": []}
            get = lambda url: urllib.request.urlopen(url, timeout=5).read().decode()
            self.assertIn("Session monitor", get(phone.url))
            self.assertEqual(json.loads(get(phone.url + "data")), phone.data)
            root = phone.url.rsplit("/", 2)[0]
            for bad in ("/", "/wrong-token/", "/wrong-token/data", "/s3cret-token/state.json"):
                with self.assertRaises(urllib.error.HTTPError, msg=bad):
                    get(root + bad)
            post = lambda url, body: urllib.request.urlopen(urllib.request.Request(url, data=body), timeout=5)
            post(phone.url + "move", b'{"id": "a", "step": -1}')
            self.assertEqual(phone.moves.get(timeout=2), ("a", -1))
            for url, body in ((phone.url + "move", b'{"id": "a", "step": 99}'), (root + "/x/move", b"{}")):
                with self.assertRaises(urllib.error.HTTPError):
                    post(url, body)
            self.assertTrue(phone.moves.empty())
        finally:
            phone.stop()


class Reading(unittest.TestCase):
    def test_memory_error_marks_the_session(self):
        line = lambda t, c: json.dumps({"type": t, "message": {"content": c}})
        lines = [line("assistant", [{"type": "tool_use", "name": "Bash", "input": {"description": "Render"}}]),
                 line("user", [{"type": "tool_result", "is_error": True, "content": "CUDA out of memory"}])]
        info = core.parse_transcript(lines)
        self.assertTrue(info["memory_error"])
        self.assertEqual(info["doing"], "Render")
        self.assertEqual(core.plain_step("mcp__claude-in-chrome__browser_batch", ""), "Using claude in chrome: browser batch")

    def test_job_names(self):
        titles = {55: "We Three Kings"}
        self.assertEqual(core.describe_job("node projects/x/build-ep5556.mjs 55 all", "node.exe", titles),
                         "Shorts render, episode 55 (We Three Kings)")
        self.assertEqual(core.describe_job("node engine/scene-voice.mjs money-worth 3", "node.exe", titles),
                         "Tamil story voice: money-worth, section 3")
        self.assertIsNone(core.describe_job("msedge.exe --type=renderer", "msedge.exe", titles))

    def test_servers_are_protected(self):
        for cmd in ("node server/src/index.js", "node tools/dashboard/server.mjs", "node x/vite.js"):
            self.assertTrue(core.PROTECTED.search(cmd), cmd)


REAP = ("<task-notification>\n<task-id>b78ph1x7o</task-id>\n<status>killed</status>\n<summary>Background command \"Draw "
        "pictures\" was stopped because the system is running low on memory</summary>\n<note>x</note>\n</task-notification>")


class LowMemoryStops(unittest.TestCase):
    ST = dict(core.DEFAULTS)

    def mem(self, free, ram=50, commit=50):
        return {"ram": ram, "commit": commit, "free_gb": free}

    def test_free_gigabytes_lift_the_level(self):
        st = self.ST
        self.assertEqual(core.effective_level(self.mem(20), st), 50)
        self.assertEqual(core.effective_level(self.mem(11), st), st["resume"] + 1)  # too little room to release
        self.assertEqual(core.effective_level(self.mem(8), st), st["high"])
        self.assertEqual(core.effective_level(self.mem(5), st), st["critical"])
        self.assertEqual(core.effective_level(self.mem(20, ram=93), st), 93)

    def test_worst_reading_of_a_stretch_is_kept(self):
        w = core.worst(core.worst(None, self.mem(20, 40, 30)), self.mem(4, 70, 20))
        self.assertEqual(w, {"ram": 70, "commit": 30, "free_gb": 4})

    def test_critical_acts_between_steps(self):
        mon = core.Monitor(act=True)
        mon.last_step = time.time()  # a step was just taken
        hold = []
        mon.hold = lambda sid, jobs, name: hold.append(sid)
        mon.state["order"] = ["a", "b"]
        mon.govern({"a": [(1, 1, 0, "python.exe", "x")], "b": [(2, 2, 0, "python.exe", "y")]}, {}, 95, time.time())
        self.assertEqual(hold, ["b"])

    def test_kill_notice_is_read_and_cleared_by_the_owner(self):
        kill = json.dumps({"type": "queue-operation", "operation": "enqueue", "timestamp": "2026-12-16T01:17:07.203Z",
                           "content": REAP})
        dup = json.dumps({"type": "user", "timestamp": "2026-12-16T01:17:08.000Z", "message": {"content": REAP}})
        info = core.parse_transcript([kill, dup])
        self.assertEqual([(r["id"], r["summary"]) for r in info["reaped"]],
                         [("b78ph1x7o", 'Background command "Draw pictures" was stopped because the system is running low on memory')])
        self.assertGreater(info["reaped"][0]["ts"], 1.7e9)
        self.assertEqual(info["prompts"], [])  # the notice is not something the owner typed
        typed = json.dumps({"type": "user", "message": {"content": "carry on please"}})
        self.assertEqual(core.parse_transcript([kill, typed])["reaped"], [])

    def test_keys_reach_a_console(self):
        out = os.path.join(_tmp, "typed.txt")
        child = subprocess.Popen([sys.executable, "-c", f"open(r'{out}','w').write(input())"],
                                 creationflags=subprocess.CREATE_NEW_CONSOLE)
        try:
            time.sleep(1.0)
            code = f"import core,sys; sys.exit(0 if core.type_into({child.pid}, 'carry on, ok') else 1)"
            self.assertEqual(subprocess.run([sys.executable, "-c", code], cwd=core.HERE, timeout=30).returncode, 0)
            child.wait(timeout=10)
            self.assertEqual(open(out, encoding="utf-8").read(), "carry on, ok")
        finally:
            child.kill()

    def test_unknown_process_cannot_be_typed_into(self):
        code = "import core,sys; sys.exit(0 if core.type_into(4000000, 'x') else 1)"
        self.assertEqual(subprocess.run([sys.executable, "-c", code], cwd=core.HERE, timeout=30).returncode, 1)


class ResumeStopped(unittest.TestCase):
    def setUp(self):
        core.STATE_FILE = os.path.join(tempfile.mkdtemp(), "state.json")
        self.typed = []
        core.type_into = lambda pid, text: self.typed.append((pid, text)) or True
        self.mon = core.Monitor(act=True)
        self.mon.state["order"] = ["a", "b"]
        self.now = 10_000_000.0

    def row(self, name, pid, **kw):
        base = {"id": name, "name": name, "pid": pid, "status": "idle", "stalled": True, "closed": False,
                "reaped": [{"id": "t" + name, "summary": "Draw pictures", "ts": self.now - 600}],
                "info": {"mtime": self.now - 300, "doing": ""}}
        return dict(base, **kw)

    def go(self, rows, level=60, now=None):
        self.mon.resume_stalled(rows, {}, level, now or self.now, {"free_gb": 20})

    def test_highest_priority_first_one_at_a_time(self):
        rows = {"a": self.row("a", 11), "b": self.row("b", 22)}
        self.go(rows)
        self.assertEqual([p for p, _ in self.typed], [11])
        self.assertIn("not approval for any 4K render", self.typed[0][1])
        self.go(rows, now=self.now + 10)  # too soon after the first
        self.assertEqual(len(self.typed), 1)
        self.go(rows, now=self.now + 60)  # a is cooling down, so b goes
        self.assertEqual([p for p, _ in self.typed], [11, 22])

    def test_waits_while_memory_is_tight_or_the_session_is_busy(self):
        self.go({"a": self.row("a", 11)}, level=88)
        self.go({"a": self.row("a", 11, info={"mtime": self.now - 2, "doing": ""})}, level=60)  # wrote 2 s ago
        self.go({"a": self.row("a", 11, status="busy")})
        self.assertEqual(self.typed, [])

    def test_gives_up_after_the_tries_and_respects_manual_hold(self):
        rows = {"a": self.row("a", 11)}
        for i in range(4):
            self.go(rows, now=self.now + 1000 * i)
        self.assertEqual(len(self.typed), self.mon.state["resume_tries"])
        self.typed.clear()
        self.mon.state["modes"]["b"] = "hold"
        self.go({"b": self.row("b", 22)}, now=self.now + 99999)
        self.assertEqual(self.typed, [])

    def test_off_switch(self):
        self.mon.state["auto_resume"] = False
        self.go({"a": self.row("a", 11)})
        self.assertEqual(self.typed, [])


if __name__ == "__main__":
    unittest.main()
