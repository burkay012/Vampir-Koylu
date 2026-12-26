# Kayıp Eşya 2: Sinematik Görünüm ve Sorgu Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Büro sahnesi, portreler, ara sahneler ve ize dayalı sorgu.
**Architecture:** Sorgu kuralı `game.js` içinde saf fonksiyondur; çizimler ayrı modüllerde SVG metni üretir; arayüz bunları birleştirir.
**Tech Stack:** Mevcut (ESM, Vite, node --test, Playwright). Yeni bağımlılık yok.
**Spec:** `docs/superpowers/specs/2026-12-26-kayip-esya-sinematik-sorgu-design.md`

## Global Constraints
- Yalnız `kayip-esya/` değişir. Dış istek yok. Dokunma alanı en az 44 px. `prefers-reduced-motion` hareketi kapatır.
- 360x560, 360x640, 390x844 ekranlarda taşma yok.

## Review Focus
- Eski kayıt (v1 yıldızları, `eliminated`) ilerleme kaybetmeden açılır (Task 1).
- Aynı ize art arda dokunma tek yıldız götürür (Task 1, 3).
- Ara sahne sırasında yenileme ya da Esc oyunu kilitlemez (Task 3).
- Ses engelliyse oyun çalışır (Task 3).
- Sorgu ortasında çıkıp dönünce yakalananlar yakalanmış kalır (Task 3).

### Task 1: Sorgu kuralı, metinler, kayıt
**Files:** Modify `src/game.js`, `src/cases.js`, `src/save.js`, testleri
**Produces:** kişi `{name, statement, caught:[iz], confess, look}`; durum `eliminated`, `tried:["kişi-iz"]`, `mistakes`;
`confront(state, cases, person, clue)` → `{state, result:'caught'|'confirm'|'soft'|'wrong', error?:'not-ready'|'gone'|'locked'|'tried'}`; `caseStars(state)` = max(1, 3-mistakes)
- [ ] Testler: her sonuç ve hata; yalancıya verme -1 yıldız; 5 hatada 1 yıldız; useLens bütün büyüteçleri kaldırır; her yalancının ilk iki izden en az biriyle yakalanması; sahibin `caught` alanının boş olması; v1 kayıt çevrimi
- [ ] Kırmızı → kod → yeşil → commit

### Task 2: Çizimler
**Files:** Create `src/people.js` (`portrait(look, mood)`: calm|nervous|happy), `src/scenes.js` (`office(stage, looks)`, `OPENING`, `FINALE` kare listeleri `{svg, text}`), `test/art.test.js`
- [ ] Testler: 30 portrenin hepsi farklı, `undefined`/`NaN` içermiyor; ifadeler farklı; her sahne üretiliyor. Kırmızı → kod → yeşil → gözle kontrol → commit

### Task 3: Ekran, ara sahne, sorgu, ses
**Files:** Create `src/film.js` (`film(dialog, frames, done)`), `src/sound.js` (`play(name, n)`, `muted()`, `toggleMute()`), `src/inquiry.js`; Modify `src/ui.js`, `src/style.css`, `index.html`, `test/e2e.mjs`
- [ ] e2e: açılış geçilir ve yenilemede tekrarlanmaz; yalancı doğru izle yakalanır; yanlış iz yıldız götürür; teslim, zarf, sonraki eşya; sorguya dönüş; çift dokunuş; final ve onaylı yeniden başlama; üç ekran boyu; konsol hatası yok
- [ ] Kırmızı → kod → yeşil → ekran görüntüsüyle gözle kontrol → commit
