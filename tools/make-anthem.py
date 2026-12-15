# Original instrumental "Rise of the Elite (Deep Mix)": dark, heavy, bass-boosted. Pure numpy synthesis, no samples.
# Usage: python3 tools/make-anthem.py  -> site/audio/anthem.mp3   (needs numpy, scipy, ffmpeg)
import numpy as np, subprocess, os
from scipy.signal import butter, lfilter, fftconvolve
SR = 44100; BPM = 140; BEAT = 60 / BPM; BAR = BEAT * 4; NB = 40
N = int((NB * BAR + 6) * SR); rng = np.random.default_rng(11)
hz = lambda m: 440.0 * 2 ** ((m - 69) / 12)
def f(x, fc, kind='low', o=2): b, a = butter(o, fc / (SR / 2), kind); return lfilter(b, a, x)
def bpf(x, lo, hi): b, a = butter(2, [lo / (SR / 2), hi / (SR / 2)], 'band'); return lfilter(b, a, x)
dry = np.zeros((2, N)); wet = np.zeros((2, N)); sub = np.zeros(N)
def put(bus, s, t, pan=0.0):
    i = int(t * SR); L = min(len(s), N - i)
    if L > 0: bus[0, i:i + L] += s[:L] * np.cos((pan + 1) * np.pi / 4); bus[1, i:i + L] += s[:L] * np.sin((pan + 1) * np.pi / 4)
def put_sub(s, t):
    i = int(t * SR); L = min(len(s), N - i)
    if L > 0: sub[i:i + L] += s[:L]
def e808(m, dur, vel=1.0):  # long 808 with a short pitch drop + soft clip
    n = int((dur + .25) * SR); t = np.arange(n) / SR
    fr = hz(m) * (1 + 1.6 * np.exp(-t / .035)); ph = 2 * np.pi * np.cumsum(fr) / SR
    env = np.minimum(1, t / .004) * np.exp(-t / (dur * .9)) * np.where(t < dur, 1, np.exp(-(t - dur) / .06))
    return np.tanh(2.4 * np.sin(ph) * env) * vel
def kick(v=1.0):
    n = int(.55 * SR); t = np.arange(n) / SR; fr = 42 + 130 * np.exp(-t / .03)
    return (np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t / .22) + f(rng.standard_normal(n), 2500, 'high') * np.exp(-t / .003) * .2) * v
def taiko(v=1.0):
    n = int(2.2 * SR); t = np.arange(n) / SR; fr = 48 + 55 * np.exp(-t / .06)
    return (np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t / .6) + f(rng.standard_normal(n), 700) * np.exp(-t / .07) * .6) * v * 1.2
def snare(v=1.0):
    n = int(.5 * SR); t = np.arange(n) / SR
    return (bpf(rng.standard_normal(n), 1200, 9000) * np.exp(-t / .13) + np.sin(2 * np.pi * 180 * t) * np.exp(-t / .07) * .6) * v * .9
def hat(v=1.0, o=False):
    n = int(.25 * SR); t = np.arange(n) / SR; return f(rng.standard_normal(n), 8000, 'high') * np.exp(-t / (.1 if o else .022)) * v * .25
def crash(v=1.0, d=4.0):
    n = int(d * SR); t = np.arange(n) / SR; return f(rng.standard_normal(n), 4000, 'high') * np.exp(-t / 1.1) * v * .5
def riser(d, v=1.0):
    n = int(d * SR); t = np.arange(n) / SR; return bpf(rng.standard_normal(n), 600, 10000) * (t / d) ** 2.4 * v * .6
def horn(m, dur, v=1.0):  # dark, saturated brass-like lead
    n = int((dur + .5) * SR); t = np.arange(n) / SR
    env = np.minimum(1, t / .09) * np.where(t < dur, 1, np.exp(-(t - dur) / .25)) * (0.85 + .15 * np.sin(2 * np.pi * 4.6 * t))
    fr = hz(m) * (1 + .003 * np.sin(2 * np.pi * 5 * t)); ph = 2 * np.pi * np.cumsum(fr) / SR
    s = sum(np.sin(h * ph) / h ** 1.1 for h in range(1, 12)) + .5 * sum(np.sin(h * ph * 1.006) / h ** 1.1 for h in range(1, 8))
    return np.tanh(1.8 * s * env * .5) * v * .5
def pad(m, dur, v=1.0):
    n = int((dur + 1.5) * SR); t = np.arange(n) / SR; env = np.minimum(1, t / 1.4) * np.where(t < dur, 1, np.exp(-(t - dur) / .7)); s = 0
    for d in (-.14, 0, .12):
        ph = 2 * np.pi * hz(m) * 2 ** (d / 12) * t + rng.random() * 6; s = s + np.sin(ph) + .5 * np.sin(2 * ph) + .25 * np.sin(3 * ph)
    return f(s, 2200) * env * v * .12
ROOT = [26, 22, 29, 24]      # D1 Bb0 F1 C1
CH = [(50, 53, 57), (46, 50, 53), (53, 57, 60), (48, 52, 55)]
MEL = [[(0, 3, 62), (3, 1, 65)], [(0, 2, 62), (2, 2, 60)], [(0, 3, 65), (3, 1, 67)], [(0, 4, 69)],
       [(0, 3, 70), (3, 1, 69)], [(0, 2, 65), (2, 2, 62)], [(0, 2, 67), (2, 2, 64)], [(0, 4, 62)]]
kicks = []
def bar_t(b): return b * BAR
def drums(b, lvl):
    t0 = bar_t(b)
    for k in (0, 2.5): kicks.append(t0 + k * BEAT); put(dry, kick(1.0 if k == 0 else .85), t0 + k * BEAT)
    put(dry, snare(1.0), t0 + 2 * BEAT); put(wet, snare(.5), t0 + 2 * BEAT)
    st = BEAT / (4 if lvl > 1 else 2)
    for k in range(int(4 * BEAT / st)): put(dry, hat(.5 + (.25 if k % 4 == 0 else 0), k % 8 == 7), t0 + k * st, .3)
    if b % 4 == 0: put(wet, taiko(1.0), t0); put(wet, crash(.7), t0)
def bass(b):
    c = b % 4; t0 = bar_t(b); put_sub(e808(ROOT[c], BAR * .62, 1.0), t0); put_sub(e808(ROOT[c], BAR * .3, .8), t0 + 2.5 * BEAT)
# 0-3 intro: drone, heartbeat, riser
for b in range(0, 4):
    put(wet, pad(38, BAR, 1.2), bar_t(b), -.3); put(wet, pad(45, BAR, .8), bar_t(b), .3); put(wet, taiko(.6 + .1 * b), bar_t(b))
    if b >= 2: put(wet, taiko(.5), bar_t(b) + 2 * BEAT)
put(wet, riser(4 * BAR, .9), 0)
# 4-11 build: 808 + sparse drums + low horn
for b in range(4, 12):
    bass(b); drums(b, 0 if b < 8 else 1)
    for n in CH[b % 4]: put(wet, pad(n, BAR, .9), bar_t(b))
    if b >= 8:
        for (bt, ln, m) in MEL[(b - 8) % 8]: put(wet, horn(m, ln * BEAT * .98, .8), bar_t(b) + bt * BEAT, -.1)
put(wet, riser(4 * BAR, 1.0), bar_t(8))
for k in range(16): put(dry, snare(.3 + .7 * k / 15), bar_t(11) + 2 * BEAT + k * BEAT / 8)
# 12-27 main drop: heavy beat, 808, horn theme x2 an octave stack
for b in range(12, 28):
    bass(b); drums(b, 2 if b >= 20 else 1)
    for n in CH[b % 4]: put(wet, pad(n + 12, BAR, .8), bar_t(b))
    for (bt, ln, m) in MEL[(b - 12) % 8]:
        put(wet, horn(m + 12, ln * BEAT * .98, .9), bar_t(b) + bt * BEAT, .1); put(wet, horn(m, ln * BEAT * .98, .9), bar_t(b) + bt * BEAT, -.2)
        if b >= 20: put(wet, horn(m - 12, ln * BEAT * .98, .8), bar_t(b) + bt * BEAT, 0)
put(wet, crash(1.1), bar_t(12)); put(wet, crash(1.2), bar_t(20))
# 28-31 breakdown
for b in range(28, 32):
    for n in CH[b % 4]: put(wet, pad(n, BAR, 1.0), bar_t(b)); put_sub(e808(ROOT[b % 4], BAR * .95, .7), bar_t(b))
    put(wet, taiko(.6 + .12 * (b - 28)), bar_t(b))
put(wet, riser(4 * BAR, 1.1), bar_t(28))
for k in range(32): put(dry, snare(.25 + .75 * k / 31), bar_t(30) + 2 * BEAT + k * BEAT / 8)
# 32-39 final: everything, then D major rise and hit
for b in range(32, 40):
    bass(b); drums(b, 2)
    for n in CH[b % 4]: put(wet, pad(n + 12, BAR, .9), bar_t(b))
    for (bt, ln, m) in MEL[(b - 32) % 8]:
        put(wet, horn(m + 12, ln * BEAT * .98, 1.0), bar_t(b) + bt * BEAT, .1); put(wet, horn(m, ln * BEAT * .98, 1.0), bar_t(b) + bt * BEAT, -.2); put(wet, horn(m - 12, ln * BEAT * .98, .9), bar_t(b) + bt * BEAT, 0)
put(wet, crash(1.3, 5), bar_t(32)); put(wet, crash(1.4, 6), bar_t(39) + 2 * BEAT)
put(wet, taiko(1.4), bar_t(39) + 2 * BEAT); put(dry, kick(1.4), bar_t(39) + 2 * BEAT); put_sub(e808(26, 3.6, 1.2), bar_t(39) + 2 * BEAT)
for n in (50, 54, 57, 62): put(wet, pad(n, 4.5, 1.2), bar_t(39) + 2 * BEAT)
# mix
def verb(x):
    L = int(2.4 * SR); t = np.arange(L) / SR; out = np.zeros_like(x)
    for ch in range(2):
        ir = f(rng.standard_normal(L) * np.exp(-t / .7), 5000); ir /= np.sqrt(np.sum(ir ** 2)); out[ch] = fftconvolve(x[ch], ir)[:x.shape[1]]
    return out
sc = np.ones(N)
for kt in kicks:
    i = int(kt * SR); L = min(int(.3 * SR), N - i)
    if L > 0: sc[i:i + L] -= .32 * np.exp(-np.arange(L) / (.1 * SR))
sc = np.clip(sc, .45, 1); wb = wet * sc
mix = dry * 1.25 + wb * 1.5 + verb(wb) * .8
sb = np.tanh(sub * 1.3) * sc * .95          # bass-boosted sub (808s), pumped by the kick
mix[0] += sb; mix[1] += sb
low = f(mix[0], 150) , f(mix[1], 150)         # extra low-end weight on the whole mix
mix[0] += .35 * low[0]; mix[1] += .35 * low[1]
mix[0] = f(mix[0], 14500); mix[1] = f(mix[1], 14500); mix = np.tanh(mix * .9) / np.tanh(.9)
end = int((NB * BAR + 5) * SR); mix = mix[:, :end]; fd = int(1.5 * SR); mix[:, -fd:] *= np.linspace(1, 0, fd)
mix /= np.max(np.abs(mix)) / .94
dst = os.path.join(os.path.dirname(__file__), '..', 'site', 'audio', 'anthem.mp3')
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 's16le', '-ar', str(SR), '-ac', '2', '-i', '-', '-af', 'loudnorm=I=-12:TP=-2.0:LRA=7', '-codec:a', 'libmp3lame', '-b:a', '192k', '-metadata', 'title=Rise of the Elite (Deep Mix)', '-metadata', 'artist=Indian Elite', dst], input=(mix.T * 32767).astype('<i2').tobytes(), check=True)
print('wrote', dst, round(end / SR, 1), 's')
