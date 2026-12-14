"""Small always-on-top window: every Claude session, what it is doing, and its priority (drag to reorder)."""
import ctypes
import os
import sys
import threading
import time
import tkinter as tk
import tkinter.font as tkfont

import core

BG, CARD, EDGE, TEXT, DIM = "#15171c", "#20232b", "#2f3440", "#e8eaf0", "#9aa1b1"
GREEN, AMBER, RED, BLUE, GREY = "#4cc38a", "#e5a54b", "#ef6461", "#6ea8fe", "#6b7280"


class App:
    def __init__(self, root, monitor):
        self.root, self.mon = root, monitor
        self.data, self.cards, self.drag, self.expanded, self.compact = None, [], None, set(), False
        self.s = root.winfo_fpixels("1i") / 96
        px = self.px = lambda v: int(v * self.s)
        self.f_title = tkfont.Font(family="Segoe UI", size=10, weight="bold")
        self.f_body = tkfont.Font(family="Segoe UI", size=9)
        self.f_small = tkfont.Font(family="Segoe UI", size=8)

        root.title("Session Monitor")
        root.configure(bg=BG)
        root.geometry(f"{px(430)}x{px(620)}-{px(12)}+{px(12)}")
        root.minsize(px(340), px(120))
        root.attributes("-topmost", monitor.state["topmost"])

        self.head = tk.Canvas(root, height=px(86), bg=BG, highlightthickness=0)
        self.head.pack(fill="x")
        bar = tk.Frame(root, bg=BG)
        bar.pack(fill="x", padx=px(8))
        self.auto = tk.BooleanVar(value=monitor.state["auto"])
        self.top = tk.BooleanVar(value=monitor.state["topmost"])
        for text, var, cmd in (("Auto hold when memory is tight", self.auto, self.set_auto),
                               ("On top", self.top, self.set_top)):
            tk.Checkbutton(bar, text=text, variable=var, command=cmd, bg=BG, fg=DIM, selectcolor=CARD,
                           activebackground=BG, activeforeground=TEXT, font=self.f_small, bd=0,
                           highlightthickness=0).pack(side="left")
        self.mini = tk.Button(bar, text="Small", command=self.toggle_compact, bg=CARD, fg=TEXT, bd=0,
                              font=self.f_small, padx=px(8))
        self.mini.pack(side="right")

        self.canvas = tk.Canvas(root, bg=BG, highlightthickness=0, yscrollincrement=px(20))
        self.canvas.pack(fill="both", expand=True, pady=(px(4), 0))
        self.foot = tk.Label(root, bg=BG, fg=DIM, font=self.f_small, anchor="w", justify="left")
        self.foot.pack(fill="x", padx=px(8), pady=(0, px(4)))

        c = self.canvas
        c.bind("<ButtonPress-1>", self.press)
        c.bind("<B1-Motion>", self.motion)
        c.bind("<ButtonRelease-1>", self.release_click)
        c.bind("<Button-3>", self.menu)
        c.bind("<MouseWheel>", lambda e: c.yview_scroll(-e.delta // 60, "units"))
        c.bind("<Configure>", lambda e: self.draw())
        root.protocol("WM_DELETE_WINDOW", self.close)
        self.refresh_gpu()
        self.refresh()

    # ----- data -----
    def refresh_gpu(self):
        def work():
            self.mon.gpu = core.gpu()
        threading.Thread(target=work, daemon=True).start()
        self.root.after(6000, self.refresh_gpu)

    def refresh(self):
        try:
            if not self.drag:
                self.data = self.mon.tick()
                self.draw()
        except Exception as e:  # a bad record must never stop the monitor
            self.foot.config(text=f"Read problem: {e}")
        self.root.after(3000, self.refresh)

    # ----- drawing -----
    def draw_head(self):
        h, d, px = self.head, self.data, self.px
        h.delete("all")
        w = h.winfo_width()
        gpu = d["gpu"] or {}
        meters = (("Memory", d["mem"]["ram"], f"{d['mem']['free_gb']:.1f} GB free"),
                  ("CPU", d["cpu"], ""), ("GPU", gpu.get("util"), ""), ("GPU mem", gpu.get("vram"), ""))
        for i, (label, val, extra) in enumerate(meters):
            y = px(10 + i * 18)
            h.create_text(px(8), y, text=label, anchor="w", fill=DIM, font=self.f_small)
            x0, x1 = px(70), w - px(130)
            h.create_rectangle(x0, y - px(4), x1, y + px(4), fill=CARD, width=0)
            if val is not None:
                limit = self.mon.state["critical"]
                col = RED if val >= limit else AMBER if val >= limit - 10 else GREEN
                if label in ("CPU", "GPU") and col == RED:
                    col = AMBER  # a busy processor is normal; only memory is dangerous
                h.create_rectangle(x0, y - px(4), x0 + (x1 - x0) * val / 100, y + px(4), fill=col, width=0)
                h.create_text(x1 + px(8), y, text=f"{val:.0f}%  {extra}", anchor="w", fill=TEXT, font=self.f_small)

    def lines(self, row, rank):
        """(text, font, colour) lines of one card."""
        info, open_ = row["info"], row["id"] in self.expanded
        out = [(f"{rank}.  {row['name']}", self.f_title, TEXT)]
        state = row["status_text"]
        colour = {"busy": GREEN, "shell": BLUE, "waiting": RED, "closed": RED, "idle": GREY}.get(row["status"], DIM)
        if row["waiting_for"]:
            state += f": answer the {row['waiting_for']} in its window"
        if row["held"]:
            state, colour = "ON HOLD (paused to protect memory)", AMBER
            if row["mode"] == "hold":
                state = "ON HOLD (by you)"
        if row["mode"] == "run":
            state += "  ·  never held"
        if row["stalled"]:
            colour = RED
        out.append((state, self.f_body, colour))
        for job in row["jobs"]:
            out.append(("▶ " + job, self.f_body, BLUE))
        now = info.get("doing") if row["status"] in ("busy", "shell", "waiting") else info.get("said")
        if now:
            out.append((("Now: " if row["status"] != "idle" else "Last: ") + (now if open_ else core.clean(now, 90)),
                        self.f_body, TEXT))
        if row["note"]:
            out.append((f"{row['note']['text']}  ({row['note']['at']})", self.f_body, DIM))
        if info.get("asked"):
            out.append(("You asked: " + (info["asked"] if open_ else core.clean(info["asked"], 80)), self.f_small, DIM))
        if open_ and info.get("summary"):
            out.append(("Summary: " + info["summary"], self.f_small, DIM))
        if open_ and info.get("doing") and row["status"] == "idle":
            out.append(("Last step: " + info["doing"], self.f_small, DIM))
        if self.compact:
            out = out[:2] + [l for l in out[2:] if l[0].startswith("▶")]
        return out, colour

    def draw(self):
        if not self.data:
            return
        self.draw_head()
        c, px = self.canvas, self.px
        c.delete("all")
        w = c.winfo_width()
        y, self.cards = px(2), []
        for rank, row in enumerate(self.data["rows"], 1):
            lines, colour = self.lines(row, rank)
            tag = f"card{rank - 1}"
            top, ty = y, y + px(6)
            for text, font, fill in lines:
                item = c.create_text(px(20), ty, text=text, font=font, fill=fill, anchor="nw",
                                     width=w - px(34), tags=tag)
                ty = c.bbox(item)[3] + px(1)
            y = ty + px(6)
            box = c.create_rectangle(px(6), top, w - px(6), y, fill=CARD, outline=EDGE, tags=tag)
            stripe = c.create_rectangle(px(6), top, px(11), y, fill=colour, width=0, tags=tag)
            c.tag_lower(stripe)
            c.tag_lower(box)
            self.cards.append((top, y, row, tag))
            y += px(5)
        if not self.cards:
            c.create_text(w / 2, px(30), text="No Claude sessions are open", fill=DIM, font=self.f_body)
        c.configure(scrollregion=(0, 0, w, max(y, c.winfo_height())))
        working = sum(r["status"] == "busy" for r in self.data["rows"])
        held = sum(r["held"] for r in self.data["rows"])
        need = sum(r["status"] in ("waiting", "closed") or r["stalled"] for r in self.data["rows"])
        tail = self.mon.log[-1] if self.mon.log else "Drag a card to change priority · click for detail · right-click for actions"
        self.foot.config(text=f"{working} working · {held} on hold · {need} need you\n{tail}")

    # ----- mouse -----
    def card_at(self, y):
        for i, (top, bottom, row, tag) in enumerate(self.cards):
            if top <= y <= bottom:
                return i
        return None

    def press(self, e):
        y = self.canvas.canvasy(e.y)
        i = self.card_at(y)
        self.drag = None if i is None else {"i": i, "y0": y, "y": y, "moved": False, "to": i}

    def motion(self, e):
        d, c = self.drag, self.canvas
        if not d:
            return
        y = c.canvasy(e.y)
        if abs(y - d["y0"]) > self.px(6):
            d["moved"] = True
        if not d["moved"]:
            return
        tag = self.cards[d["i"]][3]
        c.move(tag, 0, y - d["y"])
        c.tag_raise(tag)
        d["y"] = y
        d["to"] = sum(1 for k, (top, bottom, *_) in enumerate(self.cards) if k != d["i"] and (top + bottom) / 2 < y)
        c.delete("drop")
        others = [card for k, card in enumerate(self.cards) if k != d["i"]]
        line = others[d["to"]][0] - self.px(3) if d["to"] < len(others) else others[-1][1] + self.px(3) if others else y
        c.create_line(self.px(6), line, c.winfo_width() - self.px(6), line, fill=BLUE, width=self.px(3), tags="drop")

    def release_click(self, e):
        d, self.drag = self.drag, None
        if not d:
            return
        sid = self.cards[d["i"]][2]["id"]
        if d["moved"]:
            ids = [card[2]["id"] for card in self.cards]
            ids.remove(sid)
            ids.insert(d["to"], sid)
            order = self.mon.state["order"]
            self.mon.state["order"] = ids + [s for s in order if s not in ids]
            core.save_state(self.mon.state)
            byid = {r["id"]: r for r in self.data["rows"]}
            self.data["rows"] = [byid[s] for s in ids]
            self.mon.last_step = 0
            self.mon.note(f"Priority changed: {byid[sid]['name']} is now {d['to'] + 1}")
        else:
            self.expanded ^= {sid}
        self.draw()

    def menu(self, e):
        i = self.card_at(self.canvas.canvasy(e.y))
        if i is None:
            return
        row = self.cards[i][2]
        sid = row["id"]
        m = tk.Menu(self.root, tearoff=0)
        if row["closed"]:
            m.add_command(label="Reopen this session", command=lambda: self.mon.reopen(sid))
            m.add_command(label="Remove from list", command=lambda: self.forget(sid))
        else:
            m.add_command(label="Hold its jobs now", command=lambda: self.set_mode(sid, "hold"))
            m.add_command(label="Never hold this one", command=lambda: self.set_mode(sid, "run"))
            m.add_command(label="Automatic (default)", command=lambda: self.set_mode(sid, "auto"))
            if row["stalled"]:
                m.add_command(label="Open a new window to continue it", command=lambda: self.mon.reopen(sid))
        m.tk_popup(e.x_root, e.y_root)

    # ----- actions -----
    def set_mode(self, sid, mode):
        if mode == "auto":
            self.mon.state["modes"].pop(sid, None)
            self.mon.release(sid)
        else:
            self.mon.state["modes"][sid] = mode
        core.save_state(self.mon.state)
        self.data = self.mon.tick()
        self.draw()

    def forget(self, sid):
        self.mon.state["known"].pop(sid, None)
        core.save_state(self.mon.state)

    def set_auto(self):
        self.mon.state["auto"] = self.auto.get()
        core.save_state(self.mon.state)

    def set_top(self):
        self.mon.state["topmost"] = self.top.get()
        self.root.attributes("-topmost", self.top.get())
        core.save_state(self.mon.state)

    def toggle_compact(self):
        self.compact = not self.compact
        self.mini.config(text="Full" if self.compact else "Small")
        self.root.geometry(f"{self.px(430)}x{self.px(360 if self.compact else 620)}")
        self.draw()

    def close(self):
        self.mon.release_all()  # never leave a job paused when the monitor is not there to release it
        core.save_state(self.mon.state)
        self.root.destroy()


def main():
    if "--snapshot" in sys.argv:  # print what the window would show; changes nothing
        sys.stdout.reconfigure(encoding="utf-8")
        mon = core.Monitor(act=False)
        core.cpu_percent()
        time.sleep(0.5)
        mon.gpu = core.gpu()
        d = mon.tick()
        print(f"memory {d['mem']['ram']:.0f}% cpu {d['cpu']:.0f}% gpu {d['gpu']}")
        for n, r in enumerate(d["rows"], 1):
            print(f"{n}. {r['name']} [{r['status_text']}] jobs={r['jobs']}")
            print(f"     doing: {r['info'].get('doing')}\n     asked: {r['info'].get('asked')}")
        return
    ctypes.windll.kernel32.CreateMutexW(None, False, "BunnyMeadowSessionMonitor")
    if ctypes.windll.kernel32.GetLastError() == 183:  # already running
        return
    try:
        ctypes.windll.shcore.SetProcessDpiAwareness(1)
    except Exception:
        pass
    root = tk.Tk()
    mon = core.Monitor()
    try:
        App(root, mon)
        root.mainloop()
    finally:
        mon.release_all()


if __name__ == "__main__":
    os.chdir(core.HERE)
    main()
