"""fault.py: the book of faults, so that no fault is made twice. A film is NOT finished before BOOK RESULT: OK.
    python3 tools/fault.py add  EPISODE_DIR "কী ভুল" "কেন" "পরেরবার কী"        at once when you repair something your eyes found
    python3 tools/fault.py fine EPISODE_DIR KIND "কেন ভুল নয়"                    a false alarm of check.py (KIND = SLIDES ...)
    python3 tools/fault.py why  EPISODE_DIR KIND "কেন" "পরেরবার কী"             cause and cure for what check.py found
    python3 tools/fault.py finish EPISODE_DIR DEV_VAULT/golpo/bhul/README.md "০২ সামনে রাস্তা নাই"     writes everything into the book"""
import sys, os, json, datetime
W = {'SHORT': 'হাত জিনিস পর্যন্ত পৌঁছায়নি', 'WRIST': 'কবজি বেশি মোচড়ানো', 'SLIDES': 'পা না ফেলে পিছলে গেছে', 'JUMPS': 'এক শটের ভেতরে হঠাৎ অন্য জায়গায়', 'GONE': 'মানুষ হঠাৎ উধাও', 'COMES': 'মানুষ হঠাৎ হাজির', 'CAMERA': 'শটের ভেতরে ক্যামেরা লাফ দিয়েছে'}
def main(a):
    p = a[1].rstrip('/') + '/faults.json'; L = json.load(open(p, encoding='utf8')) if os.path.exists(p) else []; save = lambda: json.dump(L, open(p, 'w', encoding='utf8'), ensure_ascii=False, indent=1)
    if a[0] == 'add': L.append(dict(kind='চোখ', who='', shot=-1, text=a[2], why=a[3], next=a[4], by='eye', booked=False)); save(); print('OK, in the list')
    elif a[0] in ('fine', 'why'):
        n = [f for f in L if f['kind'] == a[2] and not f['booked']]
        for f in n: f.update(dict(fine=a[3]) if a[0] == 'fine' else dict(why=a[3], next=a[4]))
        save(); print('OK, %d' % len(n))
    elif a[0] == 'finish':
        new = [f for f in L if not f['booked'] and not f.get('fine')]; open_ = sorted({f['kind'] for f in new if not f.get('why')})
        if open_: print('without cause and cure:', ', '.join(open_)); print('BOOK RESULT: NOT FINISHED'); return 1
        s = open(a[2], encoding='utf8').read().rstrip(); rows = []; again = []
        for f in new:
            t = f['text'] if f['by'] == 'eye' else W[f['kind']]; r = '  - %s → %s → %s' % (t, f['why'], f['next'])
            if r in rows: continue
            rows.append(r)
            if f['by'] != 'eye' and t in s: again.append(t)
        if rows: s += '\n- %s, %s\n' % (datetime.date.today().isoformat(), a[3]) + '\n'.join(rows)
        open(a[2], 'w', encoding='utf8').write(s + '\n')
        for f in new: f['booked'] = True
        save(); print('%d lines written' % len(rows)); [print('AGAIN (the book did not prevent it, put it into a tool):', t) for t in sorted(set(again))]; print('BOOK RESULT: OK')
    return 0
if __name__ == '__main__': sys.exit(main(sys.argv[1:])) if len(sys.argv) > 2 else print(__doc__)
