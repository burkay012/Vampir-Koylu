// Gerçek tarayıcıda telefon boyutunda uçtan uca kontrol.
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import { createServer } from 'vite';
import { newGame } from '../src/game.js';
import { KEY } from '../src/save.js';

const { chromium } = createRequire(import.meta.url)('playwright');
const SHOTS = process.env.SHOTS;
if (SHOTS) mkdirSync(SHOTS, { recursive: true });

const server = await createServer({ root: new URL('..', import.meta.url).pathname, logLevel: 'error', server: { port: 5199 } });
await server.listen();
const browser = await chromium.launch();
const errors = [];
const part = (level) => ({ kind: 'part', level });

async function open(state, size = { width: 390, height: 844 }) {
  const ctx = await browser.newContext({ viewport: size, hasTouch: true, isMobile: true });
  const page = await ctx.newPage();
  page.setDefaultTimeout(6000);
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(String(e)));
  if (state)
    await page.addInitScript(([k, v]) => localStorage.getItem(k) || localStorage.setItem(k, v), [KEY, JSON.stringify(state)]);
  await page.goto('http://localhost:5199/');
  await page.waitForSelector('[data-cell]');
  return page;
}
const seed = (cells, extra = {}) => {
  const s = { ...newGame(Date.now()), ...extra };
  s.board = s.board.map((_, i) => cells[i] ?? null);
  return s;
};
const cell = (p, i) => p.locator(`[data-cell="${i}"]`);
const level = (p, i) => cell(p, i).getAttribute('data-level');
const pieces = (p) => p.locator('[data-level]').count();
async function drag(p, from, to) {
  const a = await cell(p, from).boundingBox();
  await p.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
  await p.mouse.down();
  const t = typeof to === 'number' ? await cell(p, to).boundingBox().then((b) => [b.x + b.width / 2, b.y + b.height / 2]) : to;
  await p.mouse.move(t[0], t[1], { steps: 5 });
  await p.mouse.up();
}
const shot = (p, n) => SHOTS && p.waitForTimeout(500).then(() => p.screenshot({ path: `${SHOTS}/${n}.png` }));

const saved = (p) => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), KEY);
const all = { clues: [true, true, true] };
const ids = ['semsiye', 'saat', 'ayi', 'kamera', 'muzik', 'bavul', 'gozluk', 'fener', 'daktilo'];
const speech = (p) => p.textContent('.speech');

const tests = {
  async 'açılış filmi, kutu ve kayıt'() {
    const p = await open();
    assert.match(await p.textContent('.film'), /Yağmurlu bir geceydi/);
    await shot(p, '1-film');
    for (let i = 0; i < 3; i++) { await p.waitForTimeout(450); await p.click('.film .next'); }
    await p.waitForSelector('.film', { state: 'detached' });
    await p.click('#box');
    assert.equal(await pieces(p), 1);
    assert.match(await p.textContent('#energy'), /59/);
    await p.reload();
    await p.waitForSelector('[data-cell]');
    assert.equal(await pieces(p), 1);
    assert.equal(await p.locator('.film').count(), 0);
  },
  async 'film sırasında Esc ve yenileme oyunu kilitlemez'() {
    const p = await open();
    await p.reload();
    await p.waitForSelector('.film');
    await p.keyboard.press('Escape');
    await p.click('#box');
    assert.equal(await pieces(p), 1);
  },
  async 'birleştirme, iz etiketi ve tahta dışı'() {
    const p = await open(seed([part(1), part(1), part(3), { kind: 'lens', level: 2 }]));
    await drag(p, 0, 1);
    assert.equal(await level(p, 0), null);
    assert.equal(await level(p, 1), '2');
    assert.match(await p.textContent('#toast'), /Kumaşı/);
    await p.click('[data-trace="0"]');
    assert.match(await p.textContent('#toast'), /Kumaşı/);
    await drag(p, 1, [195, 5]);
    assert.equal(await level(p, 1), '2');
    await p.waitForTimeout(3800);
    await shot(p, '2-tahta');
  },
  async 'eşya tamamlanma anı'() {
    const p = await open(seed([part(3), part(3)], { clues: [true, true, false] }));
    await drag(p, 0, 1);
    await p.waitForSelector('.reveal');
    assert.match(await p.textContent('.reveal'), /Şemsiye/);
    await shot(p, '3-tamam');
    await p.click('.reveal');
    await p.waitForSelector('.inquiry');
  },
  async 'yarım kalan sürükleme parçayı bozmaz'() {
    const p = await open(seed([part(1), part(1)]));
    const a = await cell(p, 0).boundingBox();
    await p.mouse.move(a.x + 20, a.y + 20);
    await p.mouse.down();
    await p.mouse.move(a.x + 90, a.y + 20, { steps: 3 });
    await p.evaluate(() => document.querySelector('#board').dispatchEvent(new PointerEvent('pointercancel', { bubbles: true, pointerId: 1 })));
    await p.mouse.up();
    assert.equal(await level(p, 0), '1');
    assert.equal(await level(p, 1), '1');
    assert.equal(await p.locator('.ghost').count(), 0);
  },
  async 'büyüteç izi açar'() {
    const p = await open(seed([{ kind: 'lens', level: 3 }]));
    await cell(p, 0).click();
    assert.match(await p.textContent('#toast'), /tebeşir/);
    assert.equal(await pieces(p), 0);
  },
  async 'enerji bitince ve tahta dolunca nedeni söylenir'() {
    const p = await open(seed([part(1)], { energy: { value: 0, at: Date.now() } }));
    await p.click('#box');
    assert.match(await p.textContent('#toast'), /Enerjin bitti.*\d:\d\d/);
    assert.equal(await pieces(p), 1);
    const full = await open(seed(Array(35).fill(part(1))));
    await full.click('#box');
    assert.match(await full.textContent('#toast'), /Raflar doldu/);
    assert.match(await full.textContent('#energy'), /60/);
  },
  async 'sorgu: yakalama, yanlış iz, çıkıp dönme, teslim, zarf'() {
    const p = await open(seed([part(4)], all));
    await p.click('#deliver');
    await shot(p, '4-sorgu');
    assert.ok(await p.locator('[data-clue="0"]').isDisabled());
    await p.click('[data-person="0"]');
    assert.match(await speech(p), /Çocukları yanına yaklaştırmam/);
    await shot(p, '5-dinle');
    await p.click('[data-clue="0"]');
    assert.equal(await p.locator('.stars .on').count(), 2);
    assert.match(await speech(p), /çelişmiyor/);
    assert.ok(await p.locator('[data-clue="0"]').isDisabled());
    await p.click('[data-clue="1"]');
    assert.match(await speech(p), /benim değil/);
    await shot(p, '6-yakalandi');
    assert.deepEqual((await saved(p)).eliminated, [0]);
    await p.click('.inquiry [data-close]');
    await p.click('#deliver');
    assert.equal(await p.locator('.gone').count(), 1);
    await p.click('[data-person="1"]');
    await p.click('[data-clue="2"]');
    assert.equal(await p.locator('.stars .on').count(), 2);
    await p.click('[data-give]');
    await p.waitForSelector('.letter');
    await p.waitForTimeout(1500);
    await shot(p, '7-mektup');
    await p.click('dialog[open] [data-close]');
    assert.match(await p.textContent('#title'), /2 \/ 10/);
    assert.match(await p.textContent('#energy'), /80/);
    assert.equal((await saved(p)).stars, 2);
    await p.click('#letters');
    assert.match(await p.textContent('dialog[open]'), /ilk eşyayı geri vermişsin[\s\S]*parmak izleri ilk sınıfımın/);
  },
  async 'yalancıya vermek onu ele verir'() {
    const p = await open(seed([part(4)], all));
    await p.click('#deliver');
    await p.click('[data-person="2"]');
    await p.click('[data-give]');
    assert.match(await speech(p), /takside/);
    assert.equal(await p.locator('.stars .on').count(), 2);
    assert.equal((await saved(p)).caseIndex, 0);
  },
  async 'saat geri alınınca dolum kilitlenmez'() {
    const p = await open(seed([part(1)], { energy: { value: 0, at: Date.now() + 864e5 } }));
    await p.clock.install();
    await p.reload();
    await p.waitForSelector('[data-cell]');
    await p.clock.runFor(125000);
    assert.match(await p.textContent('#energy b'), /1/);
  },
  async 'çift dokunuş hiçbir şey seçmez'() {
    for (const height of [640, 560])
      for (const caseIndex of [0, 5, 9]) {
        const p = await open(seed([part(caseIndex ? 6 : 4)], { caseIndex, ...all }), { width: 360, height });
        const b = await p.locator('#deliver').boundingBox();
        const at = [b.x + b.width / 2, b.y + b.height / 2];
        await p.touchscreen.tap(...at);
        await p.waitForTimeout(120);
        await p.touchscreen.tap(...at);
        await p.waitForTimeout(100);
        const s = await saved(p);
        assert.deepEqual([s.caseIndex, s.letters, s.eliminated, s.mistakes], [caseIndex, [], [], 0], `${height}px, vaka ${caseIndex}`);
        assert.equal(await p.locator('.inquiry').count(), 1);
      }
  },
  async 'çift dokunuş korumaları: tamamlanma, teslim, yeniden başlama, kapatma'() {
    const twice = async (p, sel) => {
      const b = await p.locator(sel).boundingBox();
      const at = [b.x + b.width / 2, b.y + b.height / 2];
      await p.touchscreen.tap(...at);
      await p.waitForTimeout(120);
      await p.touchscreen.tap(...at);
      await p.waitForTimeout(150);
    };
    let p = await open(seed([part(3), part(3)], { clues: [true, true, false] }));
    await drag(p, 0, 1);
    await p.touchscreen.tap(195, 420);
    await p.waitForTimeout(150);
    assert.equal(await p.locator('.reveal').count(), 1, 'tamamlanma anı atlandı');

    p = await open(seed([part(4)], all), { width: 360, height: 640 });
    await p.click('#deliver');
    await p.click('[data-person="1"]');
    // İkinci dokunuş mektubun kapatma düğmesine denk gelse bile mektup kalmalı.
    await p.evaluate(() => { document.querySelector('[data-give]').click(); });
    const c = await p.locator('dialog[open] [data-close]').boundingBox();
    await p.touchscreen.tap(c.x + c.width / 2, c.y + c.height / 2);
    await p.waitForTimeout(100);
    assert.equal(await p.locator('.letter').count(), 1, 'mektup okunmadan kapandı');

    p = await open(seed([], { caseIndex: 9, letters: [...ids, 'pusula'], done: true }));
    await twice(p, '#restart');
    const yes = await p.locator('#restart-yes').boundingBox();
    assert.ok(yes, 'onay penceresi kapandı');
    p = await open(seed([], { caseIndex: 9, letters: [...ids, 'pusula'], done: true }));
    await p.touchscreen.tap(...await p.locator('#restart').boundingBox().then((b) => [b.x + b.width / 2, b.y + b.height / 2]));
    await p.touchscreen.tap(yes.x + yes.width / 2, yes.y + yes.height / 2);
    await p.waitForTimeout(100);
    assert.equal((await saved(p)).done, true, 'onaysız sıfırlandı');

    p = await open(seed([part(4)], all));
    await p.click('#deliver');
    await p.waitForTimeout(600);
    await twice(p, '.inquiry [data-close]');
    assert.equal(await p.getAttribute('#sound', 'aria-pressed'), 'false', 'ses yanlışlıkla kapandı');
  },
  async 'pencere açıkken arkadaki animasyonlar durur'() {
    const p = await open(seed([part(4)], all));
    const running = () => p.evaluate(() => document.getAnimations().filter((a) => a.effect.target.closest('#office, .actions') && a.playState === 'running').length);
    assert.ok(await running() > 0);
    await p.click('#deliver');
    assert.equal(await running(), 0);
    await p.click('.inquiry [data-close]');
    await p.waitForSelector('#app:not(.covered)'); // kapanma olayı bir sonraki adımda gelir
    await p.waitForTimeout(100);
    assert.ok(await running() > 0, 'kapanınca sürmedi');
  },
  async 'final ve onaylı yeniden başlama'() {
    const p = await open(seed([part(6)], { caseIndex: 9, letters: ids, stars: 20, ...all }));
    await p.click('#deliver');
    await p.click('[data-person="1"]');
    await p.click('[data-give]');
    await p.waitForSelector('.letter');
    await p.click('dialog[open] [data-close]');
    await p.waitForSelector('.film');
    await shot(p, '8-final');
    for (let i = 0; i < 2; i++) { await p.waitForTimeout(400); await p.click('.film .next'); }
    assert.equal(await p.textContent('.film .next'), 'Bitir');
    await p.click('.film .skip');
    assert.match(await p.textContent('dialog[open]'), /Nazım Bey nerede[\s\S]*23 \/ 30/);
    await p.reload();
    await p.waitForSelector('dialog[open]');
    assert.match(await p.textContent('dialog[open]'), /Nazım Bey nerede/);
    await p.click('#restart');
    assert.equal((await saved(p)).done, true);
    await p.click('#restart-yes');
    assert.match(await p.textContent('#title'), /1 \/ 10/);
    assert.equal((await saved(p)).energy.value, 80);
  },
  async 'ses kapatılır ve hatırlanır; ses engelliyse oyun yürür'() {
    const p = await open(seed([part(1), part(1)]));
    await p.click('#sound');
    assert.equal(await p.getAttribute('#sound', 'aria-pressed'), 'true');
    await p.reload();
    await p.waitForSelector('[data-cell]');
    assert.equal(await p.getAttribute('#sound', 'aria-pressed'), 'true');
    await p.addInitScript(() => { window.AudioContext = class { constructor() { throw new Error('engelli'); } }; localStorage.removeItem('kayip-esya-ses'); });
    await p.reload();
    await p.waitForSelector('[data-cell]');
    await drag(p, 0, 1);
    assert.equal(await level(p, 1), '2');
  },
  async 'ekran boyları: taşma yok, düğmeler görünür'() {
    for (const size of [{ width: 360, height: 560 }, { width: 360, height: 640 }, { width: 390, height: 844 }, { width: 800, height: 1200 }]) {
      const p = await open(seed([part(4), part(2)], all), size);
      const o = await p.evaluate(() => {
        const r = (s) => document.querySelector(s).getBoundingClientRect();
        return { sw: document.documentElement.scrollWidth, box: r('#box').bottom, cell: r('[data-cell]').width };
      });
      assert.ok(o.sw <= size.width, `yatay taşma ${size.width}`);
      assert.ok(o.box <= size.height, `kutu ekran dışında ${size.height}: ${o.box}`);
      assert.ok(o.cell >= (size.height < 640 ? 38 : 44), `göz küçük: ${o.cell}`);
      await shot(p, `9-ekran-${size.width}x${size.height}`);
      await p.click('#deliver');
      await p.click('[data-person="1"]');
      const q = await p.evaluate(() => {
        const d = document.querySelector('dialog[open]');
        return { over: d.scrollWidth - d.clientWidth, give: document.querySelector('[data-give]').getBoundingClientRect().bottom };
      });
      assert.ok(q.over <= 0, 'sorguda yatay taşma');
      assert.ok(q.give <= size.height, `ver düğmesi ekran dışında ${size.height}: ${q.give}`);
      await shot(p, `9-sorgu-${size.width}x${size.height}`);
    }
  },
};
let failed = 0;
const queue = Object.entries(tests);
const worker = async () => {
  for (let t; (t = queue.shift());) {
    try { await t[1](); console.log('ok  ', t[0]); }
    catch (e) { failed++; console.log('FAIL', t[0], '\n    ', e.message.split('\n').slice(0, 6).join('\n     ')); }
  }
};
await Promise.all([worker(), worker(), worker()]);
if (errors.length) { failed++; console.log('FAIL konsol hataları', errors); }
await browser.close();
await server.close();
console.log(failed ? `${failed} başarısız` : 'e2e: hepsi geçti');
process.exit(failed ? 1 : 0);
