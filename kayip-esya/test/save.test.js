import test from 'node:test';
import assert from 'node:assert/strict';
import { load, save, KEY } from '../src/save.js';
import { newGame, tapBox } from '../src/game.js';
import { CASES } from '../src/cases.js';

const store = (v) => {
  const m = new Map(v === undefined ? [] : [[KEY, v]]);
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, x) => m.set(k, x) };
};

test('kayıt gidip gelince aynı kalır', () => {
  const s = store();
  const { state } = tapBox(newGame(0), CASES, 0, () => 0);
  assert.equal(save(s, state), true);
  assert.deepEqual(load(s, 99), state);
});
const g = newGame(0);
const bad = {
  'kayıt yok': undefined,
  'null': 'null',
  'bozuk JSON': '{bozuk',
  'boş nesne': '{}',
  '34 gözlü tahta': JSON.stringify({ ...g, board: Array(34).fill(null) }),
  'olmayan vaka': JSON.stringify({ ...g, caseIndex: 99 }),
  'bozuk parça': JSON.stringify({ ...g, board: g.board.map(() => ({ kind: 'x', level: 1 })) }),
  'sınır üstü seviye': JSON.stringify({ ...g, board: g.board.map(() => ({ kind: 'part', level: 9 })) }),
  'enerjisiz': JSON.stringify({ ...g, energy: { value: null, at: 0 } }),
};
for (const [name, v] of Object.entries(bad))
  test(`${name}: yeni oyun açılır`, () => assert.deepEqual(load(store(v), 7), newGame(7)));

test('depolama kapalıysa oyun çökmez', () => {
  const broken = { getItem() { throw new Error('x'); }, setItem() { throw new Error('x'); } };
  assert.equal(save(broken, g), false);
  assert.deepEqual(load(broken, 7), newGame(7));
});

test('ilk sürümün kaydı ilerlemeyi kaybetmeden açılır', () => {
  const { tried, mistakes, ...old } = newGame(0);
  const s = load(store(JSON.stringify({ ...old, caseIndex: 2, stars: 2, letters: ['semsiye', 'saat'], eliminated: [0] })), 9);
  assert.equal(s.caseIndex, 2);
  assert.equal(s.stars, 6);
  assert.equal(s.mistakes, 1);
  assert.deepEqual(s.tried, []);
});
test('ilk sürümde yanlışla çözülen eşya da 1 yıldız alır', () => {
  const { tried, mistakes, ...old } = newGame(0);
  assert.equal(load(store(JSON.stringify({ ...old, caseIndex: 2, stars: 1, letters: ['semsiye', 'saat'] })), 9).stars, 4);
});
test('sayı olmayan vaka numarası yeni oyun açar', () => {
  for (const caseIndex of ['length', '0']) assert.deepEqual(load(store(JSON.stringify({ ...g, caseIndex })), 7), newGame(7));
});
