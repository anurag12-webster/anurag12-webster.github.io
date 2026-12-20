"""Runs one 24 kHz clip through real codecs, scores the results and draws the spectrogram strips.

    uv venv && uv pip install torch transformers snac soundfile librosa pesq pystoi pillow
    python measure.py clip.flac out/

Scores printed here are the ones typed into ../neural-audio-codecs.mjs and the post.
Clip used: LibriTTS test-clean 260_123440_000010_000002 (CC BY 4.0).
"""
import json, sys
from pathlib import Path
import librosa, numpy as np, soundfile as sf, torch
from PIL import Image
from pesq import pesq
from pystoi import stoi
from transformers import EncodecModel, MimiModel

if not hasattr(torch.jit, 'script'):  # removed in new PyTorch, still used by snac
    torch.jit.script = lambda f: f
from snac import SNAC

torch.backends.mkldnn.enabled = False  # LSTMs crash with it on some Macs
clip, out = sys.argv[1], Path(sys.argv[2])
out.mkdir(parents=True, exist_ok=True)
x, sr = sf.read(clip, dtype='float32')
assert sr == 24000
x = x[:len(x) // 1920 * 1920]  # whole 80 ms frames
t = torch.tensor(x)[None, None]
RAMP = [(0xfa, 0xf9, 0xf5), (0xcd, 0xe2, 0xfb), (0x6a, 0x9b, 0xcc), (0x18, 0x4f, 0x95), (0x14, 0x14, 0x13)]


def mel(a):
    return librosa.power_to_db(librosa.feature.melspectrogram(y=a, sr=sr, n_fft=1024, hop_length=256, n_mels=80), ref=1.0, amin=1e-5)


def keep(name, y):
    y = y.detach().squeeze().numpy()[:len(x)]
    y = np.pad(y, (0, len(x) - len(y)))
    sf.write(out / f'{name}.wav', y, sr)
    a, b = (librosa.resample(v, orig_sr=sr, target_sr=16000) for v in (x, y))
    scores[name] = dict(pesq=round(float(pesq(16000, a, b, 'wb')), 2), stoi=round(float(stoi(a, b, 16000)), 2), mel_db=round(float(np.abs(mel(x) - mel(y)).mean()), 2))
    v = np.clip((mel(y)[::-1] + 45) / 65, 0, 1) * (len(RAMP) - 1)  # the same -45 to 20 dB scale for every strip
    Image.fromarray(np.stack([np.interp(v, range(len(RAMP)), [c[i] for c in RAMP]) for i in range(3)], -1).astype('uint8')).save(out / f'{name}.png', optimize=True)


scores = {}
keep('original', t)
with torch.no_grad():
    m = EncodecModel.from_pretrained('facebook/encodec_24khz').eval()
    for kbps in (1.5, 3, 6, 12, 24):
        e = m.encode(t, bandwidth=kbps)
        keep(f'encodec-{kbps}', m.decode(e.audio_codes, e.audio_scales)[0])
    m = MimiModel.from_pretrained('kyutai/mimi').eval()
    codes = m.encode(t, num_quantizers=32).audio_codes
    for q in (1, 2, 4, 8, 16, 32):
        keep(f'mimi-{q}', m.decode(codes[:, :q])[0])
    m = SNAC.from_pretrained('hubertsiuzdak/snac_24khz').eval()
    keep('snac', m.decode(m.encode(t)))
print(json.dumps(scores, indent=1))
