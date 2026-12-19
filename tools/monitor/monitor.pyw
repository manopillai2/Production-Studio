"""Small always-on-top window: every Claude session, what it is doing, and its priority (drag to reorder)."""
import ctypes
import os
import sys
import threading
import time
import tkinter as tk
import tkinter.font as tkfont

import core
import titles
import web

BG, CARD, EDGE, TEXT, DIM = "#15171c", "#20232b", "#2f3440", "#e8eaf0", "#9aa1b1"
GREEN, AMBER, RED, BLUE, GREY = "#4cc38a", "#e5a54b", "#ef6461", "#6ea8fe", "#6b7280"
COLOURS = {"progress": GREEN, "paused": AMBER, "command": RED, "review": BLUE, "completed": GREY}
SECTIONS = ("ACTIVE  (your priority order)", "DONE, WAITING FOR YOU", "COMPLETED")


class App:
    def __init__(self, root, monitor):
        self.root, self.mon = root, monitor
        self.data, self.cards, self.drag, self.expanded, self.compact = None, [], None, set(), False
        self.s = root.winfo_fpixels("1i") / 96
        px = self.px = lambda v: int(v * self.s)
        self.f_title = tkfont.Font(family="Segoe UI", size=10, weight="bold")
        self.f_body = tkfont.Font(family="Segoe UI", size=9)
        self.f_small = tkfont.Font(family="Segoe UI", size=8)
        self.f_badge = tkfont.Font(family="Segoe UI", size=7, weight="bold")

        root.title("Session Monitor")
        root.configure(bg=BG)
        root.geometry(f"{px(480)}x{px(620)}-{px(12)}+{px(12)}")
        root.minsize(px(340), px(120))
        root.attributes("-topmost", monitor.state["topmost"])

        self.head = tk.Canvas(root, height=px(86), bg=BG, highlightthickness=0)
        self.head.pack(fill="x")
        bar = tk.Frame(root, bg=BG)
        bar.pack(fill="x", padx=px(8))
        self.auto = tk.BooleanVar(value=monitor.state["auto"])
        self.top = tk.BooleanVar(value=monitor.state["topmost"])
        for text, var, cmd in (("Auto hold / resume", self.auto, self.set_auto),
                               ("On top", self.top, self.set_top)):
            tk.Checkbutton(bar, text=text, variable=var, command=cmd, bg=BG, fg=DIM, selectcolor=CARD,
                           activebackground=BG, activeforeground=TEXT, font=self.f_small, bd=0,
                           highlightthickness=0).pack(side="left")
        self.smart = tk.BooleanVar(value=monitor.state["smart"])
        tk.Checkbutton(bar, text="Smart titles", variable=self.smart, command=self.set_smart, bg=BG, fg=DIM,
                       selectcolor=CARD, activebackground=BG, activeforeground=TEXT, font=self.f_small, bd=0,
                       highlightthickness=0).pack(side="left")
        self.phone, self.phone_error = None, ""
        self.phone_on = tk.BooleanVar(value=monitor.state["phone"])
        tk.Checkbutton(bar, text="Phone page", variable=self.phone_on, command=self.set_phone, bg=BG, fg=DIM,
                       selectcolor=CARD, activebackground=BG, activeforeground=TEXT, font=self.f_small, bd=0,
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
        self.start_phone()
        self.phone_moves()

    # ----- data -----
    def refresh_gpu(self):
        def work():
            self.mon.gpu = core.gpu() or self.mon.gpu
        threading.Thread(target=work, daemon=True).start()
        self.root.after(6000, self.refresh_gpu)

    def refresh(self):
        try:
            if not self.drag:
                self.data = self.mon.tick()
                self.draw()
                self.publish()
        except Exception as e:  # a bad record must never stop the monitor
            self.foot.config(text=f"Read problem: {e}")
        self.root.after(3000, self.refresh)

    # ----- phone page -----
    def start_phone(self):
        if not self.mon.state["phone"] or self.phone:
            return
        if not self.mon.state["phone_token"]:
            self.mon.state["phone_token"] = web.new_token()
            core.save_state(self.mon.state)
        try:
            self.phone, self.phone_error = web.Phone(self.mon.state["phone_token"]), ""
            self.publish()
        except OSError as e:  # no network, or the port is taken
            self.phone_error = f"Phone page could not start: {e}"

    def set_phone(self):
        self.mon.state["phone"] = self.phone_on.get()
        core.save_state(self.mon.state)
        if self.phone_on.get():
            self.start_phone()
            if self.phone:
                self.root.clipboard_clear()
                self.root.clipboard_append(self.phone.url)
                self.mon.note("Phone link copied to the clipboard")
        elif self.phone:
            self.phone.stop()
            self.phone = None
        self.draw()

    def publish(self):
        if not self.phone or not self.data:
            return
        d = self.data
        rows = [{"id": r["id"], "title": r["title"], "label": core.LABELS[r["category"]], "detail": r["detail"],
                 "colour": COLOURS[r["category"]], "jobs": r["jobs"], "sub": r["name"],
                 "section": SECTIONS[core.GROUP[r["category"]]], "movable": core.GROUP[r["category"]] == 0}
                for r in d["rows"]]
        top = f"Memory {d['mem']['ram']:.0f}% ({d['mem']['free_gb']:.1f} GB free) · CPU {d['cpu']:.0f}%"
        if d["gpu"]:
            top += f" · GPU {d['gpu']['util']:.0f}%"
        self.phone.data = {"top": top, "rows": rows}

    def phone_moves(self):
        while self.phone and not self.phone.moves.empty():
            sid, step = self.phone.moves.get()
            rows = {r["id"]: r for r in (self.data or {}).get("rows", [])}
            if sid not in rows:
                continue
            group = core.GROUP[rows[sid]["category"]]
            ids = [i for i, r in rows.items() if core.GROUP[r["category"]] == group]
            self.apply_order(sid, ids, ids.index(sid) + step, "from the phone")
        self.root.after(500, self.phone_moves)

    def apply_order(self, sid, group_ids, to, source=""):
        order = self.mon.state["order"]
        new = core.reorder(order, group_ids, sid, to)
        if new == order:
            return
        self.mon.state["order"] = new
        core.save_state(self.mon.state)
        self.data["rows"].sort(key=lambda r: (core.GROUP[r["category"]], new.index(r["id"])))
        self.mon.last_step = 0  # apply the new priority on the next reading
        title = next(r["title"] for r in self.data["rows"] if r["id"] == sid)
        self.mon.note(f"Priority changed {source}: {title}".replace("  ", " ").replace(" :", ":"))
        self.draw()
        self.publish()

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

    def lines(self, row):
        """(text, font, colour) lines of one card, under its title."""
        info, open_, kind = row["info"], row["id"] in self.expanded, row["category"]
        step = info.get("doing", "")
        sub = row["name"]
        if kind == "progress" and step:
            sub += "  ·  now: " + (step if open_ else core.clean(step, 60))
        out = [(sub, self.f_small, DIM)]
        if row["waiting_for"]:
            out.append((f"Answer the {row['waiting_for']} in its window", self.f_body, RED))
        elif row["stalled"] or row["closed"]:
            out.append((row["status_text"] + (" (right-click to reopen)" if row["closed"] else ""), self.f_body, RED))
        if row["held"]:
            out.append(("Paused by you" if row["mode"] == "hold" else "Paused to protect memory", self.f_body, AMBER))
        for job in row["jobs"]:
            out.append(("▶ " + job, self.f_body, BLUE))
        if not self.compact:
            if row["detail"]:
                out.append((row["detail"], self.f_body, TEXT))
            if row["mode"] == "run":
                out.append(("Never paused (your choice)", self.f_small, DIM))
            if open_ and info.get("asked"):
                out.append(("You asked: " + info["asked"], self.f_small, DIM))
            if open_ and info.get("said"):
                out.append(("Last reply: " + info["said"], self.f_small, DIM))
            if open_ and step:
                out.append(("Last step: " + step, self.f_small, DIM))
        return out

    def draw(self):
        if not self.data:
            return
        self.draw_head()
        c, px = self.canvas, self.px
        c.delete("all")
        w = c.winfo_width()
        y, self.cards, section, rank = px(2), [], None, 0
        for i, row in enumerate(self.data["rows"]):
            group, kind = core.GROUP[row["category"]], row["category"]
            if group != section:
                section = group
                c.create_text(px(8), y + px(2), text=SECTIONS[group], anchor="nw", fill=DIM, font=self.f_small)
                y += px(20)
            tag, colour = f"card{i}", COLOURS[kind]
            top = y
            # status badge at the right edge
            badge = c.create_text(w - px(14), top + px(8), text=core.LABELS[kind], anchor="ne", fill=BG,
                                  font=self.f_badge, tags=tag)
            bx0, by0, bx1, by1 = c.bbox(badge)
            pill = c.create_rectangle(bx0 - px(6), by0 - px(2), bx1 + px(4), by1 + px(2), fill=colour, width=0, tags=tag)
            c.tag_lower(pill, badge)
            number = ""
            if group == 0:
                rank += 1
                number = f"{rank}.  "
            item = c.create_text(px(20), top + px(6), text=number + row["title"], font=self.f_title, fill=TEXT,
                                 anchor="nw", width=max(px(120), bx0 - px(34)), tags=tag)
            ty = max(c.bbox(item)[3], by1) + px(2)
            for text, font, fill in self.lines(row):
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
        count = lambda *k: sum(r["category"] in k for r in self.data["rows"])
        tail = self.mon.log[-1] if self.mon.log else "Drag an active card to change priority · click for detail · right-click for actions"
        if self.mon.titler and self.mon.titler.error:
            tail = self.mon.titler.error
        if self.phone_error:
            tail = self.phone_error
        self.foot.config(text=f"{count('progress')} in progress · {count('paused')} paused · "
                              f"{count('command')} need your command · {count('review')} your turn · "
                              f"{count('completed')} completed\n{tail}")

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
        # a card only moves among cards of its own group
        group = core.GROUP[self.cards[d["i"]][2]["category"]]
        others = [card for k, card in enumerate(self.cards) if k != d["i"] and core.GROUP[card[2]["category"]] == group]
        d["to"] = sum(1 for top, bottom, *_ in others if (top + bottom) / 2 < y)
        c.delete("drop")
        line = others[d["to"]][0] - self.px(3) if d["to"] < len(others) else others[-1][1] + self.px(3) if others else y
        c.create_line(self.px(6), line, c.winfo_width() - self.px(6), line, fill=BLUE, width=self.px(3), tags="drop")

    def release_click(self, e):
        d, self.drag = self.drag, None
        if not d:
            return
        sid = self.cards[d["i"]][2]["id"]
        if d["moved"]:
            row = self.cards[d["i"]][2]
            group = core.GROUP[row["category"]]
            ids = [card[2]["id"] for card in self.cards if core.GROUP[card[2]["category"]] == group]
            self.apply_order(sid, ids, d["to"])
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
                m.add_command(label="Resume now (types 'carry on' into it)", command=lambda: self.resume_now(row))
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

    def resume_now(self, row):
        self.mon.resume(row["id"], row)
        self.draw()

    def forget(self, sid):
        self.mon.state["known"].pop(sid, None)
        core.save_state(self.mon.state)

    def set_auto(self):
        self.mon.state["auto"] = self.auto.get()
        core.save_state(self.mon.state)

    def set_smart(self):
        self.mon.state["smart"] = self.smart.get()
        core.save_state(self.mon.state)

    def set_top(self):
        self.mon.state["topmost"] = self.top.get()
        self.root.attributes("-topmost", self.top.get())
        core.save_state(self.mon.state)

    def toggle_compact(self):
        self.compact = not self.compact
        self.mini.config(text="Full" if self.compact else "Small")
        self.root.geometry(f"{self.px(480)}x{self.px(360 if self.compact else 620)}")
        self.draw()

    def close(self):
        self.mon.release_all()  # never leave a job paused when the monitor is not there to release it
        core.save_state(self.mon.state)
        self.root.destroy()


def main():
    if "--snapshot" in sys.argv:  # print what the window would show; changes nothing
        sys.stdout.reconfigure(encoding="utf-8")
        mon = core.Monitor(act=False, titler=titles.Titler(ask=lambda *a, **k: None))  # cached titles only
        core.cpu_percent()
        time.sleep(0.5)
        mon.gpu = core.gpu()
        d = mon.tick()
        print(f"memory {d['mem']['ram']:.0f}% cpu {d['cpu']:.0f}% gpu {d['gpu']}")
        for n, r in enumerate(d["rows"], 1):
            print(f"{n}. [{core.LABELS[r['category']]}] {r['title']}  (session: {r['name']}) jobs={r['jobs']}")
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
    mon = core.Monitor(titler=titles.Titler())
    mon.start_sampler()  # reads memory twice a second, so a short spike still reaches the governor
    try:
        App(root, mon)
        root.mainloop()
    finally:
        mon.release_all()


if __name__ == "__main__":
    os.chdir(core.HERE)
    main()
