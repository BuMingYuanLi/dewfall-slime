"""仅通过模拟器 WebView 读取布局与运行状态，实际输入由 Android 投递。"""
import base64
import io
import json
import os
from pathlib import Path
import socket
import struct
import subprocess
import time
import urllib.request
from urllib.parse import urlsplit

PACKAGE = "com.bumingyuanli.dewfall.preview"
OUT = Path("artifacts/android")


def adb(*args):
    return subprocess.check_output(["adb", *map(str, args)], timeout=55)


def shot(name):
    png = adb("exec-out", "screencap", "-p")
    if not png.startswith(b"\x89PNG\r\n\x1a\n"):
        raise RuntimeError("Android screenshot failed")
    (OUT / f"{name}.png").write_bytes(png)
    width, height = struct.unpack(">II", png[16:24])
    try:
        from PIL import Image
        image = Image.open(io.BytesIO(png)).convert("RGB")
        image.thumbnail((720, 420))
        buf = io.BytesIO()
        image.save(buf, "JPEG", quality=64, optimize=True)
        preview = buf.getvalue()
    except ImportError:
        preview = subprocess.run(["convert", "-", "-thumbnail", "720x420>",
                                  "-quality", "64", "jpg:-"], input=png,
                                 capture_output=True, check=True).stdout
    print("SHOT-" + name, base64.b64encode(preview).decode("ascii"))
    return width, height


class WebView:
    """仅连接由本次 adb forward 绑定到本机的调试端口。"""
    def __init__(self, port, path):
        self.sock = socket.create_connection(("127.0.0.1", port), timeout=55)
        self.reader = self.sock.makefile("rb")
        self.serial = 0
        key = base64.b64encode(os.urandom(16)).decode()
        headers = [f"GET {path} HTTP/1.1", f"Host: 127.0.0.1:{port}",
                   "Upgrade: websocket", "Connection: Upgrade",
                   f"Sec-WebSocket-Key: {key}", "Sec-WebSocket-Version: 13", "", ""]
        self.sock.sendall("\r\n".join(headers).encode())
        if b" 101 " not in self.reader.readline():
            raise OSError("WebView WebSocket upgrade failed")
        while True:
            header = self.reader.readline()
            if not header:
                raise OSError("Connection closed during upgrade")
            if header == b"\r\n":
                break

    def close(self):
        self.reader.close()
        self.sock.close()

    def send(self, data, opcode=1):
        mask = os.urandom(4)
        size = len(data)
        length = bytes([128 + size]) if size < 126 else struct.pack(">BH", 254, size)
        payload = bytes(v ^ mask[i % 4] for i, v in enumerate(data))
        self.sock.sendall(bytes([128 + opcode]) + length + mask + payload)

    def receive(self):
        data = bytearray()
        while True:
            header = self.reader.read(2)
            if len(header) != 2:
                raise OSError("WebView disconnected")
            first, length = header
            opcode = first & 15
            if length == 126:
                length, = struct.unpack(">H", self.reader.read(2))
            elif length == 127:
                length, = struct.unpack(">Q", self.reader.read(8))
            block = self.reader.read(length)
            if opcode == 8:
                raise OSError("WebView closed")
            if opcode == 9:
                self.send(block, 10)
                continue
            if opcode in (0, 1):
                data.extend(block)
                if first & 128:
                    return json.loads(data)

    def evaluate(self, expression):
        self.serial += 1
        params = {"expression": expression, "returnByValue": True}
        self.send(json.dumps({"id": self.serial, "method": "Runtime.evaluate",
                              "params": params}).encode())
        while True:
            msg = self.receive()
            if msg.get("id") == self.serial:
                break
        if "error" in msg or "exceptionDetails" in msg["result"]:
            raise RuntimeError(str(msg)[:650])
        return msg["result"]["result"].get("value")


def connect(port):
    deadline = time.monotonic() + 35
    while time.monotonic() < deadline:
        try:
            with urllib.request.urlopen(f"http://127.0.0.1:{port}/json/list", timeout=2) as res:
                pages = json.load(res)
            for page in pages:
                if page.get("type") != "page" or not page.get("url","").startswith("https://appassets.androidplatform.net/"):
                    continue
                path = urlsplit(page["webSocketDebuggerUrl"]).path
                browser = WebView(port, path)
                try:
                    bounds = json.loads(page.get("description") or "{}")
                except ValueError:
                    bounds = {}
                return browser, bounds
        except (OSError, ValueError, KeyError):
            pass
        time.sleep(.35)
    raise TimeoutError("No WebView page. Check emulator debugging and page load.")

def exercise(web, bounds):
    def wait(expression, label, timeout=16):
        until = time.monotonic() + timeout
        while time.monotonic() < until:
            result = web.evaluate(expression)
            if result:
                return result
            time.sleep(.2)
        snapshot = web.evaluate("""({url:location.pathname,width:innerWidth,height:innerHeight,
            dialog:document.querySelector('#overlay[open]')?.dataset.type,
            timer:document.querySelector('#time')?.textContent,
            text:document.body?.innerText.slice(0,250)})""")
        raise TimeoutError(f"{label} failed: {snapshot}")

    wait("""document.readyState === 'complete' && innerWidth>innerHeight &&
        document.querySelector('#title img')?.naturalWidth &&
        document.documentElement.classList.contains('touch-layout') &&
        !document.querySelector('#rotate-screen[open]')""", "landscape home", 30)
    time.sleep(3.4)
    width, height = shot("home")
    if width <= height:
        raise RuntimeError(f"Expected landscape, found {width}x{height}")
    print(f"Display {width}x{height}, WebView {bounds}")

    def position(selector):
        q = json.dumps(selector)
        wait(f"document.querySelector({q})?.getBoundingClientRect().width", selector)
        web.evaluate(f"document.querySelector({q}).scrollIntoView("
                     "{behavior:'instant', block:'center', inline:'center'})")
        time.sleep(.23)
        x, y, w, h, dpr = wait("""(() => {
          const el=document.querySelector(%s);
          if(!el || el.disabled) return false;
          const b=el.getBoundingClientRect();
          const x=b.x+b.width/2,y=b.y+b.height/2;
          if(!el.contains(document.elementFromPoint(x,y))) return false;
          return [x,y,innerWidth,innerHeight,devicePixelRatio];
        })()""" % q, selector + " hit test")
        # WebView 的 screenX、screenY 是物理像素，界面内的矩形使用 CSS 像素。
        dx, dy = bounds.get("screenX", 0), bounds.get("screenY", 0)
        if abs(bounds.get("width", 0) - w*dpr) > 8 or abs(bounds.get("height", 0) - h*dpr) > 8:
            dx, dy = 0, 0
        sx = min(dpr, width / w)
        sy = min(dpr, height / h)
        return round(x*sx+dx), round(y*sy+dy)

    def tap(selector):
        x, y = position(selector)
        print(f"Tap {selector} at {x},{y}")
        adb("shell", "input", "tap", x, y)

    tap('[data-action="stages"]')
    wait("document.querySelectorAll('#overlay[open] [data-stage]').length === 8", "eight maps")
    tap('[data-stage="forest"]')
    wait("document.querySelector('#overlay[open][data-type=setup] [data-hero] img')?.naturalWidth", "hero art")
    wait("document.querySelectorAll('[data-hero]').length === 14", "14 heroes")
    target = 'yuzu'
    tap(f'[data-hero="{target}"]')
    wait(f"document.querySelector('[data-hero={target}]')?.getAttribute('aria-pressed') === 'true'", "hero choice")
    time.sleep(2.4)
    shot("hero")
    tap('[data-action="launch"]')
    wait("""!document.querySelector('#overlay[open]') &&
      document.querySelector('#playfield:not([hidden]) #arena')?.width > 10 &&
      document.querySelector('#hud-portrait')?.naturalWidth &&
      document.querySelector('#time').textContent !== '00:00'""", "game clock", 45)
    # 按屏幕实际像素校验游戏画布，避免把开孔安全区错误地当成窗口外边距。
    layout = web.evaluate("""(() => {
        const rect = sel => {
          const r=document.querySelector(sel).getBoundingClientRect();
          return [r.x,r.y,r.width,r.height].map(x=>Math.round(x*devicePixelRatio));
        };
        const style=getComputedStyle(document.documentElement);
        return {canvas:rect('#arena'),clock:rect('.wave-panel'),stick:rect('#joystick'),
          dash:rect('#touch-dash'),pause:rect('[data-action=pause]'),health:rect('.hud-vital'),
          native:['left','right'].map(s=>parseFloat(style.getPropertyValue('--native-'+s))||0),
          dpr:devicePixelRatio};
    })()""")
    print("Measured viewport",width,height,layout)
    left,right=[n*layout['dpr'] for n in layout['native']]
    tolerance=max(3,layout['dpr'])
    if any(abs(a-b)>tolerance for a,b in zip(layout["canvas"],[0,0,width,height])):
        raise RuntimeError("Canvas did not fill the screen")
    if bounds.get("screenX",0)!=0 or abs(bounds.get("width",width)-width)>tolerance:
        raise RuntimeError("WebView letterboxed")
    if abs(layout['clock'][0]+layout['clock'][2]/2-width/2)>tolerance:
        raise RuntimeError("Timer off centre")
    for name in ["stick","dash","pause","health"]:
        x,y,w,h=layout[name]
        if x<left-tolerance or x+w>width-right+tolerance:
            raise RuntimeError("Cutout overlaps "+name)
    x0,y0,sw0,sh0=layout["stick"]
    if abs((x0+sw0/2)/width-.19)>.022 or abs((y0+sh0/2)/height-.69)>.025:
        raise RuntimeError("Default stick position out of range")
    time.sleep(.95)
    shot("edge")
    tap("#crown-skill")
    wait("document.querySelector('#crown-skill').dataset.state === 'on'", "true damage", 8)
    print("PASS royal skill")
    x, y = position("#joystick")
    adb("shell", "input", "swipe", x, y, x+round(width*.08), y-round(height*.04), 620)
    tap("#touch-dash")
    wait("document.querySelector('#touch-dash').classList.contains('cooldown')", "dash", 5)
    timer = web.evaluate("document.querySelector('#time').textContent")
    wait(f"document.querySelector('#time').textContent !== {json.dumps(timer)}", "running battle", 25)
    sw,sh=shot("battle")
    # 取屏幕两侧四分之一高度处的窄条，旧版曾在这里留下统一色带。
    from PIL import Image
    with Image.open(OUT / "battle.png") as im:
        for x in [3,sw-6]:
            strip=im.crop((x,sh//8,x+3,7*sh//8)).convert("RGB")
            if len(set(strip.tobytes()[::3])) < 2 and len(set(strip.tobytes()[1::3])) < 2 and len(set(strip.tobytes()[2::3])) < 2:
                raise RuntimeError("Solid vertical margin at "+str(x))
    tap('[data-action="pause"]')
    wait("!!document.querySelector('#overlay[open][data-type=pause]')", "pause")
    tap('[data-action="resume"]')
    wait("!document.querySelector('#overlay[open]')", "resume")
    print("PASS: landscape, home, 8 stages, hero selection, battle timer, swipe, dash cooldown, pause/resume")


def run():
    pid = adb("shell", "pidof", "-s", PACKAGE).decode().strip()
    if not pid.isdecimal():
        raise RuntimeError("MainActivity process not found")
    port = int(adb("forward", "tcp:0", f"localabstract:webview_devtools_remote_{pid}"))
    try:
        web, bounds = connect(port)
        try:
            exercise(web, bounds)
        finally:
            web.close()
    finally:
        adb("forward", "--remove", f"tcp:{port}")


if __name__ == "__main__":
    try:
        run()
    except Exception:
        try:
            shot("failure")
        except Exception as exc:
            print(f"Could not collect screenshot: {exc}")
        raise
