import json, re, difflib, subprocess, sys, unicodedata
vid, words_json, audio, outdir = sys.argv[1:5]
v = json.load(open(vid)); W = json.load(open(words_json)); W = W.get('words', W)
def norm(s): s = unicodedata.normalize('NFKD', s.lower()); s = ''.join(c for c in s if not unicodedata.combining(c)); return re.sub(r'[^a-z0-9]', '', s)
NUM = {'1':'um','2':'dois','3':'tres','4':'quatro','5':'cinco','6':'seis','7':'sete','8':'oito','9':'nove','10':'dez','30':'trinta','20':'vinte','100':'cem','0':'zero'}
wt = [(norm(NUM.get(norm(x.get('w', x.get('word'))), x.get('w', x.get('word')))), x['start'], x['end']) for x in W]
toks = []
for ci, c in enumerate(v['cenas']):
    for t in c['narracao'].split():
        toks.append((ci, t))
A = [norm(t) for _, t in toks]; B = [w[0] for w in wt]
sm = difflib.SequenceMatcher(None, A, B, autojunk=False)
times = [None] * len(A)
for a, b, n in sm.get_matching_blocks():
    for k in range(n): times[a + k] = (wt[b + k][1], wt[b + k][2])
# fill gaps by interpolation between known neighbours
for i in range(len(A)):
    if times[i] is None:
        j = i - 1
        while j >= 0 and times[j] is None: j -= 1
        k = i + 1
        while k < len(A) and times[k] is None: k += 1
        t0 = times[j][1] if j >= 0 else 0.0; t1 = times[k][0] if k < len(A) else t0 + 0.4 * (k - i)
        span = (t1 - t0) / (k - j); s = t0 + span * (i - j - 0.5 + 0.5); times[i] = (s, s + span * 0.9)
matched = sum(n for _, _, n in sm.get_matching_blocks())
print(f'matched {matched}/{len(A)} tokens')
scenes = []
for ci, c in enumerate(v['cenas']):
    idx = [i for i, (cc, _) in enumerate(toks) if cc == ci]
    scenes.append({'id': c['id'], 'w': [(toks[i][1], times[i][0], times[i][1]) for i in idx]})
dur = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', audio]))
out = []
for i, s in enumerate(scenes):
    st = s['w'][0][1]; en = s['w'][-1][2]
    a = 0.0 if i == 0 else (scenes[i - 1]['w'][-1][2] + st) / 2
    b = dur if i == len(scenes) - 1 else (en + scenes[i + 1]['w'][0][1]) / 2
    a = max(0.0, min(a, st - 0.02)); f = f"{outdir}/{s['id']}.mp3"
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{a:.3f}', '-to', f'{b:.3f}', '-i', audio, '-c:a', 'libmp3lame', '-b:a', '192k', f], check=True)
    pal = [{'texto': t, 'inicio': round(max(0, ws - a), 3), 'fim': round(max(0.01, we - a), 3)} for t, ws, we in s['w']]
    out.append({'id': s['id'], 'arquivo': f"{s['id']}.mp3", 'palavras': pal, 'duracaoArquivo': round(b - a, 3)})
json.dump(out, open(f'{outdir}/_alinhamento.json', 'w'), ensure_ascii=False)
print('scenes', len(out), 'first', out[0]['palavras'][:3], 'last', out[-1]['palavras'][-2:])
