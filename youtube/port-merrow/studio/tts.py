"""Senaryodaki cümleleri seslendirir. Kullanım: tts.py senaryo.md model_dizini cikti_dizini isci_no isci_sayisi"""
import re, sys, json, os
import soundfile as sf, onnxruntime as o
from kokoro_onnx import Kokoro
md, model, out, wi, wn = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4]), int(sys.argv[5])
VOICES = {"NARRATOR": ("bm_lewis", .86), "CRAKE": ("bf_emma", .93), "FINCH": ("bm_fable", 1.0),
          "MARIAN": ("bf_lily", .95), "MARSH": ("bm_daniel", .92), "ELSIE": ("bf_isabella", .88), "THORNE": ("bm_george", .88)}
b = open(md).read().split("## Sahneler")[1].split("## Üretim")[0]
segs, scenes = [], []
for p in re.split(r"(?=^### )", b, flags=re.M)[1:]:
    sc = int(re.match(r"### (\d+)", p)[1]); li = 0
    for l in p.splitlines():
        m = re.match(r"> ([A-Z]+): (.*)", l)
        if not m: continue
        parts = re.split(r"(?<=[.!?]) +", m[2]); merged = []
        for x in parts:   # çok kısa cümleleri birleştir, tek başına kötü okunuyorlar
            if merged and (len(x.split()) < 3 or len(merged[-1].split()) < 3): merged[-1] += " " + x
            else: merged.append(x)
        for si, x in enumerate(merged):
            segs.append(dict(id=f"{sc:02d}_{li:02d}_{si:02d}", scene=sc, line=li, sent=si, who=m[1], text=x))
        li += 1
    scenes.append(dict(scene=sc, pause=int(re.search(r"Duraklama: (\d+)", p)[1])))
if wi == 0: json.dump(dict(segs=segs, scenes=scenes), open(out + "/script.json", "w"), indent=1)
s = o.SessionOptions(); s.intra_op_num_threads = 1
k = Kokoro.from_session(o.InferenceSession(model + "/kokoro-v1.0.int8.onnx", s, providers=["CPUExecutionProvider"]), model + "/voices-v1.0.bin")
for g in segs[wi::wn]:
    f = f"{out}/{g['id']}.wav"
    if os.path.exists(f): continue
    v, sp = VOICES[g["who"]]
    ph = k.tokenizer.phonemize(g["text"], "en-gb")
    ph = re.sub(r"sˈ(iː|ɪ)l[aəɐ]([sz])", r"sˈaɪləs", ph)   # Silas: SY-las
    a, r = k.create(ph, voice=v, speed=sp, is_phonemes=True)
    if "Silas" in g["text"] or "Crake" in g["text"]: print(g["id"], ph)
    sf.write(f, a, r)
