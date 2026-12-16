"""Phone page for the monitor: the same cards, with up/down buttons for priority. Home network only, secret link.
The server thread never touches the monitor's state: it serves the latest snapshot and queues move requests."""
import json
import queue
import secrets
import socket
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

PORT = 8765

PAGE = """<!DOCTYPE html><html><head><meta charset="utf-8"><title>Session monitor</title>
<meta name="viewport" content="width=device-width, initial-scale=1"><style>
body{margin:0;background:#15171c;color:#e8eaf0;font:15px system-ui,sans-serif;padding:10px}
#top{color:#9aa1b1;font-size:13px;margin-bottom:8px}
h2{color:#9aa1b1;font-size:12px;margin:14px 0 6px;font-weight:600}
.card{background:#20232b;border-left:5px solid;border-radius:6px;padding:10px;margin-bottom:8px}
.badge{display:inline-block;color:#15171c;font-size:11px;font-weight:700;padding:2px 7px;border-radius:3px}
.title{font-weight:600;margin:6px 0 2px}.sub{color:#9aa1b1;font-size:12px}.job{color:#6ea8fe;font-size:13px}
.detail{font-size:13px;margin-top:3px}
button{background:#2f3440;color:#e8eaf0;border:0;border-radius:5px;padding:8px 18px;margin:8px 8px 0 0;font-size:14px}
</style></head><body><div id="top">Loading…</div><div id="list"></div><script>
const base = location.pathname.replace(/\\/$/, '');
function el(tag, cls, text){const e=document.createElement(tag); if(cls)e.className=cls; if(text)e.textContent=text; return e;}
async function move(id, step){await fetch(base+'/move',{method:'POST',body:JSON.stringify({id,step})}); setTimeout(load,900);}
async function load(){
  try{
    const d = await (await fetch(base+'/data',{cache:'no-store'})).json();
    document.getElementById('top').textContent = d.top;
    const list = document.getElementById('list'); list.replaceChildren();
    let section = null;
    for(const r of d.rows){
      if(r.section!==section){section=r.section; list.append(el('h2','',r.section));}
      const c = el('div','card'); c.style.borderLeftColor=r.colour;
      const b = el('span','badge',r.label); b.style.background=r.colour;
      c.append(b, el('div','title',r.title), el('div','sub',r.sub));
      for(const j of r.jobs) c.append(el('div','job','▶ '+j));
      if(r.detail) c.append(el('div','detail',r.detail));
      if(r.movable) for(const [t,s] of [['▲ Up',-1],['▼ Down',1]]){
        const btn=el('button','',t); btn.onclick=()=>move(r.id,s); c.append(btn);}
      list.append(c);
    }
  }catch(e){document.getElementById('top').textContent='Cannot reach the PC. Is the monitor open and the phone on home Wi-Fi?';}
}
load(); setInterval(load, 4000);
</script></body></html>"""


def lan_address():
    """This PC's address on the local network (no data is sent)."""
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        s.connect(("192.0.2.1", 9))
        return s.getsockname()[0]
    finally:
        s.close()


def new_token():
    return secrets.token_urlsafe(18)


class Phone:
    def __init__(self, token, host=None, port=PORT):
        self.token, self.data, self.moves = token, {"top": "Starting…", "rows": []}, queue.Queue()
        phone = self

        class Handler(BaseHTTPRequestHandler):
            timeout = 10

            def log_message(self, *a):  # pythonw has no console to log to
                pass

            def route(self):
                parts = self.path.split("?")[0].strip("/").split("/")
                if not parts or not secrets.compare_digest(parts[0].encode(), phone.token.encode()):
                    return None
                return "/".join(parts[1:])

            def send(self, code, body=b"", kind="text/plain"):
                self.send_response(code)
                for k, v in (("Content-Type", kind + "; charset=utf-8"), ("Content-Length", str(len(body))),
                             ("Cache-Control", "no-store"), ("Referrer-Policy", "no-referrer")):
                    self.send_header(k, v)
                self.end_headers()
                self.wfile.write(body)

            def do_GET(self):
                what = self.route()
                if what == "":
                    self.send(200, PAGE.encode(), "text/html")
                elif what == "data":
                    self.send(200, json.dumps(phone.data).encode(), "application/json")
                else:
                    self.send(404)

            def do_POST(self):
                if self.route() != "move":
                    return self.send(404)
                try:
                    size = int(self.headers.get("Content-Length", 0))
                    d = json.loads(self.rfile.read(min(size, 500)))
                    if d["step"] not in (-1, 1):
                        raise ValueError
                    phone.moves.put((str(d["id"]), d["step"]))
                except Exception:
                    return self.send(400)
                self.send(204)

        self.server = ThreadingHTTPServer((host or lan_address(), port), Handler)
        self.server.daemon_threads = True
        self.url = f"http://{self.server.server_address[0]}:{self.server.server_address[1]}/{token}/"
        threading.Thread(target=self.server.serve_forever, daemon=True).start()

    def stop(self):
        self.server.shutdown()
        self.server.server_close()
