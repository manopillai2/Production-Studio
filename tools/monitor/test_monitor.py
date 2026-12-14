"""python tools/monitor/test_monitor.py  (only ever suspends a dummy process it starts itself)"""
import json
import os
import subprocess
import sys
import tempfile
import time
import unittest

import core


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
