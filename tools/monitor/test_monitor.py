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


if __name__ == "__main__":
    unittest.main()
