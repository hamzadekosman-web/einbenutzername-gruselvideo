#!/usr/bin/env python3
"""Synthesize the horror SFX library from scratch (no downloads, royalty-free).
Usage: python3 sfx.py OUT_DIR        -> writes 48 kHz stereo WAVs, one per effect."""
import sys, os, numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt
SR = 48000
R = np.random.default_rng(7)
def t(d): return np.arange(int(SR * d)) / SR
def lp(x, f): return sosfilt(butter(4, f, 'low', fs=SR, output='sos'), x)
def hp(x, f): return sosfilt(butter(4, f, 'high', fs=SR, output='sos'), x)
def bp(x, a, b): return sosfilt(butter(3, [a, b], 'band', fs=SR, output='sos'), x)
def env(n, a, r, sustain=None):
    e = np.ones(n); A = max(1, int(a * SR)); Rr = max(1, int(r * SR)); e[:A] = np.linspace(0, 1, A); e[-Rr:] *= np.linspace(1, 0, Rr) ** 2; return e
def noise(d): return R.standard_normal(int(SR * d))
def reverb(x, size=1.6, mix=0.35):
    ir = noise(size) * np.exp(-np.linspace(0, 6, int(SR * size))); ir = lp(ir, 6000); ir /= np.abs(ir).sum() ** 0.5 * 12
    y = np.convolve(x, ir)[:len(x) + int(SR * size * 0.6)]; x2 = np.pad(x, (0, len(y) - len(x))); return x2 * (1 - mix) + y * mix * 4
def stereo(x, w=0.6):
    d = int(SR * 0.012); r = np.pad(x, (d, 0))[:len(x)]; return np.stack([x, x * (1 - w) + r * w], 1)
def norm(x, db=-3): x = x - np.mean(x); return x / (np.max(np.abs(x)) + 1e-9) * 10 ** (db / 20)
def tone(f, d, shape=np.sin): return shape(2 * np.pi * np.cumsum(np.full(int(SR * d), f) if np.isscalar(f) else f) / SR)

L = {}
def scatter(d, n, grain):
    out = np.zeros(int(SR * d))
    for _ in range(n):
        g = grain(); p = int(R.random() * (len(out) - len(g))); out[p:p + len(g)] += g * R.uniform(0.3, 1)
    return out
def drone(d=12):  # low ominous bed
    tt = t(d); x = sum(np.sin(2 * np.pi * f * tt + np.sin(tt * 0.3 * (i + 1)) * 2) for i, f in enumerate([41, 41.6, 61.7, 82.3]))
    x += lp(noise(d), 300) * 0.6; x *= 0.6 + 0.4 * np.sin(2 * np.pi * 0.08 * tt) ** 2; return x * env(len(x), 2, 2)
L['drone_low'] = drone
L['drone_tense'] = lambda: (lambda tt: (np.sin(2*np.pi*55*tt)+0.5*np.sin(2*np.pi*58.3*tt)+0.3*np.sin(2*np.pi*233*tt+np.sin(tt*5))+lp(noise(10),900)*0.4)*env(len(tt),2,2))(t(10))
L['heartbeat'] = lambda: np.concatenate([np.concatenate([lp(np.sin(2*np.pi*55*t(0.12))*np.exp(-t(0.12)*30),200), np.zeros(int(SR*0.14)), 0.7*lp(np.sin(2*np.pi*50*t(0.12))*np.exp(-t(0.12)*30),200), np.zeros(int(SR*0.5))]) for _ in range(6)])
L['heartbeat_fast'] = lambda: np.concatenate([np.concatenate([lp(np.sin(2*np.pi*58*t(0.1))*np.exp(-t(0.1)*35),200), np.zeros(int(SR*0.09)), 0.7*lp(np.sin(2*np.pi*52*t(0.1))*np.exp(-t(0.1)*35),200), np.zeros(int(SR*0.18))]) for _ in range(10)])
L['wind'] = lambda: (lambda n: bp(n, 300, 1400) * (0.5 + 0.5 * np.sin(2*np.pi*0.15*t(10)+1)**2) * env(len(n), 1.5, 2))(noise(10))
L['rain'] = lambda: hp(noise(10), 1500) * 0.4 * env(int(SR*10), 1, 1) + scatter(10, 300, lambda: hp(noise(0.01), 3000))
L['water_drip'] = lambda: np.concatenate([np.sin(2*np.pi*np.linspace(1400, 2600, int(SR*0.05))*t(0.05))*np.exp(-t(0.05)*60), np.zeros(int(SR*0.6))])
L['river'] = lambda: lp(noise(10), 700) * (0.7 + 0.3*np.sin(2*np.pi*0.3*t(10))) * env(int(SR*10), 1, 1)
def thud(f=60, d=0.5, g=1.0): tt = t(d); return g * (np.sin(2*np.pi*f*tt*(1 - tt*0.6)) * np.exp(-tt*9) + lp(noise(d), 400) * np.exp(-tt*25) * 0.6)
L['footstep_heavy'] = lambda: np.concatenate([np.pad(thud(55, 0.6), (0, int(SR*0.35))) for _ in range(4)])
L['footstep_snow'] = lambda: np.concatenate([np.pad(bp(noise(0.18), 800, 4000) * np.exp(-t(0.18)*14), (0, int(SR*0.4))) for _ in range(4)])
def knock(): tt = t(0.25); return (np.sin(2*np.pi*190*tt)*0.6 + bp(noise(0.25), 400, 2500)) * np.exp(-tt*30)
L['knock_three_slow'] = lambda: np.concatenate([np.pad(knock(), (0, int(SR*0.9))) for _ in range(3)])
L['glass_tap'] = lambda: np.concatenate([np.pad(sum(np.sin(2*np.pi*f*t(0.4))*np.exp(-t(0.4)*12) for f in [2100, 3400, 5300]), (0, int(SR*0.6))) for _ in range(3)])
def chains(d=3):
    out = np.zeros(int(SR*d))
    for _ in range(int(d*14)):
        p = int(R.random()*(len(out)-SR*0.2)); tt = t(0.15); s = sum(np.sin(2*np.pi*f*tt)*np.exp(-tt*(25+R.random()*20)) for f in R.uniform(1800, 7000, 4)) + hp(noise(0.15), 3000)*np.exp(-tt*60)
        out[p:p+len(s)] += s * R.uniform(0.3, 1)
    return out * env(len(out), 0.3, 0.6)
L['chains_drag'] = chains
def bells(d=4):
    out = np.zeros(int(SR*d))
    for i in range(int(d*2)):
        p = int(i*SR*0.5 + R.random()*SR*0.1); tt = t(1.5); s = sum(a*np.sin(2*np.pi*f*tt)*np.exp(-tt*k) for f, a, k in [(620,1,3),(1560,0.6,5),(2480,0.4,7),(3100,0.3,9)])
        out[p:p+len(s)] += s[:max(0, min(len(s), len(out)-p))] if p < len(out) else 0
    return out
L['bells_distant'] = lambda: lp(bells(), 2500)
L['whoosh'] = lambda: (lambda n: bp(n, 300, 3000) * np.sin(np.linspace(0, np.pi, len(n)))**3)(noise(0.9))
L['riser'] = lambda: (lambda tt: (hp(noise(4), 500) * (tt/4)**2 + np.sin(2*np.pi*np.cumsum(np.linspace(80, 900, len(tt)))/SR)*(tt/4)**3*0.5))(t(4))
L['reverse_swell'] = lambda: (lambda x: x[::-1])(reverb(np.sin(2*np.pi*220*t(0.4))*np.exp(-t(0.4)*6) + hp(noise(0.4), 2000)*np.exp(-t(0.4)*10)*0.3, 2.5, 0.8))
def stinger():  # the jump scare hit
    tt = t(2.5); boom = np.sin(2*np.pi*45*tt*(1 - tt*0.2))*np.exp(-tt*2.5)*1.2
    screech = sum(np.sin(2*np.pi*(f + 30*np.sin(2*np.pi*13*tt))*tt) for f in [1180, 1265, 1730, 2390]) * np.exp(-tt*2.2) * 0.35
    crash = hp(noise(2.5), 1500) * np.exp(-tt*4) * 0.6; return boom + screech + crash
L['stinger_jumpscare'] = lambda: np.tanh(stinger() * 1.6)
L['sub_boom'] = lambda: np.sin(2*np.pi*38*t(3)*(1 - t(3)*0.15))*np.exp(-t(3)*1.6)
def scream():
    tt = t(1.8); f0 = 520 + 380*np.sin(np.pi*tt/1.8) + 25*np.sin(2*np.pi*7*tt); ph = 2*np.pi*np.cumsum(f0)/SR
    x = sum(np.sin(k*ph)/k for k in range(1, 30)); x = bp(x, 700, 3800) + bp(noise(1.8), 2000, 6000)*0.25
    return np.tanh(x * 3) * env(len(x), 0.05, 0.6)
L['scream_monster'] = lambda: reverb(scream(), 1.8, 0.35)
def wail():  # distant crying woman
    tt = t(5); f0 = 430 + 90*np.sin(2*np.pi*0.35*tt) - 60*(tt % 1.6 > 1.1) + 9*np.sin(2*np.pi*6*tt); ph = 2*np.pi*np.cumsum(f0)/SR
    x = np.sin(ph) + 0.3*np.sin(2*ph) + 0.12*np.sin(3*ph); x *= (0.4 + 0.6*np.abs(np.sin(np.pi*tt/1.6)))
    return lp(reverb(x * env(len(x), 0.8, 1.2), 3, 0.7), 2200)
L['crying_distant'] = wail
L['whisper'] = lambda: reverb(np.concatenate([bp(noise(0.3), 2000, 7000)*np.sin(np.linspace(0, np.pi, int(SR*0.3)))*(0.5+0.5*np.sin(2*np.pi*14*t(0.3))) for _ in range(5)]), 1.2, 0.5)
L['breathing_monster'] = lambda: np.concatenate([np.pad(lp(noise(0.9), 900)*np.sin(np.linspace(0, np.pi, int(SR*0.9)))**2 + np.sin(2*np.pi*70*t(0.9))*0.2*np.sin(np.linspace(0, np.pi, int(SR*0.9))), (0, int(SR*0.5))) for _ in range(4)])
L['door_slam'] = lambda: thud(70, 1.2, 1.3) + bp(noise(1.2), 200, 2000)*np.exp(-t(1.2)*14)*0.6
def creak():
    tt = t(2.2); f0 = 90 + 40*np.sin(2*np.pi*0.4*tt); ph = 2*np.pi*np.cumsum(f0)/SR; pulses = (np.sin(ph) > 0.97).astype(float)
    return bp(np.convolve(pulses, np.exp(-t(0.01)*500), 'same') + 0.02*noise(2.2), 300, 3000) * env(len(tt), 0.2, 0.5)
L['door_creak'] = creak
L['window_open'] = lambda: creak()[:int(SR*1.2)] + bp(noise(1.2), 400, 3000) * np.linspace(0, 1, int(SR*1.2)) * 0.5
L['fire_crackle'] = lambda: lp(noise(8), 1200)*0.1 + scatter(8, 160, lambda: hp(noise(0.006), 2000))
L['clock_tick'] = lambda: np.concatenate([np.pad(bp(noise(0.02), 2000, 6000)*np.exp(-t(0.02)*200), (0, int(SR*0.98))) for _ in range(8)])
L['flesh_slash'] = lambda: bp(noise(0.35), 1500, 7000)*np.exp(-t(0.35)*12) + thud(90, 0.35, 0.6)
L['blood_drip'] = lambda: np.concatenate([np.pad(np.sin(2*np.pi*np.linspace(700, 300, int(SR*0.06))*t(0.06))*np.exp(-t(0.06)*50), (0, int(SR*0.7))) for _ in range(4)])
L['music_box_eerie'] = lambda: np.concatenate([np.pad(sum(a*np.sin(2*np.pi*f*k*t(0.9))*np.exp(-t(0.9)*4) for k, a in [(1,1),(2.01,0.4),(3.2,0.2)]), (0, int(SR*0.05))) for f in [659, 622, 587, 523, 494, 466, 440, 392]]) * 0.6
L['glitch_hit'] = lambda: np.tanh(np.concatenate([np.sign(np.sin(2*np.pi*R.uniform(80, 900)*t(0.04))) * R.uniform(0.3, 1) for _ in range(10)]) * 2)
L['silence_drop'] = lambda: np.zeros(int(SR*0.5))  # placeholder: use as a marker to cut all beds to silence before a scare

if __name__ == "__main__":
    out = sys.argv[1] if len(sys.argv) > 1 else "sfx"; os.makedirs(out, exist_ok=True)
    for name, fn in L.items():
        x = fn(); x = norm(x, -1 if name in ('stinger_jumpscare', 'sub_boom', 'door_slam') else -4)
        wavfile.write(os.path.join(out, name + ".wav"), SR, (stereo(x) * 32767).astype(np.int16))
        print(f"{name:22s} {len(x)/SR:5.1f}s")
