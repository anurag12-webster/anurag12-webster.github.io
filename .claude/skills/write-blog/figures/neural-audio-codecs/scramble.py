"""Replaces one Mimi codebook at a time with random tokens and scores what comes out.

    python scramble.py clip1.wav clip2.wav ...      (24 kHz mono; same environment as measure.py)

In the post: LibriTTS test-clean, 6 clips from speakers 260, 3729 and 8455, 3 random draws each.
"""
import sys
import librosa, numpy as np, soundfile as sf, torch
from pesq import pesq
from pystoi import stoi
from transformers import MimiModel

torch.backends.mkldnn.enabled = False
model = MimiModel.from_pretrained('kyutai/mimi').eval()
dice = torch.Generator().manual_seed(1)
to16 = lambda v: librosa.resample(v, orig_sr=24000, target_sr=16000)
results = []
with torch.no_grad():
    for name in sys.argv[1:]:
        x, rate = sf.read(name, dtype='float32')
        assert rate == 24000
        x = x[:len(x) // 1920 * 1920]
        codes = model.encode(torch.tensor(x)[None, None], num_quantizers=8).audio_codes

        def score(c):
            a, b = to16(x), to16(model.decode(c).audio_values[0, 0].numpy()[:len(x)])
            return pesq(16000, a, b, 'wb'), stoi(a, b, 16000)

        rows = [score(codes)]
        for i in range(8):
            draws = []
            for _ in range(3):
                broken = codes.clone()
                broken[0, i] = torch.randint(0, 2048, broken[0, i].shape, generator=dice)
                draws.append(score(broken))
            rows.append(np.mean(draws, 0))
        results.append(rows)
print('intact, then codebooks 1 to 8 scrambled')
for label, column in (('PESQ', 0), ('STOI', 1)):
    print(label, np.round(np.mean(results, 0)[:, column], 2))
