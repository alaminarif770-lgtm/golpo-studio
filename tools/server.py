"""server.py: what the machines of golpo-studio run (GitHub Actions). Called by .github/workflows/render.yml, not by hand.
    prepare            unpack inputs/episode.zip, open the episode, compare with the sound, plan the pieces
    part K             machine K draws its pieces (seg/00012.mp4)
    join               all pieces + sound -> out/TAG.mp4, checks, sheet
Pieces are short and dealt out like cards (0,20,40 ... / 1,21,41 ...), so that no machine gets all the heavy shots."""
import sys, os, json, zipfile, subprocess, glob, shutil, time, re
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import draw
ROOT, FPS, MAX = draw.ROOT, draw.FPS, 20; os.chdir(ROOT)
run = lambda *a: subprocess.run(a, check=True, capture_output=True, text=True).stdout.strip()
def secs(f): return float(run('ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f))
def out(**k):
    for a, b in k.items(): print(a, '=', b); open(os.environ.get('GITHUB_OUTPUT', os.devnull), 'a').write('%s=%s\n' % (a, b))


def unpack():
    z = zipfile.ZipFile('inputs/episode.zip'); m = json.loads(z.read('meta.json')); slug = m['slug']
    if not re.fullmatch(r'[a-z0-9_]+', slug): raise SystemExit('PROBLEM: slug may hold only a-z 0-9 _')
    d = 'episodes/' + slug; shutil.rmtree(d, ignore_errors=True); os.makedirs(d); z.extractall(d); return slug, m


def prepare():
    slug, m = unpack(); snd = glob.glob('inputs/sound.*'); t = time.time(); P = draw.Page(slug, 640, 360); end = P.q.evaluate('END'); N = int(end * FPS)
    for i in range(6): P.jpg(end * (i + .5) / 6)                                    # every sixth of the film opens without an error
    P.close(); s = secs(snd[0]) if snd else None; print('film %.2f s, sound %s, opened in %.0f s, drawn by %s' % (end, s, time.time() - t, P.gpu))
    if os.environ.get('GITHUB_ACTIONS') and 'llvmpipe' not in P.gpu: print('::warning::Mesa is missing, drawing is about 4 times slower')
    if s is None: raise SystemExit('PROBLEM: inputs/sound.* is missing')
    if abs(s - end) > 1.0: raise SystemExit('PROBLEM: the film is %.1f s, the sound %.1f s' % (end, s))
    size = max(20, min(60, N // MAX // 3 + 1)); seg = [[a, min(N, a + size)] for a in range(0, N, size)]; k = min(MAX, len(seg)); os.makedirs('plan', exist_ok=True)
    json.dump(dict(slug=slug, frames=N, seg=seg, machines=k), open('plan/plan.json', 'w')); out(machines=json.dumps(list(range(k))), slug=slug, frames=N)


def pieces(slug, todo, seg):
    P = None
    for i in todo:
        for turn in (1, 2, 3):
            try:
                P = P or draw.Page(slug, 1920, 1080); f = 'seg/%05d.mp4' % i
                p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', str(FPS), '-i', '-', '-c:v', 'libx264', '-threads', '1', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', '-color_range', 'tv', '-g', '60', '-video_track_timescale', '15360', f + '.t.mp4'], stdin=subprocess.PIPE)
                for n in range(*seg[i]): p.stdin.write(P.jpg(n / FPS))
                p.stdin.close()
                if p.wait(): raise RuntimeError('ffmpeg')
                os.rename(f + '.t.mp4', f); break
            except Exception as e:
                print('piece', i, 'try', turn, repr(e)[:300], flush=True)
                try: P and P.close()
                except Exception: pass
                P = None
        else: raise SystemExit(1)
    P and P.close()


def part(k):
    slug, _ = unpack(); pl = json.load(open('plan/plan.json')); os.makedirs('seg', exist_ok=True); mine = list(range(k, len(pl['seg']), pl['machines'])); w = min(int(os.environ.get('WORKERS') or 3), len(mine)); t = time.time()   # 2 to 4 workers are equally fast on 4 cores
    ps = [subprocess.Popen([sys.executable, __file__, 'pieces', slug, json.dumps(mine[i::w]), json.dumps(pl['seg'])]) for i in range(w)]; bad = sum(p.wait() != 0 for p in ps); n = sum(pl['seg'][i][1] - pl['seg'][i][0] for i in mine)
    print('MACHINE %d: %d frames, %d workers, %.0f s, %.2f frames/s' % (k, n, w, time.time() - t, n / (time.time() - t)))
    if bad: raise SystemExit('PROBLEM: %d workers failed' % bad)


def join():
    import cv2, numpy as np
    slug, m = unpack(); pl = json.load(open('plan/plan.json')); N = pl['frames']; tag = os.environ['TAG']; os.makedirs('out', exist_ok=True); L = ['seg/%05d.mp4' % i for i in range(len(pl['seg']))]; miss = [f for f in L if not os.path.exists(f)]
    if miss: raise SystemExit('PROBLEM: %d pieces missing: %s' % (len(miss), miss[:5]))
    open('list.txt', 'w').write(''.join("file '%s'\n" % f for f in L)); film = 'out/%s.mp4' % tag
    run('ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', 'list.txt', '-i', glob.glob('inputs/sound.*')[0], '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-t', str(N / FPS), '-movflags', '+faststart', film)
    c = cv2.VideoCapture(film); bad = []; i = 0; pic = []; dark = []; ends = {s[1] for s in pl['seg']}; step = max(1, N // 40); prev = None; jump = []
    while True:
        ok, f = c.read()
        if not ok: break
        g = cv2.resize(f, (64, 36), interpolation=3).astype(float)
        if g.mean() < 2 and 20 < i < N - 25: dark.append(i)
        if i % step == step // 2: x = cv2.resize(f, (480, 270), interpolation=3); cv2.putText(x, '%d:%04.1f' % (i / FPS // 60, i / FPS % 60), (6, 20), 0, .6, (255, 255, 255), 1); pic.append(x)
        i += 1
    if i != N: bad.append('%d frames, %d expected' % (i, N))
    if dark: bad.append('%d black frames, first at %.1f s' % (len(dark), dark[0] / FPS))
    v = subprocess.run(['ffmpeg', '-hide_banner', '-i', film, '-af', 'volumedetect', '-vn', '-f', 'null', '-'], capture_output=True, text=True).stderr; mean = float(re.search(r'mean_volume: (-?[\d.]+)', v)[1])
    if mean < -35: bad.append('the sound is nearly silent (%.0f dB)' % mean)
    draw.sheet(pic, 4, 'out/qa_sheet.jpg'); open('out/qa_log.txt', 'w').write('\n'.join(['PROBLEM: ' + b for b in bad] + ['frames %d, %.1f s, sound %.1f dB' % (i, i / FPS, mean), 'RESULT: ' + ('PROBLEM' if bad else 'OK')]) + '\n'); print(open('out/qa_log.txt').read())
    import base64; shutil.copy('episodes/%s/meta.json' % slug, 'out/meta.json'); sub = {k: m.get(k) for k in ('slug', 'title', 'title_options', 'description', 'tags')}
    open('out_note.txt', 'w').write(('QA PROBLEM: look at qa_log.txt' if bad else '20 machines, checked: OK') + '\n\n<!--GOLPO_META:' + base64.b64encode(json.dumps(sub, ensure_ascii=False).encode()).decode() + '-->\n')
    for t in ('thumbA.jpg', 'thumbB.jpg'):
        if os.path.exists('episodes/%s/%s' % (slug, t)): shutil.copy('episodes/%s/%s' % (slug, t), 'out/')


if __name__ == '__main__':
    a = sys.argv[1:]
    if a[0] == 'prepare': prepare()
    elif a[0] == 'part': part(int(a[1]))
    elif a[0] == 'pieces': pieces(a[1], json.loads(a[2]), json.loads(a[3]))
    elif a[0] == 'join': join()
