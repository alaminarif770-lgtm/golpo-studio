"""lips.py: mouth shapes from the letters of each line and the loudness of the real voice (method of bhoot's lipsync.py).
    python3 tools/lips.py EPISODE_DIR story.json voice.mp3 windows.json      -> EPISODE_DIR/lips.js, used by engine/talk.js
windows.json: [[who, from, to], ...] one row for every block of story.json, in the same order, checked by hand against the loud parts:
    python3 tools/lips.py loud voice.mp3                                      prints the loud parts of the voice"""
import sys, json, subprocess, re, numpy as np
SR = 48000; STEP = 1 / 12
SIGN = {'া': 'a', 'ি': 'i', 'ী': 'i', 'ু': 'u', 'ূ': 'u', 'ৃ': 'i', 'ে': 'e', 'ৈ': 'e', 'ো': 'o', 'ৌ': 'o'}
VOWEL = {'অ': 'x', 'আ': 'a', 'ই': 'i', 'ঈ': 'i', 'উ': 'u', 'ঊ': 'u', 'ঋ': 'i', 'এ': 'e', 'ঐ': 'e', 'ও': 'o', 'ঔ': 'o'}
LIPS = set('পফবভম'); CONS = set(chr(c) for c in range(0x995, 0x9BA)) | set('ড়ঢ়য়ৎ')
SHAPE = {'a': (.95, .95), 'x': (.58, .80), 'i': (.34, 1.18), 'e': (.50, 1.08), 'o': (.70, .58), 'u': (.42, .50)}      # open, width


def syl(text):
    out = []
    for w in re.sub('<.*?>', '', text).replace('\u09bc', '').split():
        lips = False
        for i, ch in enumerate(w):
            n = w[i + 1] if i + 1 < len(w) else ''
            if ch in VOWEL: out.append((VOWEL[ch], False)); lips = False
            elif ch in CONS:
                lips = lips or ch in LIPS
                if n == '\u09cd': continue
                if n in SIGN: out.append((SIGN[n], lips))
                elif any(c in CONS for c in w[i + 1:]) or not out: out.append(('x', lips))
                lips = False
    return out or [('a', False)]


def env(f):
    y = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], stdout=subprocess.PIPE, check=True).stdout, np.float32).astype(float)
    return np.sqrt(np.convolve(y ** 2, np.ones(960) / 960, 'same')[::480])                                            # 100 a second


def loud(f, gap=.18):
    e = env(f); d = 20 * np.log10(e + 1e-6); q = d > np.percentile(d, 95) - 28; r = []; s = None
    for i, x in enumerate(list(q) + [False]):
        if x and s is None: s = i
        if not x and s is not None:
            if r and s / 100 - r[-1][1] < gap: r[-1][1] = i / 100
            elif i - s > 6: r.append([s / 100, i / 100])
            s = None
    return r


def make(d, story, voice, win):
    e = env(voice); B = json.load(open(story, encoding='utf8'))['blocks']; W = json.load(open(win)); assert len(B) == len(W), '%d blocks, %d windows' % (len(B), len(W)); L = []; bad = 0
    for b, (who, a, z) in zip(B, W):
        v = np.array([e[min(len(e) - 1, int((a + i * STEP + STEP / 2) * 100))] for i in range(int(np.ceil((z - a) / STEP)))]); v = v / max(np.percentile(v, 90), 1e-4); on = v > .14; c = np.cumsum(on); S = syl(b['text']); m = []
        for i, x in enumerate(v):
            if not on[i]: m.append([0, .85]); continue
            u = (c[i] - .5) / c[-1] * len(S); j = min(len(S) - 1, int(u)); k, lips = S[j]; o, w = SHAPE[k]; m.append([0, .85] if lips and u - j < .3 else [round(o * min(1, .45 + .6 * float(x)), 2), w])
        share = np.mean([q[0] > 0 for q, y in zip(m, on) if y]); bad += share < .6; L.append(dict(who=who, a=a, z=z, m=m)); print('%-3s %6.2f-%6.2f  mouth moves in %3d%% of the loud part%s' % (who, a, z, share * 100, '' if share >= .6 else '   <- LOOK'))
    open(d + '/lips.js', 'w').write('export const STEP=%r;\nexport const LINES=%s;\n' % (STEP, json.dumps(L, separators=(',', ':')))); print('LIPS RESULT:', 'OK' if not bad else 'LOOK')


if __name__ == '__main__': a = sys.argv[1:]; [print('%.2f - %.2f' % tuple(x)) for x in loud(a[1])] if a and a[0] == 'loud' else make(*a) if len(a) == 4 else print(__doc__)
