"""Türkçe seslendirme (Supertonic 3, sherpa-onnx). Zamanlama kimlikleri İngilizce script.json ile aynıdır.
Kullanım: tts_tr.py ep01.tr.txt ingilizce_script.json model_dizini/ cikti_dizini isci_no isci_sayisi"""
import sys, json, os, re, numpy as np, soundfile as sf, sherpa_onnx as s
txt, en, d, out, wi, wn = *sys.argv[1:5], int(sys.argv[5]), int(sys.argv[6])
VOICES = {"NARRATOR": (9, 1.0, 1), "CRAKE": (4, .98, .97), "FINCH": (5, 1.08, 1.03), "MARIAN": (1, 1.05, 1), "MARSH": (6, 1.0, .93), "ELSIE": (2, .98, .98), "THORNE": (7, .97, 1)}
SAY = [("Port Merrow", "Port Merov"), ("Silas", "Saylıs"), ("Pym", "Pim"), ("Toby", "Tobi"), ("Finch", "Finç"), ("Ida Crake", "Ayda Kreyk"), ("Crake", "Kreyk"),
       ("Marian", "Meriın"), ("Gideon", "Gidyın"), ("Marsh", "Marş"), ("Elsie", "Elsi"), ("Crook", "Kruk"), ("Thorne", "Torn"), ("Felix", "Feliks")]
T = dict(l.rstrip("\n").split(" ", 1) for l in open(txt)); J = json.load(open(en))
for g in J["segs"]: g["text"] = T[g["id"]]
J["pitch"] = {k: v[2] for k, v in VOICES.items()}; J["gap"] = [.48, .85]
if wi == 0: json.dump(J, open(out + "/script.json", "w"), indent=1, ensure_ascii=False)
m = s.OfflineTtsModelConfig(); m.num_threads = 1
m.supertonic = s.OfflineTtsSupertonicModelConfig(*[d + f + ".int8.onnx" for f in ("duration_predictor", "text_encoder", "vector_estimator", "vocoder")], d + "tts.json", d + "unicode_indexer.bin", d + "voice.bin")
tts = s.OfflineTts(s.OfflineTtsConfig(model=m))
for g in J["segs"][wi::wn]:
    f = f"{out}/{g['id']}.wav"
    if os.path.exists(f): continue
    x = g["text"]
    for a, b in SAY: x = x.replace(a, b)
    c = s.GenerationConfig(); c.sid, c.speed, _ = VOICES[g["who"]]; c.num_steps = 12; c.extra = {"lang": "tr"}
    a = tts.generate(x, c); sf.write(f, np.array(a.samples), a.sample_rate)
