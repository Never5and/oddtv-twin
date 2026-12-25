"""怪事 TV 可选双屏中继。只用标准库，不读取车机、账号或其它目录。"""
from __future__ import annotations
import argparse
import html
import ipaddress
import json
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import re
import secrets
import socket
import sys
from threading import Condition
from time import monotonic
from urllib.parse import parse_qs, urlsplit

HERE = Path(__file__).resolve().parent
GATE = f"/{1000000 + secrets.randbelow(9000000)}/"
SIZE_LIMIT = 1_600_000
RECONNECT = 2.5
WATCHDOG = 1.1
MENU = """<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<link rel="icon" href="data:,"><title>怪事 TV · 选择屏幕</title>
<style>
*{box-sizing:border-box}body{background:radial-gradient(#1b12262b 15%,transparent 17%) 0 0/17px 17px,#ffdc3e;color:#171527;font-family:'Microsoft YaHei','PingFang SC',sans-serif;font-weight:800;margin:0;min-height:100vh;display:grid;place-items:center}
main{width:min(94vw,1090px,180vh);padding:3vh 3vw;text-align:center}
header{display:flex;align-items:center;justify-content:center;gap:1.2em}
header img{width:clamp(74px,14vw,24vh);transform:rotate(-8deg)}
h1{font-size:clamp(28px,4.5vw,57px);margin:.27em 0;letter-spacing:.015em;line-height:1.14}
h1 b{display:inline-block;transform:skew(-6deg);color:white;-webkit-text-stroke:.13em #171527;paint-order:stroke fill;text-shadow:0 .088em #171527}
p{font-size:clamp(15px,2vw,24px);margin:.58em 0}
nav{display:grid;grid-template-columns:1fr 1fr;gap:clamp(14px,2vw,31px);margin:3vh 0 4vh}
a{display:flex;align-items:center;justify-content:center;text-decoration:none;padding:2.3vh 1vw;color:inherit;background:#fffdef;gap:.38em;border:clamp(3px,.34vw,7px) solid;border-radius:.64em;box-shadow:0 .18em #171527;font-size:clamp(19px,3vw,42px)}
a img{width:1.81em;height:1.81em;object-fit:contain}
a:active{transform:translateY(.13em);box-shadow:none}
.dual{grid-column:span 2;background:#4ce3ce}.touch{background:#ff7e7b}
footer{display:inline-block;color:white;background:#171527;border-radius:40px;padding:.47em 1.47em;font-size:clamp(12px,1.6vw,18px)}
@media(max-width:490px){main{padding:4vw}nav{grid-template-columns:1fr}a{padding:2.2vh 1vw;font-size:6.2vw}.dual{grid-column:span 1}}
</style></head>
<body><main><header><img alt="" src="__ART131__"><div><h1><b>怪事 TV</b>　选择屏幕</h1>
<p>一扇宽窗口选第一项。两个窗口按位置各选一项。</p></div></header>
<nav><a class="dual" href="full"><img alt="" src="__ART132__">单窗口双屏</a>
<a href="left"><img alt="" src="__ART133__">左屏看题</a>
<a class="touch" href="right"><img alt="" src="__ART137__">右屏操作</a></nav>
<footer>仅限驻车娱乐　·　联机后可换屏，声音跟随操作屏</footer></main></body></html>"""


def build_pages():
    name = HERE / "game.html"
    if not name.is_file():
        name = HERE.parent / "dist" / "怪事TV-双屏闪玩秀.html"
    game = name.read_text(encoding="utf-8")
    style = (HERE / "link.css").read_text(encoding="utf-8")
    js = (HERE / "link.js").read_text(encoding="utf-8")
    assert "const relay={role:''};" in game
    images = json.loads(game.split('const ART=', 1)[1].split(', AUDIO=', 1)[0])
    menu = re.sub(r"__ART(\d+)__", lambda m: html.escape(images[m[1]], quote=True), MENU)
    flipped = (menu.replace('左屏看题', '左屏操作').replace('右屏操作', '右屏看题')
                  .replace('<a href="left">', '<a class="touch" href="left">')
                  .replace('<a class="touch" href="right">', '<a href="right">')
                  .replace(images['133'], '__ICON__').replace(images['137'], images['133'])
                  .replace('__ICON__', images['137']))
    pages = {"": menu.encode(), "flipped-menu": flipped.encode(), "full": game.encode()}
    for side in ("left", "right"):
        body = game.replace("const relay={role:''};", "const relay={role:'"+side+"'};", 1)
        body = body.replace("<body>", '<body class="link'+side.title()+'">', 1)
        body = body.replace("</style>", style+"\n</style>", 1)
        index = body.rindex("})();\n</script>")
        pages[side] = (body[:index]+"\n;"+js+"\n;"+body[index:]).encode()
    return pages


class Broadcast:
    # Current round only. Late joiners get the complete round, then only new inputs.
    def __init__(self):
        self.cv = Condition()
        self.version = 0
        self.times = {"pad": 0., "display": 0.}
        self.source = ""
        self.state = {}
        self.history = []
        self.epoch = 0
        self.handoff = None
        self.profile = None
        self.profile_version = 0

    @property
    def active(self):
        return 'right' if self.epoch % 2 else 'left'

    # The two physical URLs stay fixed. Only the active device runs the input loop.
    # A pending transfer remains available until the new pad publishes its first frame.
    def redirect(self, side):
        result = {"change": self.epoch}
        if side == self.active:
            if self.handoff is not None:
                result["handoff"] = self.handoff
            elif self.profile is not None:
                result["profile"] = self.profile
        return result

    def update(self, msg: dict):
        now = monotonic()
        name = msg.pop('client')
        offset = msg.pop('offset')
        events = msg.pop('tape')
        side = msg.pop('side')
        epoch = msg.pop('epoch')
        swap = msg.pop('swap', None)
        profile = msg.pop('profile', None)
        if side not in ('left', 'right') or not isinstance(epoch, int):
            raise ValueError('invalid side')
        if (swap is not None and (not isinstance(swap, dict) or
                (msg.get("type") == 'play' and not msg.get('paused')))):
            raise ValueError('swap requires a menu or a paused game')
        if profile is not None and (not isinstance(profile, dict) or profile.get('version') != 1):
            raise ValueError('invalid profile')
        if (not isinstance(name, str) or not isinstance(offset, int) or offset < 0
                or not isinstance(events, list) or len(events) > 25000
                or not isinstance(msg.get('turn'), str) or len(msg.get('turn')) > 80
                or msg.get("type") not in ("poster", "play", "home")):
            raise ValueError('invalid state')
        if msg["type"] == "play":
            if not (isinstance(msg.get("id"), int) and 0 <= msg["id"] < 312
                    and isinstance(msg.get("speed"), (int, float)) and .35 < msg["speed"] < 2.6
                    and msg.get("state") in ("cue", "play", "reveal")
                    and isinstance(msg.get("tags"), list) and 2 <= len(msg["tags"]) <= 3):
                raise ValueError('invalid episode')
        with self.cv:
            if epoch != self.epoch or side != self.active:
                return self.redirect(side)
            if self.source and name != self.source and now-self.times["pad"] < RECONNECT:
                return {"busy": True}
            if msg['turn'] != self.state.get('turn') or self.source != name:
                if offset != 0:
                    return {"reset": True}
                self.history = []
            if offset > len(self.history) or offset + len(events) > 26000:
                return {"reset": True}
            self.history[offset:] = events
            if profile is not None:
                self.profile, self.profile_version = profile, self.profile_version + 1
            if swap is not None:
                self.handoff = dict(snapshot=swap, frame=dict(msg, tape=self.history, offset=0))
                self.epoch += 1
                self.version += 1
                self.source = ''
                self.state = {}
                self.history = []
                self.times = {"pad": 0., "display": 0.}
                self.cv.notify_all()
                return self.redirect(side)
            self.handoff = None
            self.source = name
            self.state = msg
            self.version += 1
            self.times["pad"] = now
            self.cv.notify_all()
            return {"connected": now-self.times["display"] < WATCHDOG}

    def view(self, after: int, turn: str, offset: int, side: str, epoch: int, saved: int):
        if side not in ('left', 'right'):
            raise ValueError('invalid side')
        with self.cv:
            if epoch != self.epoch or side == self.active:
                return self.redirect(side)
            now = monotonic()
            self.times["display"] = now
            if after == self.version and now-self.times["pad"] < RECONNECT:
                self.cv.wait_for(lambda: after != self.version, timeout=.86)
            if epoch != self.epoch:
                return self.redirect(side)
            linked = bool(self.source) and monotonic()-self.times["pad"] < RECONNECT
            result = {"connected": linked, "version": self.version}
            if linked and side == 'left' and self.profile is not None and saved != self.profile_version:
                result.update(profile=self.profile, saved=self.profile_version)
            if linked and self.version != after:
                if not 0 <= offset <= len(self.history) or turn != self.state.get("turn"):
                    offset = 0
                result["data"] = dict(self.state, tape=self.history[offset:], offset=offset)
            return result


def private_ip(address):
    ip = ipaddress.ip_address(address)
    return ip.version == 4 and (ip.is_private or ip.is_loopback) and not ip.is_unspecified


class RelayServer(ThreadingHTTPServer):
    allow_reuse_address = False
    daemon_threads = True

    def verify_request(self, request, address):
        return private_ip(address[0])

    def handle_error(self, request, client_address):
        if not isinstance(sys.exc_info()[1], (OSError, TimeoutError)):
            super().handle_error(request, client_address)


class Handler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"
    server_version = "OddTV"
    sys_version = ""
    disable_nagle_algorithm = True
    timeout = 7

    def log_message(self, *args):
        pass

    def reply(self, status, content=b'', mime='application/json; charset=utf-8'):
        self.send_response(status)
        self.send_header('Content-Type', mime)
        self.send_header('Content-Length', str(len(content)))
        self.send_header('Cache-Control', 'no-store')
        self.send_header('Referrer-Policy', 'no-referrer')
        self.send_header('X-Content-Type-Options', 'nosniff')
        self.send_header('Content-Security-Policy', "default-src 'none'; connect-src 'self'; img-src data:; media-src data:; style-src 'unsafe-inline'; script-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'")
        if self.close_connection:
            self.send_header('Connection', 'close')
        self.end_headers()
        if content:
            self.wfile.write(content)

    def respond(self, data):
        self.reply(200, json.dumps(data, separators=(',', ':'), ensure_ascii=False).encode())

    def endpoint(self):
        host = self.headers.get('Host', '').lower()
        if host not in self.server.hosts:
            return None
        origin = self.headers.get('Origin', '')
        if origin and origin != 'http://'+host:
            return None
        parsed = urlsplit(self.path)
        if parsed.netloc or not parsed.path.startswith(GATE):
            return None
        return parsed.path[len(GATE):]

    def do_GET(self):
        page = self.endpoint()
        if page == "" and self.server.channel.active == 'left':
            page = "flipped-menu"
        if page in self.server.pages:
            return self.reply(200, self.server.pages[page], 'text/html; charset=utf-8')
        if page == "view":
            try:
                query = parse_qs(urlsplit(self.path).query, max_num_fields=7)
                res = self.server.channel.view(int(query.get('v', ['0'])[0]), query.get('turn', [''])[0],
                                               int(query.get('offset', ['0'])[0]), query.get('side', [''])[0],
                                               int(query.get('epoch', ['0'])[0]), int(query.get('saved', ['0'])[0]))
                return self.respond(res)
            except (ValueError, KeyError):
                return self.reply(400)
        if self.path == GATE[:-1]:
            self.send_response(302)
            self.send_header('Location', GATE)
            self.send_header('Content-Length', '0')
            self.end_headers()
            return
        self.reply(404)

    def do_POST(self):
        if (self.endpoint() != 'update' or self.headers.get_content_type() != 'application/json'
                or self.headers.get('Transfer-Encoding')):
            self.close_connection = True
            return self.reply(403)
        try:
            size = int(self.headers.get('Content-Length', '-1'))
            if not 0 < size <= SIZE_LIMIT:
                self.close_connection = True
                return self.reply(413)
            data = json.loads(self.rfile.read(size))
            if not isinstance(data, dict):
                raise ValueError()
            self.respond(self.server.channel.update(data))
        except (ValueError, KeyError, TypeError, RecursionError):
            self.close_connection = True
            self.reply(400)


def main():
    parser = argparse.ArgumentParser(description="怪事 TV 双页联机")
    parser.add_argument("--local", action="store_true", help="仅限本机")
    parser.add_argument("--port", type=int, default=8765)
    parser.add_argument("--address", type=ipaddress.IPv4Address, help="只使用电脑的指定局域网 IPv4 地址")
    args = parser.parse_args()
    if args.address and (args.local or not private_ip(args.address) or args.address.is_loopback):
        parser.error("请单独使用 --address 和本机的局域网 IPv4 地址，或改用 --local。")
    if not 0 <= args.port <= 65535:
        parser.error("端口超出范围。")
    pages = build_pages()
    addresses = ['127.0.0.1']
    if args.address:
        addresses = [str(args.address)]
    elif not args.local:
        try:
            for info in socket.getaddrinfo(socket.gethostname(), None, socket.AF_INET):
                address = info[-1][0]
                if private_ip(address) and address not in addresses and not address.startswith(("169.254.", "127.")):
                    addresses.insert(0, address)
        except OSError:
            pass
    bind_to = str(args.address) if args.address else '127.0.0.1' if args.local else '0.0.0.0'
    with RelayServer((bind_to, args.port), Handler) as server:
        server.pages = pages
        server.channel = Broadcast()
        port = server.server_address[1]
        server.hosts = {f'{ip}:{port}' for ip in addresses + ['localhost']}
        print("怪事 TV  |  仅限驻车娱乐", flush=True)
        print("请在两块屏上打开同一个局域网地址。按左右位置选屏，联机后可以点换屏。", flush=True)
        for ip in addresses:
            label = "本机测试" if ip == '127.0.0.1' else "局域网"
            print(f"{label}    http://{ip}:{port}{GATE}", flush=True)
        print("游戏期间保持此窗口开启。结束时按 Ctrl+C 或关闭窗口。", flush=True)
        if len(addresses) == 1 and not args.local and not args.address:
            print("没有找到局域网 IPv4 地址，请检查电脑网络后重新运行。", flush=True)
        try:
            server.serve_forever(poll_interval=.35)
        except KeyboardInterrupt:
            pass


if __name__ == "__main__":
    try:
        main()
    except OSError as err:
        print(f"无法开播，请检查端口和游戏文件。{err}")
        raise SystemExit(1)
