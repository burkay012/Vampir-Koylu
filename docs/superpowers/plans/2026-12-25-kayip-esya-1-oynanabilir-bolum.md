# Kayıp Eşya Bürosu 1: Oynanabilir Bölüm Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 10 eşyalık ilk bölümü telefonda tarayıcıdan baştan sona oynanır hâle getirmek.

**Architecture:** Kurallar DOM bilmeyen saf modüllerdedir; durum düz JSON nesnesidir. Arayüz durumu çizer ve
kural fonksiyonlarını çağırır. Zaman (`now`, ms) ve rastgelelik (`rng`) dışarıdan verilir.

**Tech Stack:** JavaScript (ESM), Vite 8, `node --test`, Playwright (ortamda kurulu).

**Spec:** `docs/superpowers/specs/2026-12-25-kayip-esya-burosu-design.md`

## Global Constraints
- Tüm kod `kayip-esya/` altında; kökteki dosyalar değişmez.
- Tahta 35 göz, enerji sınırı 60, dolum 120000 ms, ödül 20, parça oranı 0.75, büyüteç son seviyesi 3.
- Metinler Türkçe. Ağ isteği, dış yazı tipi ya da dış görsel yok. Dokunma alanı en az 44 px.
- Kural fonksiyonları girdiyi değiştirmez, yeni durum döndürür.

## Review Focus
- Telefon saati geri alınır: enerji azalmaz, dolum kilitlenmez (Task 1).
- Kayıt bozuk ya da eksik: oyun yeni kayıtla açılır, çökmez (Task 3).
- Tahta dolu ya da enerji 0 iken kutuya basılır: enerji gitmez, neden söylenir (Task 2, 4).
- Teslim düğmesine iki kez basılır: ödül bir kez verilir (Task 2).
- Sürükleme tahta dışında biter ya da uygulama arka plana geçer: parça kaybolmaz (Task 4).

## Dosyalar
`src/energy.js` enerji · `src/game.js` tahta, vaka, teslim · `src/cases.js` metinler · `src/save.js` kayıt ·
`src/art.js` SVG · `src/ui.js`, `src/main.js`, `index.html`, `src/style.css` arayüz · `test/*.test.js`

---

### Task 1: Enerji
**Files:** Create `kayip-esya/package.json` (scripts: dev, build, test), `src/energy.js`, `test/energy.test.js`

**Interfaces — Produces:** `MAX=60`, `REGEN_MS=120000`; enerji `{value, at}`;
`refill(e, now)`, `spend(e, n, now)` (yetmezse `null`), `grant(e, n, now)`, `msToNext(e, now)` (doluysa 0)

- [ ] **Step 1: Testleri yaz**
```js
assert.deepEqual(refill({value:10, at:0}, 250000), {value:12, at:240000}); // artan süre korunur
assert.equal(refill({value:59, at:0}, 9e9).value, 60);
assert.equal(refill({value:75, at:0}, 9e9).value, 75);                    // ödül taşması silinmez
assert.deepEqual(refill({value:10, at:500000}, 1000), {value:10, at:1000}); // saat geri alındı
assert.equal(spend({value:0, at:0}, 1, 0), null);
assert.deepEqual(spend({value:60, at:0}, 1, 9e6), {value:59, at:9e6});    // dolum harcamayla başlar
assert.equal(grant({value:50, at:0}, 20, 0).value, 70);
assert.equal(msToNext({value:10, at:0}, 30000), 90000);
```
- [ ] **Step 2:** `cd kayip-esya && npm test` → modül yok, FAIL
- [ ] **Step 3:** İmzalara göre `src/energy.js` yaz
- [ ] **Step 4:** `npm test` → PASS
- [ ] **Step 5:** Commit: `Kayıp Eşya: enerji kuralları`

### Task 2: Tahta, ipuçları, teslim
**Files:** Create `src/game.js`, `test/game.test.js`

**Interfaces**
- Consumes: Task 1; vaka `{id, item, maxLevel, clues:[3], claimants:[{name, statement}×3], owner:0..2, letter}`
- Produces: durum `{caseIndex, board:[35 × null|{kind:'part'|'lens', level}], energy, clues:[bool×3], eliminated:[], stars, letters:[id], done}`
  - `newGame(now)`; aşağıdakiler `{state, error?}` döndürür:
  - `tapBox(state, cases, now, rng)`: `error` = `'energy'|'full'|'ready'`; ayrıca `cell`
  - `move(state, cases, from, to)`: aynıysa birleştirir, boşsa taşır, değilse yer değiştirir; `merged:bool`
  - `useLens(state, cell)`; `deliver(state, cases, claimant, now)`: `error` = `'not-ready'|'eliminated'|'done'`; ayrıca `correct:bool`

- [ ] **Step 1: Testleri yaz** (her satır bir test)
  - `tapBox`: rng 0.74 → part, 0.75 → lens; enerji 60 → 59
  - Dolu tahtada `'full'`, 0 enerjide `'energy'`; ikisinde de durum aynı kalır
  - Tamamlanmış eşya varken yalnız lens; seviye 3 lens varken ya da `clues[2]` iken yalnız part; ikisi birden → `'ready'`
  - `move`: 1+1 → hedefte 2, kaynak `null`; farklı tür/seviye yer değiştirir; `from===to` ve son seviye çifti birleşmez
  - Seviye 2 part → `clues[0]`; `maxLevel-1` → `clues[1]`; seviye 3 lens kullanımı → `clues[2]`, göz boşalır
  - Doğru teslim: `caseIndex+1`, tahta boş, ipuçları ve elenenler sıfır, mektup eklenir, +20 enerji, +1 yıldız
  - Yanlış teslim: `eliminated` artar, enerji aynı; sonraki doğru teslim yıldız vermez
  - Aynı eski kişiyle ikinci `deliver` → `'not-ready'`, mektup sayısı değişmez; son vakadan sonra `done:true`, sonra `'done'`
  - Simülasyon: sınırsız enerjiyle, tohumlu rng ve "birleşeni birleştir" oyuncusuyla 200 oyunun hepsi biter, `'full'` hiç gelmez
- [ ] **Step 2:** `npm test` → FAIL
- [ ] **Step 3:** İmzalara göre `src/game.js` yaz
- [ ] **Step 4:** `npm test` → PASS
- [ ] **Step 5:** Commit: `Kayıp Eşya: tahta ve teslim kuralları`

### Task 3: Hikâye ve kayıt
**Files:** Create `src/cases.js`, `src/save.js`, `test/cases.test.js`, `test/save.test.js`

**Interfaces — Produces:** `CASES` (10 vaka, spec tablosundaki sıra, seviye, sahip ve iz);
`load(storage, now)` → durum, `save(storage, state)` → bool; anahtar `kayip-esya-v1`

- [ ] **Step 1: Testleri yaz:** 10 vaka; `maxLevel` = 4,4,5,5,5,6,6,6,6,6; id'ler tekil; 3 ipucu, 3 farklı kişi, boş metin yok;
  `owner` her değeri en az 2 kez alır. Kayıt gidiş-dönüş eşit; `null`, `"{bozuk"`, `{}`, 34 gözlü tahta ve `caseIndex:99` → `newGame`;
  `setItem` hata atarsa `save` `false` döner, atmaz
- [ ] **Step 2:** `npm test` → FAIL
- [ ] **Step 3:** Metinleri ve kaydı yaz. İpuçlarının hiçbiri tek başına ad vermez; üçü birlikte tek kişiyi bırakır (elle okunarak kontrol edilir)
- [ ] **Step 4:** `npm test` → PASS
- [ ] **Step 5:** Commit: `Kayıp Eşya: 1. bölüm hikâyesi ve kayıt`

### Task 4: Oynanabilir ekran
**Files:** Create `index.html`, `src/art.js`, `src/ui.js`, `src/main.js`, `src/style.css`, `test/e2e.mjs`

**Interfaces**
- Consumes: Task 1-3
- Produces: `itemSvg(caseId, level, maxLevel)`, `lensSvg(level)` → SVG metni; ekran öğeleri `#box`, `#energy`, `[data-cell]`, `[data-claimant]`, `#clues`, `#letters`

- [ ] **Step 1: `test/e2e.mjs` yaz** (390x844, dokunmatik): kutuya basınca parça ve 59 enerji; iki eş parçayı sürükleyince seviye 2;
  tahta dışına bırakınca parça yerinde; yenileyince durum aynı; 0 enerjide "Enerjin bitti" ve kalan süre; son vakada teslimle final sahnesi;
  yatay taşma ve konsol hatası yok
- [ ] **Step 2:** `node test/e2e.mjs` → FAIL
- [ ] **Step 3:** Çizimleri yap: 10 eşya SVG'si; seviye k, çizimin `k/maxLevel` kadarını kırık parça biçimli maskeyle gösterir
- [ ] **Step 4:** Ekranı yap: üstte enerji ve yıldız, ortada tahta, altta kutu ve ipuçları; teslim, mektup ve final pencereleri; ilk vakada
  3 kısa yönlendirme ("Kutuya dokun", "Aynıları birleştir", "Sahibini bul"). Pointer olayları; `pointercancel` parçayı geri koyar. Her hamlede kayıt
- [ ] **Step 5:** `npm test && npm run build && node test/e2e.mjs` → PASS; ekran görüntülerine bakıp görsel sorunları düzelt
- [ ] **Step 6:** Commit: `Kayıp Eşya: oynanabilir ilk bölüm`

## Sonraki plan
Android paketi, Play satışları (enerji, ek raf, başlangıç paketi), ödüllü reklam, gizlilik metni, mağaza görselleri.
