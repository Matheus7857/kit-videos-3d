# Transcreve um MP3 com tempo por palavra (faster-whisper, pt-BR). Uso: python3 transcrever.py <audio.mp3> <saida.json>
import json, os, subprocess, sys, tempfile, wave
import numpy as np
from faster_whisper import WhisperModel
audio, saida = sys.argv[1:3]
wav = tempfile.mktemp(suffix='.wav')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', audio, '-ar', '16000', '-ac', '1', wav], check=True)
w = wave.open(wav); a = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
m = WhisperModel(os.environ.get('WHISPER_DIR', os.path.expanduser('~/.whisper-small')), device='cpu', compute_type='int8')
segs, _ = m.transcribe(a, language='pt', word_timestamps=True, beam_size=5)
words, txt = [], []
for s in segs:
    txt.append(s.text)
    for x in s.words: words.append({'w': x.word.strip(), 'start': round(x.start, 3), 'end': round(x.end, 3)})
json.dump({'words': words}, open(saida, 'w'), ensure_ascii=False)
print(f'{len(a) / 16000:.1f}s'); print(' '.join(txt))
