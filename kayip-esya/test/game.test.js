import test from 'node:test';
import assert from 'node:assert/strict';
import { newGame, tapBox, move, useLens, deliver, confront, caseStars } from '../src/game.js';

const mk = (id, maxLevel, owner) => ({
  id, item: id, maxLevel, owner, letter: `m-${id}`, clues: ['a', 'b', 'c'],
  claimants: ['x', 'y', 'z'].map((name) => ({ name, statement: '…', caught: [] })),
});
const CASES = [mk('bir', 4, 1), mk('iki', 5, 0)];
CASES[0].claimants[0].caught = [1];
CASES[0].claimants[2].caught = [0, 1];
const part = (level) => ({ kind: 'part', level });
const lens = (level) => ({ kind: 'lens', level });
const withBoard = (cells, extra = {}) => {
  const s = { ...newGame(0), ...extra };
  s.board = s.board.map((_, i) => cells[i] ?? null);
  return s;
};
const tap = (s, r = 0, now = 0) => tapBox(s, CASES, now, () => r);
const seeded = (a) => () => {
  a = (a + 0x6d2b79f5) | 0;
  let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

test('yeni oyun: 35 boş göz, 60 enerji', () => {
  const s = newGame(5);
  assert.equal(s.board.length, 35);
  assert.ok(s.board.every((c) => c === null));
  assert.deepEqual(s.energy, { value: 60, at: 5 });
});
test('kutu 0.75 altında eşya parçası verir ve 1 enerji harcar', () => {
  const s = newGame(0);
  const r = tap(s, 0.74);
  assert.deepEqual(r.state.board[r.cell], part(1));
  assert.equal(r.state.energy.value, 59);
  assert.deepEqual(s, newGame(0)); // girdi değişmedi
});
test('kutu 0.75 ve üstünde büyüteç verir', () => {
  const r = tap(newGame(0), 0.75);
  assert.deepEqual(r.state.board[r.cell], lens(1));
});
test('tahta doluysa enerji gitmez', () => {
  const s = withBoard(Array(35).fill(part(1)));
  const r = tap(s);
  assert.equal(r.error, 'full');
  assert.deepEqual(r.state, s);
});
test('enerji yoksa parça çıkmaz', () => {
  const s = withBoard([], { energy: { value: 0, at: 0 } });
  const r = tap(s);
  assert.equal(r.error, 'energy');
  assert.deepEqual(r.state, s);
});
test('eşya tamamken yalnız büyüteç çıkar', () => {
  const r = tap(withBoard([part(4)]), 0);
  assert.equal(r.state.board[r.cell].kind, 'lens');
});
test('seviye 3 büyüteç varken yalnız parça çıkar', () => {
  const r = tap(withBoard([lens(3)]), 0.99);
  assert.equal(r.state.board[r.cell].kind, 'part');
});
test('büyüteç ipucu açılmışken yalnız parça çıkar', () => {
  const r = tap(withBoard([], { clues: [false, false, true] }), 0.99);
  assert.equal(r.state.board[r.cell].kind, 'part');
});
test('ikisine de gerek yoksa kutu kapalı', () => {
  const s = withBoard([part(4), lens(3)]);
  assert.deepEqual(tap(s), { state: s, error: 'ready' });
});
test('aynı iki parça birleşir', () => {
  const r = move(withBoard([part(1), part(1)]), CASES, 0, 1);
  assert.equal(r.merged, true);
  assert.equal(r.state.board[0], null);
  assert.deepEqual(r.state.board[1], part(2));
});
test('boş göze taşınır', () => {
  const r = move(withBoard([part(1)]), CASES, 0, 9);
  assert.equal(r.merged, false);
  assert.equal(r.state.board[0], null);
  assert.deepEqual(r.state.board[9], part(1));
});
test('farklı seviye ya da tür yer değiştirir', () => {
  assert.deepEqual(move(withBoard([part(1), part(2)]), CASES, 0, 1).state.board.slice(0, 2), [part(2), part(1)]);
  assert.deepEqual(move(withBoard([part(1), lens(1)]), CASES, 0, 1).state.board.slice(0, 2), [lens(1), part(1)]);
});
test('parça kendisiyle birleşmez', () => {
  const s = withBoard([part(1)]);
  assert.deepEqual(move(s, CASES, 0, 0), { state: s, merged: false });
});
test('son seviye çiftleri birleşmez', () => {
  assert.equal(move(withBoard([part(4), part(4)]), CASES, 0, 1).merged, false);
  assert.equal(move(withBoard([lens(3), lens(3)]), CASES, 0, 1).merged, false);
});
test('boş gözden ya da tahta dışına hamle durumu bozmaz', () => {
  const s = withBoard([part(1)]);
  assert.deepEqual(move(s, CASES, 5, 0).state, s);
  assert.deepEqual(move(s, CASES, 0, 35).state, s);
});
test('seviye 2 parça ilk ipucunu açar', () =>
  assert.deepEqual(move(withBoard([part(1), part(1)]), CASES, 0, 1).state.clues, [true, false, false]));
test('sondan bir önceki seviye ikinci ipucunu açar', () =>
  assert.deepEqual(
    move(withBoard([part(2), part(2)], { clues: [true, false, false] }), CASES, 0, 1).state.clues,
    [true, true, false]));
test('büyüteç birleştirmek ipucu açmaz', () =>
  assert.deepEqual(move(withBoard([lens(1), lens(1)]), CASES, 0, 1).state.clues, [false, false, false]));
test('seviye 3 büyüteç üçüncü ipucunu açar ve harcanır', () => {
  const r = useLens(withBoard([lens(3)]), 0);
  assert.deepEqual(r.state.clues, [false, false, true]);
  assert.equal(r.state.board[0], null);
});
test('ipucu açılınca kalan büyüteçler raftan kalkar', () => {
  const r = useLens(withBoard([lens(3), lens(1), part(2), lens(2)]), 0);
  assert.deepEqual(r.state.board.filter(Boolean), [part(2)]);
});
const ready = (extra) => withBoard([part(4)], { clues: [true, true, true], ...extra });
const ask = (s, who, clue) => confront(s, CASES, who, clue);
test('çelişen iz yalancıyı yakalar', () => {
  const r = ask(ready(), 0, 1);
  assert.equal(r.result, 'caught');
  assert.deepEqual(r.state.eliminated, [0]);
  assert.equal(r.state.mistakes, 0);
  assert.equal(ask(r.state, 0, 0).error, 'gone');
});
test('çelişmeyen iz bir yıldız götürür, tekrarı götürmez', () => {
  const r = ask(ready(), 0, 0);
  assert.equal(r.result, 'wrong');
  assert.equal(r.state.mistakes, 1);
  assert.deepEqual(r.state.eliminated, []);
  assert.deepEqual(ask(r.state, 0, 0), { state: r.state, error: 'tried' });
});
test('büyüteç izi sahibi doğrular, yalancıda ceza vermez', () => {
  assert.equal(ask(ready(), 1, 2).result, 'confirm');
  const soft = ask(ready(), 0, 2);
  assert.equal(soft.result, 'soft');
  assert.equal(soft.state.mistakes, 0);
});
test('sahibe yanlış iz göstermek yıldız götürür', () => assert.equal(ask(ready(), 1, 0).result, 'wrong'));
test('kapalı iz ya da yarım eşyayla sorgu olmaz', () => {
  assert.equal(ask(ready({ clues: [true, true, false] }), 0, 2).error, 'locked');
  assert.equal(ask(withBoard([part(3)], { clues: [true, true, true] }), 0, 1).error, 'not-ready');
});
test('kaç hata olursa olsun 1 yıldız kalır', () => {
  assert.equal(caseStars(ready({ mistakes: 5 })), 1);
  assert.equal(deliver(ready({ mistakes: 5 }), CASES, 1, 0).state.stars, 1);
});
test('küçük büyüteç kullanılamaz', () => {
  const s = withBoard([lens(2)]);
  assert.deepEqual(useLens(s, 0).state, s);
});
test('eşya tamamlanmadan teslim edilemez', () => {
  const s = withBoard([part(3)]);
  assert.deepEqual(deliver(s, CASES, 1, 0), { state: s, error: 'not-ready' });
});
test('doğru teslim yeni eşyaya geçirir ve ödül verir', () => {
  const s = withBoard([part(4), lens(2)], { clues: [true, true, true], energy: { value: 30, at: 0 } });
  const r = deliver(s, CASES, 1, 0);
  assert.equal(r.correct, true);
  assert.equal(r.state.caseIndex, 1);
  assert.ok(r.state.board.every((c) => c === null));
  assert.deepEqual(r.state.clues, [false, false, false]);
  assert.deepEqual(r.state.eliminated, []);
  assert.deepEqual(r.state.letters, ['bir']);
  assert.equal(r.state.energy.value, 50);
  assert.equal(r.state.stars, 3);
  assert.equal(r.state.mistakes, 0);
});
test('yanlış teslim kişiyi eler, enerji almaz, bir yıldız götürür', () => {
  const s = withBoard([part(4)]);
  const wrong = deliver(s, CASES, 0, 0);
  assert.equal(wrong.correct, false);
  assert.deepEqual(wrong.state.eliminated, [0]);
  assert.equal(wrong.state.energy.value, 60);
  assert.equal(deliver(wrong.state, CASES, 0, 0).error, 'eliminated');
  assert.equal(deliver(wrong.state, CASES, 1, 0).state.stars, 2);
});
test('ikinci dokunuş ödülü tekrarlamaz', () => {
  const once = deliver(withBoard([part(4)]), CASES, 1, 0).state;
  const twice = deliver(once, CASES, 1, 0);
  assert.equal(twice.error, 'not-ready');
  assert.deepEqual(twice.state.letters, ['bir']);
});
test('son eşyadan sonra bölüm biter', () => {
  const r = deliver(withBoard([part(5)], { caseIndex: 1, letters: ['bir'] }), CASES, 0, 0);
  assert.equal(r.state.done, true);
  assert.deepEqual(r.state.letters, ['bir', 'iki']);
  assert.equal(deliver(r.state, CASES, 0, 0).error, 'done');
  assert.equal(tap(r.state).error, 'ready');
});
test('200 oyunun hepsi tıkanmadan biter', () => {
  const chapter = [4, 4, 5, 5, 5, 6, 6, 6, 6, 6].map((m, i) => mk(`v${i}`, m, i % 3));
  for (let seed = 1; seed <= 200; seed++) {
    const rng = seeded(seed);
    let s = newGame(0);
    let steps = 0;
    while (!s.done) {
      assert.ok(++steps < 5000, `oyun ${seed} bitmedi`);
      const c = chapter[s.caseIndex];
      const pair = s.board.flatMap((a, i) => {
        const j = s.board.findIndex((b, k) => k > i && a && b && a.kind === b.kind && a.level === b.level);
        return j > 0 ? [[i, j]] : [];
      }).find(([i]) => s.board[i].level < (s.board[i].kind === 'lens' ? 3 : c.maxLevel));
      const big = s.board.findIndex((x) => x?.kind === 'lens' && x.level === 3);
      if (pair) s = move(s, chapter, ...pair).state;
      else if (big >= 0) s = useLens(s, big).state;
      else if (s.clues[2] && s.board.some((x) => x?.kind === 'part' && x.level === c.maxLevel))
        s = deliver(s, chapter, c.owner, 0).state;
      else {
        const r = tapBox({ ...s, energy: { value: 60, at: 0 } }, chapter, 0, rng);
        assert.equal(r.error, undefined);
        s = r.state;
      }
    }
    assert.equal(s.stars, 30);
  }
});
