"""draw.py: open an episode in a hidden Chrome and draw it. Needs python playwright with Chromium, opencv, ffmpeg.
    python3 tools/draw.py stills EPISODE OUT.jpg 0.4,2.6,4.4      single moments in one sheet, 960 wide each: LOOK at every shot
    python3 tools/draw.py strip  EPISODE OUT.jpg 0.25 [t0 t1]     one small picture every 0.25 s: movement, jumps, who is missing
    python3 tools/draw.py zoom   EPISODE OUT.jpg 12.6 740,300,480,320    a piece at full HD: eyes, hands, edges
    python3 tools/draw.py render EPISODE DIR [k n]                every frame, 1920x1080, 30 a second; k n = only frames k, k+n ... (n workers, one process each)
    python3 tools/draw.py join   DIR SOUND.wav OUT.mp4            frames + sound
Speed measured 30 Dec 2026 on 2 cores: about 0.75 frames a second at full HD with two workers."""
import sys, os, time, base64, threading, http.server, functools, subprocess
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); FPS = 30


class Page:
    def __init__(s, ep, w, h):
        from playwright.sync_api import sync_playwright
        class H(http.server.SimpleHTTPRequestHandler):
            extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, '.js': 'text/javascript'}
            def log_message(self, *a): pass
        s.srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=ROOT)); threading.Thread(target=s.srv.serve_forever, daemon=True).start()
        s.p = sync_playwright().start(); SW = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']; ci = bool(os.environ.get('GITHUB_ACTIONS'))
        # measured on GitHub, 30 Dec 2026: Mesa (gl-egl) draws 4.3 times as fast as SwiftShader; without Mesa we fall back
        for fl in ([['--use-gl=angle', '--use-angle=gl-egl'], SW] if ci else [SW]):
            s.b = s.p.chromium.launch(args=fl + ['--ignore-gpu-blocklist', '--no-proxy-server'], **(dict(channel='chrome') if ci else {})); t = s.b.new_page()
            s.gpu = t.evaluate("(()=>{const x=document.createElement('canvas').getContext('webgl2');return x?String(x.getParameter((x.getExtension('WEBGL_debug_renderer_info')||{}).UNMASKED_RENDERER_WEBGL||x.RENDERER)):''})()"); t.close()
            if s.gpu: break
            s.b.close()
        else: raise SystemExit('PROBLEM: no WebGL here')
        s.q = s.b.new_page(); bad = []
        s.q.on('console', lambda m: bad.append(m.text) if m.type == 'error' else None); s.q.goto('http://127.0.0.1:%d/page.html?ep=%s&w=%d&h=%d' % (s.srv.server_address[1], ep, w, h))
        for _ in range(360):
            if s.q.evaluate('window.READY||window.ERR||0'): break
            time.sleep(.5)
        e = s.q.evaluate('window.ERR||""')
        if e or bad or not s.q.evaluate('!!window.READY'): s.close(); raise SystemExit('PROBLEM: the scene does not open\n%s\n%s' % (e, '\n'.join(bad)[:3000]))
    def jpg(s, t): return base64.b64decode(s.q.evaluate('window.frame(%r)' % t).split(',')[1])
    def img(s, t): import cv2, numpy as np; return cv2.imdecode(np.frombuffer(s.jpg(t), np.uint8), 1)
    def close(s): s.b.close(); s.p.stop(); s.srv.shutdown()


def sheet(L, cols, out):
    import cv2, numpy as np
    while len(L) % cols: L.append(L[0] * 0)
    cv2.imwrite(out, np.vstack([np.hstack(L[i:i + cols]) for i in range(0, len(L), cols)]), [1, 88])


def main(a):
    if a[0] == 'join':
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', str(FPS), '-i', a[1] + '/%05d.jpg', '-i', a[2], '-c:v', 'libx264', '-crf', '18', '-preset', 'fast', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', a[3]], check=True); return
    import cv2
    if a[0] == 'render':
        k, n = (int(a[3]), int(a[4])) if len(a) > 3 else (0, 1); os.makedirs(a[2], exist_ok=True); P = Page(a[1], 1920, 1080); N = int(P.q.evaluate('END') * FPS)
        for i in range(k, N, n):
            f = '%s/%05d.jpg' % (a[2], i)
            if not os.path.exists(f): open(f + '.t', 'wb').write(P.jpg(i / FPS)); os.rename(f + '.t', f)
        print('DONE', k, 'of', n, 'frames', N); P.close(); return
    w = {'stills': 1280, 'strip': 640, 'zoom': 1920}[a[0]]; P = Page(a[1], w, w * 9 // 16); L = []
    mark = lambda f, t: cv2.putText(f, '%.2f' % t, (6, 20), 0, .6, (255, 255, 255), 1)
    if a[0] == 'stills': [(L.append(mark(cv2.resize(P.img(t), (960, 540), interpolation=3), t)), print(t, P.q.evaluate('JSON.stringify(window.MISS||0)'))) for t in map(float, a[3].split(','))]; sheet(L, 2, a[2])
    elif a[0] == 'strip':
        t0, t1 = (float(a[4]), float(a[5])) if len(a) > 5 else (0, P.q.evaluate('END')); d = float(a[3])
        for i in range(int((t1 - t0) / d)): L.append(mark(cv2.resize(P.img(t0 + i * d), (384, 216), interpolation=3), t0 + i * d))
        for j in range(0, len(L), 40): sheet(L[j:j + 40], 5, a[2] if j == 0 else a[2].replace('.jpg', '_%d.jpg' % (j // 40 + 1)))
    else: x, y, ww, hh = map(int, a[4].split(',')); cv2.imwrite(a[2], cv2.resize(P.img(float(a[3]))[y:y + hh, x:x + ww], None, fx=2, fy=2, interpolation=2))
    P.close(); print('OK', a[2])


if __name__ == '__main__': main(sys.argv[1:]) if len(sys.argv) > 2 else print(__doc__)
