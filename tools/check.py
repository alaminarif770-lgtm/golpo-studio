"""check.py: goes through the whole film WITHOUT drawing it (a 60 s film: under a minute) and finds what the eye misses.
    python3 tools/check.py EPISODE_DIR            → last line CHECK RESULT: OK or a number of faults
SHORT  a hand does not reach the thing it holds (over 2 cm)     WRIST  a wrist is bent over 100 degrees
SLIDES a body moves, its standing foot is dragged along         JUMPS  somebody is suddenly somewhere else inside one shot
GONE / COMES  somebody in the picture vanishes or appears inside a shot      CAMERA  the camera jumps inside a shot
What is meant so (a ghost, a car that carries somebody): "ok": {"SLIDES 12.4": "sits in the car"} in meta.json, always with a reason. Every fault goes into EPISODE_DIR/faults.json for tools/fault.py.
It cannot see: a leg through cloth, a dark face, an ugly gesture. For that tools/draw.py strip and stills, with your own eyes."""
import sys, os, json, math, time; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import draw
D = .1
def main(ep):
    ep = ep.rstrip('/'); name = os.path.basename(ep); t0 = time.time(); P = draw.Page(name, 320, 180); q = P.q; end = q.evaluate('END'); cuts = q.evaluate('CUTS') + [end]
    F = {}; last = None; shot = lambda t: sum(c <= t + 1e-6 for c in cuts[1:-1])
    def add(kind, t, who, txt):
        k = (kind, shot(t), who); F.setdefault(k, dict(kind=kind, t=round(t, 2), shot=shot(t), who=who, text=txt, n=0))['n'] += 1
    dist = lambda a, b: math.hypot(a[0] - b[0], a[2] - b[2])
    for i in range(int(end / D)):
        t = i * D; q.evaluate('window.move(%r)' % t); L = q.evaluate('window.PEOPLE?window.PEOPLE():[]'); c = q.evaluate('CAMP()')
        same = last and last[0] == shot(t)
        for p in L:
            who = '%s#%d' % (p['name'], p['id'])
            if not p['vis']: continue
            if p['view']:
                for h in (0, 1):
                    if p['miss'][h] > .02: add('SHORT', t, who, 'hand %d is %d cm short' % (h, p['miss'][h] * 100))
                    if p['bent'][h] > 100: add('WRIST', t, who, 'wrist %d bent %d degrees' % (h, p['bent'][h]))
        if same:
            if math.dist(c[:3], last[2][:3]) > .5: add('CAMERA', t, 'camera', 'moves %.1f m in %.1f s' % (math.dist(c[:3], last[2][:3]), D))
            for p, o in zip(L, last[1]):
                who = '%s#%d' % (p['name'], p['id'])
                if o['vis'] and o['view'] and not p['vis']: add('GONE', t, who, 'vanishes inside the shot')
                if p['vis'] and p['view'] and not o['vis']: add('COMES', t, who, 'appears inside the shot')
                if not (p['vis'] and o['vis'] and (p['view'] or o['view'])): continue
                d = dist(p['p'], o['p'])
                if d > .45: add('JUMPS', t, who, '%.2f m in %.1f s' % (d, D))
                elif d > .012 and not p['sit']:
                    low = min(p['f'], key=lambda f: f[1]); j = p['f'].index(low); s = min(dist(p['f'][k], o['f'][k]) for k in (0, 1))
                    if s > .02 and s > d * .5: add('SLIDES', t, who, 'the standing foot is dragged %.0f cm in %.1f s' % (s * 100, D))
        last = (shot(t), L, c)
    P.close(); m = {}
    try: m = json.load(open(ep + '/meta.json', encoding='utf8')).get('ok', {})
    except Exception: pass
    out = sorted(F.values(), key=lambda f: f['t']); bad = [f for f in out if '%s %s' % (f['kind'], f['t']) not in m and f['n'] > (0 if f['kind'] in ('GONE', 'COMES', 'JUMPS', 'CAMERA') else 1)]
    for f in bad: print('%-6s %6.2f s  shot %d  %s: %s (%d times)' % (f['kind'], f['t'], f['shot'], f['who'], f['text'], f['n']))
    p = ep + '/faults.json'; old = json.load(open(p, encoding='utf8')) if os.path.exists(p) else []; seen = {(o['kind'], o['who'], o['shot']) for o in old if o.get('by') == 'check'}
    old += [dict(f, by='check', booked=False) for f in bad if (f['kind'], f['who'], f['shot']) not in seen]; json.dump(old, open(p, 'w', encoding='utf8'), ensure_ascii=False, indent=1)
    print('%d moments, %.0f s' % (int(end / D), time.time() - t0)); print('CHECK RESULT:', 'OK' if not bad else '%d FAULTS' % len(bad)); return len(bad)
if __name__ == '__main__': sys.exit(1 if main(sys.argv[1]) else 0) if len(sys.argv) == 2 else print(__doc__)
