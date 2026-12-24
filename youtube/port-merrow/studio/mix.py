"""Zaman çizelgesi, müzik, efekt, altyazı. Kullanım: mix.py calisma_dizini"""
import sys, json, numpy as np, soundfile as sf
from scipy.signal import fftconvolve, butter, sosfilt, resample
W = sys.argv[1]; SR = 48000; FPS = 24
rng = np.random.default_rng(7)
J = json.load(open(W + "/seg/script.json")); pause = {s["scene"]: s["pause"] for s in J["scenes"]}
LEAD = {1: 3.4, 2: 1.2, 3: 1.6, 8: 1.0, 10: 1.0, 13: 1.4, 14: 1.0}
PITCH = J.get("pitch") or {"MARSH": .93, "ELSIE": .985, "FINCH": 1.03}   # <1: daha kalın
GAP = J.get("gap") or [.30, .55]   # cümle arası, konuşmacı arası (sn)
t = 0; scenes = []; clips = []
for sc in sorted(pause):
    st = t; t += LEAD.get(sc, .8); prev = None
    for g in [g for g in J["segs"] if g["scene"] == sc]:
        a, r = sf.read(f"{W}/seg/{g['id']}.wav")
        a = resample(a, int(len(a) * SR / r / PITCH.get(g["who"], 1)))
        idx = np.where(np.abs(a) > .008)[0]; a = a[max(0, idx[0] - 1000):idx[-1] + 2400].copy()
        a[-1900:] *= np.linspace(1, 0, 1900)
        a *= .085 / np.sqrt((a[np.abs(a) > .02] ** 2).mean())
        if prev is not None: t += GAP[0] if prev == g["line"] else GAP[1]
        g["start"] = t; t += len(a) / SR; g["end"] = t; prev = g["line"]; clips.append((g["start"], a))
    t += pause[sc]; scenes.append(dict(scene=sc, start=st, end=t))
N = int(t * SR) + SR; voice = np.zeros(N)
for s, a in clips: i = int(s * SR); voice[i:i + len(a)] += a
nf = int(np.ceil(t * FPS)); h = SR // FPS
mouth = [round(float(min(1, np.sqrt((voice[i*h:(i+1)*h] ** 2).mean()) * 7)), 3) for i in range(nf)]
json.dump(dict(duration=t, fps=FPS, frames=nf, scenes=scenes, segs=J["segs"], mouth=mouth), open(W + "/timeline.json", "w"))
def seg(i): return next(g for g in J["segs"] if g["id"] == i)
def T(sc): return scenes[sc - 1]["start"], scenes[sc - 1]["end"]
def filt(x, lo=None, hi=None):
    if lo: x = sosfilt(butter(2, lo, "high", fs=SR, output="sos"), x)
    if hi: x = sosfilt(butter(2, hi, "low", fs=SR, output="sos"), x)
    return x
fx = np.zeros((N, 2)); mus = np.zeros((N, 2))
def put(buf, at, x, g=1., pan=0.):
    i = int(at * SR); x = x[:max(0, N - i)]
    buf[i:i+len(x), 0] += x * g * (1 - max(0, pan)); buf[i:i+len(x), 1] += x * g * (1 + min(0, pan))
def bed(a, b, x, g, fade=1.0):
    n = int((b - a) * SR); x = np.resize(x, n).copy(); f = min(int(fade * SR), n // 2)
    x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f); put(fx, a, x / (np.abs(x).std() + 1e-9) * g)
noise = lambda s: rng.standard_normal(int(s * SR)); tt = lambda s: np.arange(int(s * SR)) / SR
rain = filt(noise(12), 900, 7000); wind = filt(noise(20), 80, 500) * (1 + .7 * np.sin(tt(20) * 2 * np.pi / 10))
sea = filt(noise(16), 100, 900) * (.5 + .5 * np.sin(tt(16) * 2 * np.pi / 8)) ** 2
murmur = filt(noise(15), 180, 650) * (1 + .6 * np.sin(tt(15) * 2 * np.pi * 2.6) * np.sin(tt(15) * 2 * np.pi * .8))
def tick(hi=True): x = tt(.05); return (np.sin(2*np.pi*(2300 if hi else 1700)*x) + .6*rng.standard_normal(len(x))) * np.exp(-x * 160)
def ticks(a, b, g, step=.5):
    k = 0
    while a + k * step < b: put(fx, a + k * step, tick(k % 2 == 0), g); k += 1
def horn(d=4.): x = tt(d); return sum(np.sin(2*np.pi*f*x)/n for n, f in ((1, 82), (2, 123.5), (3, 165))) * np.minimum(1, x/.6) * np.minimum(1, (d-x)/1.6)
def thud(): x = tt(.7); return np.sin(2*np.pi*(55*x + 25*(1-np.exp(-x*18))/6)) * np.exp(-x*8) + .3*filt(rng.standard_normal(len(x)), None, 300)*np.exp(-x*12)
def glass():
    x = tt(1.6); y = filt(rng.standard_normal(len(x)), 3000) * np.exp(-x*18) * .7
    for _ in range(28):
        s = int(rng.uniform(0, .6)*SR); z = x[:len(x)-s]; y[s:] += np.sin(2*np.pi*rng.uniform(2200, 7800)*z) * np.exp(-z*rng.uniform(14, 40)) * rng.uniform(.05, .3)
    return y
def bell(f=660): x = tt(3); return sum(np.sin(2*np.pi*f*m*x)*np.exp(-x*d)/k for k, (m, d) in enumerate(((1, 1.4), (2.01, 2.2), (2.98, 3.4), (4.1, 5)), 1))
def sting():
    x = tt(4.5); return sum(np.sin(2*np.pi*f*x + .3*np.sin(2*np.pi*5*x)) for f in (55, 110, 130.8, 155.6, 207.6)) * np.exp(-x*.9) * np.minimum(1, x/.04)
a, b = T(1); ticks(a + .1, a + 2.0, .22); put(fx, a + 2.45, thud(), .6); put(fx, a + 2.45, glass(), .28)
bed(a, b, wind, .006); put(fx, seg("01_00_05")["start"], sting(), .03)
a, b = T(2); bed(a, b, sea, .018); put(fx, a + .3, horn(), .06, -.3); put(fx, seg("02_00_02")["start"], sting(), .035)
a, b = T(3); bed(a, b, wind, .010); ticks(seg("03_01_01")["start"], seg("03_01_01")["end"], .05)
for s in (4, 5, 6, 7): put(fx, T(s)[0] + .15, thud(), .4)
a, b = T(4); bed(a, b, murmur, .010); a, b = T(5); bed(a, b, sea, .010); bed(a, b, filt(noise(5), 1500, 4000), .003)
a, b = T(6); bed(a, b, wind, .010)
a, b = T(7); r0 = seg("07_01_02")["start"]; bed(r0, b, rain, .010)
clap = np.zeros(4 * SR)
for _ in range(900):
    i = int(rng.beta(1.6, 2.2) * 3.8 * SR); z = tt(.02); clap[i:i+len(z)] += rng.standard_normal(len(z)) * np.exp(-z * 260) * rng.uniform(.2, 1)
put(fx, r0 + .3, filt(clap, 700, 5000), .035)
a, b = T(8); bed(a, b, filt(noise(6), None, 200), .006); put(fx, seg("08_07_00")["start"], sting(), .03)
a, b = T(9); c0 = b - 10; ticks(c0, b - .3, .24); put(fx, b - .25, bell(520), .07)
a, b = T(10); ticks(a, b, .035); put(fx, seg("10_03_00")["end"] - .3, bell(880), .05)
a, b = T(11); bed(a, b, rain, .006)
for i in ("11_00_04", "11_00_05", "11_00_06"): put(fx, seg(i)["end"] - .25, thud(), .35)
put(fx, seg("11_00_07")["start"], sting(), .035)
a, b = T(12); bed(a, b, rain, .010); a, b = T(13); bed(a, b, wind, .007); put(fx, seg("13_02_00")["start"], sting(), .03); put(fx, seg("13_03_01")["start"], sting(), .045)
a, b = T(14); bed(a, b, sea, .016); put(fx, b - 7, horn(), .05, .3)
# Müzik: La minör, yavaş akor yatağı + seyrek müzik kutusu
hz = lambda m: 440 * 2 ** ((m - 69) / 12); bar = 5.0
chords = [(45, 57, 60, 64), (41, 57, 60, 65), (38, 57, 62, 65), (40, 56, 59, 64)]
mel = [(76, 72, None, 71), (72, None, 69, None), (74, None, 77, 76), (71, None, 68, None)]
quiet = [(T(1)[0], T(1)[0] + 2.5), (c0, T(9)[1])]
for k in range(int(t / bar) + 1):
    x = tt(bar + 2.); e = np.minimum(1, x / 1.6) * np.minimum(1, (bar + 2 - x) / 2)
    for j, n in enumerate(chords[k % 4]):
        put(mus, k * bar, (np.sin(2*np.pi*hz(n)*x + .4*np.sin(2*np.pi*.2*x + j)) + .3*np.sin(2*np.pi*hz(n)*1.003*x) + .12*np.sin(4*np.pi*hz(n)*x)) * e, .013 if j else .024, (j - 1.5) * .3)
    if (k // 4) % 3 != 2:
        for j, n in enumerate(mel[k % 4]):
            if n: x = tt(2.5); put(mus, k*bar + j*bar/4, (np.sin(2*np.pi*hz(n)*x) + .35*np.sin(2*np.pi*hz(n)*3*x)*np.exp(-x*6)) * np.exp(-x*2.4), .02, .4 if j % 2 else -.4)
for a, b in quiet: mus[int(a*SR):int(b*SR)] *= .15
ir = rng.standard_normal((int(1.6*SR), 2)) * np.exp(-np.arange(int(1.6*SR)) / SR * 4)[:, None]; ir /= np.sqrt((ir**2).sum(0))
wet = lambda b, m: b + m * np.stack([fftconvolve(b[:, i], ir[:, i])[:N] for i in (0, 1)], 1)
env = np.convolve(np.abs(voice[::480]), np.ones(40)/40, "same"); duck = 1 - .45*np.clip(np.interp(np.arange(N), np.arange(len(env))*480, env)*30, 0, 1)
vr = np.stack([voice, voice], 1); out = wet(vr, .10) + wet(fx, .25) + wet(mus, .5) * duck[:, None]
f = int(3 * SR); e = int(t * SR); out = out[:e]; out[-f:] *= np.linspace(1, 0, f)[:, None]
out = np.tanh(out / np.abs(out).max() * 1.4) * .8; sf.write(W + "/mix.wav", out, SR)
srt = lambda x: f"{int(x)//3600:02d}:{int(x)//60%60:02d}:{int(x)%60:02d},{int(x%1*1000):03d}"
open(W + "/altyazi.srt", "w").write("\n".join(f"{i}\n{srt(g['start'])} --> {srt(g['end']+.15)}\n{g['text']}\n" for i, g in enumerate(J["segs"], 1)))
print("sure %d:%04.1f kare %d" % (t // 60, t % 60, nf)); [print(s["scene"], round(s["start"], 1), round(s["end"], 1)) for s in scenes]
v = np.sqrt((voice[np.abs(voice) > .02] ** 2).mean()); print("ses/muzik+efekt orani dB", 20*np.log10(v / np.sqrt(((out - 0) ** 2).mean())))
