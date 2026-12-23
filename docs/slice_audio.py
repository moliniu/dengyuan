"""从内置 Sound 生成的两份 WAV 剪取短音效。原始音轨保持不变。"""
from pathlib import Path
import wave, base64, json, io
import numpy as np

root = Path(__file__).resolve().parents[1]
clips = {
    "sfx": {
        "swing": (.18, .60), "break": (1.45, 2.47), "hurt": (2.96, 3.43), "hit": (4.49, 4.80),
        "dash": (5.99, 6.28), "coin": (7.48, 7.94), "pick": (8.99, 10.22), "roar": (10.51, 11.69),
    },
    "magic": {"clang": (.08, .96), "magic": (2.99, 3.92), "boom": (5.98, 7.51), "rise": (8.98, 10.60)}
}
result = {}
for name, ranges in clips.items():
    with wave.open(str(root / 'assets' / (name + '.wav')), 'rb') as w:
        sr = w.getframerate()
        data = np.frombuffer(w.readframes(w.getnframes()), dtype='<i2').reshape((-1, w.getnchannels())).mean(axis=1)
        for key, (a,b) in ranges.items():
            clip = data[round(a*sr):round(b*sr)].reshape((-1,2)).mean(axis=1)
            clip *= 23500 / max(1, np.abs(clip).max())
            clip[:65] *= np.linspace(0,1,65)
            clip[-520:] *= np.linspace(1,0,520)
            buf = io.BytesIO()
            with wave.open(buf,'wb') as output:
                output.setparams((1,2,sr//2,0,'NONE',''))
                output.writeframes(clip.astype('<i2').tobytes())
            result[key] = base64.b64encode(buf.getvalue()).decode()
(root / 'assets' / 'clips.js').write_text('LD.clips = '+json.dumps(result)+';\n',encoding='utf-8')
