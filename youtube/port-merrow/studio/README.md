# Port Merrow video üretimi

Bölüm, senaryo dosyasından ücretsiz araçlarla üretilir. Biten video büyük olduğu için depoya eklenmez (`out/`).

1. `tts.py`: cümleleri Kokoro ile seslendirir (`kokoro-onnx`, `soundfile`; model: kokoro-v1.0.int8.onnx ve voices-v1.0.bin).
2. `mix.py`: zaman çizelgesi, müzik, efekt ve altyazıyı üretir (`numpy`, `scipy`).
3. `render.mjs`: kareleri çizer (`@napi-rs/canvas`, `ffmpeg`). `NODE_LIB` ile node_modules konumu verilir. Modlar: `video`, `kare` (kontrol tablosu), `kapak`.
4. Parçalar ve `mix.wav`, ffmpeg ile birleştirilir (loudnorm, sonra alimiter).

Yazı tipleri (@fontsource): Special Elite, Playfair Display, Inter, Caveat.
`draw.mjs` karakterler, `sets.mjs` mekânlar, `scenes.mjs` 1. bölümün planlarıdır. İlk ikisi sonraki bölümlerde yeniden kullanılabilir.

## Türkçe sürüm

- Metin: `ep01.tr.txt` (cümle kimlikleri İngilizce ile aynı, böylece sahneler kendiliğinden eşleşir).
- Ses: `tts_tr.py`, Supertonic 3 (model lisansı OpenRAIL-M, kullanım kısıtlarına bakın). İsimlerin okunuşu `SAY` listesindedir.
- Ekran yazıları: `lang-tr.json`. Görüntü üretirken `DIL=tr` verin. Türkçe harfler için `eliteX`, `playfairX`, `interX`, `handX` (latin-ext) yazı tipleri gerekir.
