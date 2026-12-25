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

const tests = {
  async 'giriş, kutu ve kayıt'() {
    const p = await open();
    await shot(p, '1-giris');
    await p.click('dialog[open] [data-close]');
    await p.click('#box');
    assert.equal(await pieces(p), 1);
    assert.match(await p.textContent('#energy'), /59/);
    await p.reload();
    await p.waitForSelector('[data-cell]');
    assert.equal(await pieces(p), 1);
    assert.match(await p.textContent('#energy'), /59/);
    assert.equal(await p.locator('dialog[open]').count(), 0);
  },
  async 'birleştirme ve tahta dışı'() {
    const p = await open(seed([part(1), part(1), part(3), { kind: 'lens', level: 2 }]));
    await drag(p, 0, 1);
    assert.equal(await level(p, 0), null);
    assert.equal(await level(p, 1), '2');
    assert.match(await p.textContent('#clues'), /Kumaşı/);
    await drag(p, 1, [195, 5]);
    assert.equal(await level(p, 1), '2');
    await shot(p, '2-tahta');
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
  async 'büyüteç ipucu açar'() {
    const p = await open(seed([{ kind: 'lens', level: 3 }]));
    await cell(p, 0).click();
    assert.match(await p.textContent('#clues'), /tebeşir/);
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
  async 'yanlış ve doğru teslim'() {
    const p = await open(seed([part(4)], { clues: [true, true, true] }));
    await p.click('#deliver');
    await shot(p, '3-sahipler');
    await p.click('[data-claimant="0"]');
    assert.ok(await p.locator('[data-claimant="0"]').isDisabled());
    await p.click('[data-claimant="1"]');
    await p.waitForSelector('.letter');
    await shot(p, '4-mektup');
    await p.click('dialog[open] [data-close]');
    assert.match(await p.textContent('#title'), /2 \/ 10/);
    assert.match(await p.textContent('#energy'), /80/);
    await p.click('#letters');
    assert.match(await p.textContent('dialog[open]'), /ilk eşyayı geri vermişsin/);
  },
  async 'saat geri alınınca dolum kilitlenmez'() {
    const p = await open(seed([part(1)], { energy: { value: 0, at: Date.now() + 864e5 } }));
    await p.clock.install();
    await p.reload();
    await p.waitForSelector('[data-cell]');
    await p.clock.runFor(125000);
    assert.match(await p.textContent('#energy'), /⚡ 1/);
  },
  async 'çift dokunuş kişi seçmez'() {
    for (const height of [640, 560])
      for (const caseIndex of [0, 5, 9]) {
        const p = await open(seed([part(caseIndex ? 6 : 4)], { caseIndex, clues: [true, true, true] }), { width: 360, height });
        const b = await p.locator('#deliver').boundingBox();
        const at = [b.x + b.width / 2, b.y + b.height / 2];
        await p.touchscreen.tap(...at);
        await p.waitForTimeout(120);
        await p.touchscreen.tap(...at);
        await p.waitForTimeout(100);
        const s = await p.evaluate((k) => JSON.parse(localStorage.getItem(k)), KEY);
        assert.deepEqual([s.caseIndex, s.letters, s.eliminated], [caseIndex, [], []], `${height}px, vaka ${caseIndex}`);
      }
  },
  async 'yanlış seçimden sonra açıklama görünür'() {
    const p = await open(seed([part(4)], { clues: [true, true, true] }), { width: 360, height: 560 });
    await p.click('#deliver');
    await p.click('[data-claimant="2"]');
    const y = await p.locator('dialog [role="status"]').boundingBox();
    assert.match(await p.textContent('dialog [role="status"]'), /Kenan/);
    assert.ok(y.y >= 0 && y.y + y.height <= 560);
  },
  async 'final sahnesi ve baştan başlama'() {
    const ids = ['semsiye', 'saat', 'ayi', 'kamera', 'muzik', 'bavul', 'gozluk', 'fener', 'daktilo'];
    const p = await open(seed([part(6)], { caseIndex: 9, letters: ids, clues: [true, true, true] }));
    await p.click('#deliver');
    await p.click('[data-claimant="1"]');
    await p.waitForSelector('.letter');
    await p.click('dialog[open] [data-close]');
    assert.match(await p.textContent('dialog[open]'), /Nazım Bey nerede/);
    await shot(p, '5-final');
    await p.reload();
    await p.waitForSelector('dialog[open]');
    assert.match(await p.textContent('dialog[open]'), /Nazım Bey nerede/);
    await p.click('#restart');
    assert.match(await p.textContent('#title'), /1 \/ 10/);
  },
  async 'küçük ve büyük ekranda taşma yok, kutu görünür'() {
    for (const size of [{ width: 360, height: 640 }, { width: 390, height: 844 }, { width: 800, height: 1200 }]) {
      const p = await open(seed([part(4), part(2)], { clues: [true, true, true] }), size);
      const o = await p.evaluate(() => {
        const r = (s) => document.querySelector(s).getBoundingClientRect();
        return { sw: document.documentElement.scrollWidth, box: r('#box').bottom, cell: r('[data-cell]').width };
      });
      assert.ok(o.sw <= size.width, `yatay taşma ${size.width}`);
      assert.ok(o.box <= size.height, `kutu ekran dışında ${size.height}: ${o.box}`);
      assert.ok(o.cell >= 44, `göz küçük: ${o.cell}`);
      await shot(p, `6-ekran-${size.width}`);
    }
  },
};
let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { await fn(); console.log('ok  ', name); }
  catch (e) { failed++; console.log('FAIL', name, '\n    ', e.message.split('\n').slice(0, 4).join('\n     ')); }
}
if (errors.length) { failed++; console.log('FAIL konsol hataları', errors); }
await browser.close();
await server.close();
console.log(failed ? `${failed} başarısız` : 'e2e: hepsi geçti');
process.exit(failed ? 1 : 0);
