#!/usr/bin/env python3
"""Mix the voice-over with the approved SFX timeline.
Usage: python3 mix.py timeline.json SFX_DIR OUT.wav
timeline.json = {"vo": "path/vo.mp3", "events": [{"sfx": "stinger_jumpscare", "at": 12.3, "gain": -4, "dur": null, "fadeOut": 0.4, "bed": false, "beat": "..."}]}
- Voice stays on top: beds (bed:true, looped to dur) are ducked ~9 dB under the voice, one-shots ~3 dB.
- gain is dB relative to the voice. Defaults: beds -16 dB, one-shots -8 dB, stinger -2 dB."""
import sys, json, subprocess, numpy as np
from scipy.io import wavfile
SR = 48000
tl, sdir, out = sys.argv[1:4]; T = json.load(open(tl))
def load(p):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).copy()
vo = load(T["vo"]); end = max([len(vo) / SR + 1.5] + [e["at"] + (e.get("dur") or 3) for e in T["events"]])
N = int(end * SR); vo = np.pad(vo, ((0, N - len(vo)), (0, 0)))
# voice envelope for ducking
a = np.abs(vo).mean(1); win = int(SR * 0.15); envv = np.convolve(a, np.ones(win) / win, "same"); envv = np.clip(envv / (envv.max() + 1e-9) * 4, 0, 1)
beds, shots = np.zeros((N, 2)), np.zeros((N, 2))
for e in T["events"]:
    x = load(f"{sdir}/{e['sfx']}.wav"); bed = e.get("bed", False)
    d = e.get("dur")
    if d: n = int(d * SR); x = np.tile(x, (n // len(x) + 1, 1))[:n]
    fo = int(e.get("fadeOut", 0.5 if bed else 0.05) * SR); fi = int(e.get("fadeIn", 0.8 if bed else 0) * SR)
    if fo: x[-fo:] *= np.linspace(1, 0, fo)[:, None]
    if fi: x[:fi] *= np.linspace(0, 1, fi)[:, None]
    g = 10 ** (e.get("gain", -16 if bed else (-2 if "stinger" in e["sfx"] else -8)) / 20)
    p = int(e["at"] * SR); x = x[:max(0, N - p)]; (beds if bed else shots)[p:p + len(x)] += x * g
duckB = 1 - 0.65 * envv; duckS = 1 - 0.3 * envv
mix = vo + beds * duckB[:, None] + shots * duckS[:, None]
mix = np.tanh(mix * 1.1) / np.tanh(1.1); mix /= max(1, np.abs(mix).max() / 0.97)
wavfile.write(out, SR, (mix * 32767).astype(np.int16)); print("mixed ->", out, f"{N / SR:.1f}s")
