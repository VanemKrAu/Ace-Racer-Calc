#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""重新渲染 PWA 截图（manifest.json 引用的那 6 张 WebP）。

用法：
    python scripts/render-screenshots.py                 # 默认起本地静态服务，截当前工作区代码
    python scripts/render-screenshots.py --url <地址>     # 换地址（如线上 https://aceracercalc.top/）
    python scripts/render-screenshots.py --out <目录>     # 换输出目录（默认项目根目录）
    python scripts/render-screenshots.py --chrome <路径>  # 指定 Chromium / Edge 可执行文件
    python scripts/render-screenshots.py --quality <1-100> # WebP 压缩质量（默认 88）

输出（直接输出 WebP，不再输出 PNG；与 manifest.json 中的 sizes / type 声明一致）：
    screenshot-desktop-1.webp ~ 3.webp   2560×1516（1280×758 视口 @2x）
    screenshot-mobile-1.webp  ~ 3.webp   1440×3200（720×1600 视口 @2x）

截图状态：炎龙驹 · 对手反制 0% · 先机 30 / 汇能 45（严格在炎龙驹基础上限内）
          · 释放一大所需氮气 1 个 · 大招内释放氮气 2 个 · 勾选「能源回收」赋能
          → 首发 ✅ 133.500% / 循环 ✅ 150.500%（双轨达成，结论区全绿）

防弹窗保障：
    1) 拦截 **/api/plans* 返回空 site_meta（禁用 announcement 与 profile_prompt）；
    2) 预设 localStorage 跳过个人信息引导弹窗；
    3) 截图前强制断言不存在 #cpAnnouncementModal 或任何打开的 .cp-modal-overlay。

依赖：python3 + playwright + Pillow（可选自动探测本机 Edge/Chrome）
"""
import argparse
import io
import mimetypes
import os
import socket
import sys
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

from PIL import Image
from playwright.sync_api import sync_playwright

CAR_NAME = "炎龙驹"
EMPTY_API_JSON = (
    '{"success":true,"data":{"items":[],"total":0,"page":1,"has_more":false},'
    '"site_meta":{"announcement":{"enabled":false},"profile_prompt":{"enabled":false}}}'
)
EMPTY_OFFICIAL_JSON = '{"success":true,"data":null}'

mimetypes.add_type("image/webp", ".webp")
mimetypes.add_type("text/javascript", ".js")
mimetypes.add_type("text/css", ".css")


class QuietLocalHandler(SimpleHTTPRequestHandler):
    def do_GET(self):
        if self.path.startswith("/api/"):
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.end_headers()
            body = EMPTY_OFFICIAL_JSON if "official=1" in self.path else EMPTY_API_JSON
            self.wfile.write(body.encode("utf-8"))
            return
        super().do_GET()

    def log_message(self, format, *args):
        pass


def start_local_server(root):
    sock = socket.socket()
    sock.bind(("127.0.0.1", 0))
    port = sock.getsockname()[1]
    sock.close()
    srv = ThreadingHTTPServer(("127.0.0.1", port), partial(QuietLocalHandler, directory=root))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, f"http://127.0.0.1:{port}/index.html"


def find_browser(override=None):
    if override:
        return override
    for cand in [
        r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
        r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
        r"C:\Program Files\Google\Chrome\Application\chrome.exe",
        r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
    ]:
        if os.path.exists(cand):
            return cand
    return None


SETUP_JS = r"""() => {
  function setVal(id, v) {
    const el = document.getElementById(id);
    if (!el) return;
    const setter = Object.getOwnPropertyDescriptor(el.constructor.prototype, 'value').set;
    setter.call(el, String(v));
    el.dispatchEvent(new Event('input', {bubbles: true}));
    el.dispatchEvent(new Event('change', {bubbles: true}));
  }
  function check(id, on) {
    const el = document.getElementById(id);
    if (el && el.checked !== on) { el.checked = on; el.dispatchEvent(new Event('change', {bubbles: true})); }
  }
  const cr = document.getElementById('counterRange');
  if (cr) {
    const setter = Object.getOwnPropertyDescriptor(cr.constructor.prototype, 'value').set;
    setter.call(cr, '0');
    cr.dispatchEvent(new Event('input', {bubbles: true}));
    cr.dispatchEvent(new Event('change', {bubbles: true}));
    if (window.updateCounterSlider) updateCounterSlider();
  }
  setVal('inputFirstNitroCount', 1);
  setVal('inputNitroCount', 2);
  check('chk_huishou', true);
  setVal('inputXianji', 30);
  setVal('inputHuineng', 45);
  return true;
}"""

CLEAN_JS = r"""() => {
  document.body.classList.remove('performance-mode', 'cp-modal-locked');
  const t = document.getElementById('copyToast');
  if (t) { t.className = 'copy-toast'; t.style.opacity = '0'; }
  document.querySelectorAll('.cp-toast, .toast, [role="status"]').forEach(el => {
    if (el.id === 'copyToast' || (el.textContent || '').includes('草稿') || (el.textContent || '').includes('性能')) {
      el.style.display = 'none';
    }
  });
  const badModals = [];
  if (document.getElementById('cpAnnouncementModal')) badModals.push('cpAnnouncementModal');
  document.querySelectorAll('.cp-modal-overlay.is-open, .modal-overlay.is-open, #arcProfilePromptModal').forEach(el => {
    badModals.push(el.id || el.className);
  });
  return { badModals };
}"""

POS_JS = """(marks) => {
  const out = {};
  for (const m of marks) {
    const els = [...document.querySelectorAll('div,span,h2,h3')].filter(e =>
      (e.textContent || '').includes(m) && (e.className || '').toString().match(/divider|card-title|result-title/));
    out[m] = els.length ? Math.round(els[0].getBoundingClientRect().top + window.scrollY) : null;
  }
  out['__scrollH'] = document.body.scrollHeight;
  return out;
}"""

CARDS_JS = """() => {
  const g = id => { const e = document.getElementById(id); if (!e) return null;
    const r = e.getBoundingClientRect();
    return {top: Math.round(r.top + window.scrollY), bot: Math.round(r.bottom + window.scrollY)}; };
  const byTitle = t => { const e = [...document.querySelectorAll('.card-title')].find(x => x.textContent.includes(t));
    if (!e) return null; const r = e.closest('.card').getBoundingClientRect();
    return {top: Math.round(r.top + window.scrollY), bot: Math.round(r.bottom + window.scrollY)}; };
  return { first: g('resultCardFirst'), loop: g('resultCardLoop'),
           chip: byTitle('智能芯片'), nitro: byTitle('大招期间氮气'),
           vh: window.innerHeight, scrollH: document.body.scrollHeight };
}"""


def framed_y(cards, keys, vh, scroll_h, margin=20):
    tops, bots = [], []
    for k in keys:
        c = cards.get(k)
        if c:
            tops.append(c["top"])
            bots.append(c["bot"])
    if not tops:
        return None
    top, bot = min(tops), max(bots)
    h = bot - top
    if h > vh - 2 * margin:
        y = round(top - max(0, (vh - h) / 2))
    else:
        y = min(bot + margin - vh, top - margin)
    return int(max(0, min(y, scroll_h - vh)))


def prepare(pg, url):
    if not url.startswith("http://127.0.0.1:"):
        pg.route("**/api/plans*", lambda route: route.fulfill(
            status=200, content_type="application/json",
            body=(EMPTY_OFFICIAL_JSON if "official=1" in route.request.url else EMPTY_API_JSON),
        ))
    pg.goto(url, wait_until="load", timeout=90000)
    pg.evaluate("""() => {
        try {
            localStorage.setItem('arc_profile_intro_v1', '1');
            localStorage.setItem('arc_profile_nickname_v1', 'Vanem');
            localStorage.setItem('arc_profile_prompt_state_v1', JSON.stringify({visits: 1, count: 99, last: Date.now()}));
        } catch (_) {}
    }""")
    pg.wait_for_timeout(1200)
    try:
        pg.click("#closeTutorialBtn", timeout=1500)
        pg.wait_for_timeout(300)
    except Exception:
        pass
    cid = pg.evaluate(
        "(n) => { const c = CAR_DATABASE.find(x => !x.comingSoon && x.name === n); return c ? c.id : null; }",
        CAR_NAME,
    )
    if cid is None:
        raise SystemExit(f"car-database.js 里找不到车辆：{CAR_NAME}")
    pg.evaluate("(id) => { if (window.pickCar) pickCar(id); }", cid)
    pg.wait_for_function("""() => {
        const img = document.getElementById('carImage');
        const c0 = document.getElementById('dsAmbientImg');
        const c1 = document.getElementById('dsAmbientImg2');
        const carReady = img && img.complete && img.naturalWidth > 0 && img.style.display !== 'none';
        const ambReady = (c0 && c0.classList.contains('is-on')) || (c1 && c1.classList.contains('is-on'));
        return carReady && ambReady;
    }""", timeout=15000)
    pg.wait_for_timeout(500)
    pg.evaluate(SETUP_JS)
    pg.wait_for_function("() => !document.querySelector('.cp-loading-box')", timeout=10000)
    pg.wait_for_timeout(900)


def shoot_webp(pg, y, path, quality=88):
    pg.evaluate(CLEAN_JS)
    pg.evaluate(f"window.scrollTo(0, {int(y)})")
    pg.wait_for_timeout(900)
    check = pg.evaluate(CLEAN_JS)
    if check["badModals"]:
        raise RuntimeError(f"截图 {path} 检测到未关闭弹窗：{check['badModals']}")
    if pg.evaluate("() => !!document.querySelector('.cp-loading-box')"):
        raise RuntimeError(f"截图 {path} 时方案库仍处于加载态")
    png_bytes = pg.screenshot(type="png")
    im = Image.open(io.BytesIO(png_bytes)).convert("RGB")
    im.save(path, format="WEBP", quality=quality, method=6)
    print(f"  写出 {path}  {im.size[0]}×{im.size[1]}  {os.path.getsize(path)}B  (y={int(y)})")


def main():
    repo_root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    ap = argparse.ArgumentParser()
    ap.add_argument("--url", default=None, help="目标页面 URL；默认起本地服务截当前工作区")
    ap.add_argument("--out", default=repo_root)
    ap.add_argument("--chrome", default=None, help="Chromium/Edge 可执行文件路径")
    ap.add_argument("--quality", type=int, default=88)
    a = ap.parse_args()
    out = a.out
    os.makedirs(out, exist_ok=True)

    srv = None
    url = a.url
    if not url:
        srv, url = start_local_server(repo_root)

    try:
        exe = find_browser(a.chrome)
        with sync_playwright() as p:
            b = p.chromium.launch(headless=True, executable_path=exe) if exe else p.chromium.launch(headless=True)

            # ── 桌面 2560×1516 ────────────────────────────────────────────
            ctx = b.new_context(viewport={"width": 1280, "height": 758}, device_scale_factor=2, locale="zh-CN")
            pg = ctx.new_page()
            prepare(pg, url)
            pos = pg.evaluate(POS_JS, ["基础属性及赋能调整区"])
            cards = pg.evaluate(CARDS_JS)
            print("桌面锚点:", pos, "| 卡片:", cards)
            shoot_webp(pg, 0, os.path.join(out, "screenshot-desktop-1.webp"), a.quality)
            shoot_webp(pg, max(0, (pos["基础属性及赋能调整区"] or 700) - 60), os.path.join(out, "screenshot-desktop-2.webp"), a.quality)
            y3 = framed_y(cards, ["first", "loop"], cards["vh"], cards["scrollH"])
            shoot_webp(pg, y3 if y3 is not None else 2000, os.path.join(out, "screenshot-desktop-3.webp"), a.quality)
            ctx.close()

            # ── 移动 1440×3200 ────────────────────────────────────────────
            ctx2 = b.new_context(
                viewport={"width": 720, "height": 1600},
                device_scale_factor=2,
                locale="zh-CN",
                is_mobile=True,
                has_touch=True,
                user_agent="Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36",
            )
            pg2 = ctx2.new_page()
            prepare(pg2, url)
            cards2 = pg2.evaluate(CARDS_JS)
            print("移动卡片:", cards2)
            shoot_webp(pg2, 0, os.path.join(out, "screenshot-mobile-1.webp"), a.quality)
            y2 = framed_y(cards2, ["first", "loop"], cards2["vh"], cards2["scrollH"])
            shoot_webp(pg2, y2 if y2 is not None else 3520, os.path.join(out, "screenshot-mobile-2.webp"), a.quality)
            y3m = max(0, (cards2["nitro"]["top"] if cards2.get("nitro") else 4400) - 25)
            shoot_webp(pg2, y3m, os.path.join(out, "screenshot-mobile-3.webp"), a.quality)
            ctx2.close()
            b.close()
    finally:
        if srv:
            srv.shutdown()

    print("完成。")
    return 0


if __name__ == "__main__":
    sys.exit(main())
