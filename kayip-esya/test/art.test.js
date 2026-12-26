import test from 'node:test';
import assert from 'node:assert/strict';
import { CASES } from '../src/cases.js';
import { portrait } from '../src/people.js';
import { office, OPENING, FINALE } from '../src/scenes.js';

const clean = (svg) => {
  assert.match(svg, /^<svg[\s\S]*<\/svg>$/);
  assert.doesNotMatch(svg, /undefined|NaN|null/);
};
const looks = CASES.flatMap((c) => c.claimants.map((p) => p.look));

test('30 kişinin yüzü birbirinden farklı', () => {
  const all = looks.map((l) => portrait(l, 'calm'));
  all.forEach(clean);
  assert.equal(new Set(all).size, 30);
});
test('üç ifade birbirinden farklı', () => {
  const faces = ['calm', 'nervous', 'happy'].map((m) => portrait(looks[0], m));
  faces.forEach(clean);
  assert.equal(new Set(faces).size, 3);
});
test('büro her teslimde değişir', () => {
  const all = Array.from({ length: 11 }, (_, i) => office(looks.slice(0, i)));
  all.forEach(clean);
  assert.equal(new Set(all).size, 11);
});
test('açılış ve final kareleri yazılı ve çizili', () => {
  for (const f of [...OPENING, ...FINALE]) {
    clean(f.svg);
    assert.ok(f.text.trim());
  }
});
