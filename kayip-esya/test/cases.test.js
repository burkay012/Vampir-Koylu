import test from 'node:test';
import assert from 'node:assert/strict';
import { CASES } from '../src/cases.js';

test('eşya sırası, seviyeler ve sahipler tasarımdaki gibi', () => {
  assert.deepEqual(CASES.map((c) => [c.item, c.maxLevel, c.claimants[c.owner].name]), [
    ['Şemsiye', 4, 'Emekli öğretmen Suna'],
    ['Cep saati', 4, 'Makinist Rıza'],
    ['Oyuncak ayı', 5, 'Terzi Meral'],
    ['Fotoğraf makinesi', 5, 'Balıkçı Temel'],
    ['Müzik kutusu', 5, 'Saatçi Agop'],
    ['Bavul', 6, 'Tiyatrocu Leyla'],
    ['Gözlük', 6, 'Postacı Halil'],
    ['Fener', 6, 'Fener bekçisi Yusuf'],
    ['Daktilo', 6, 'Gazeteci Nermin'],
    ['Pusula', 6, 'Elif'],
  ]);
});
test('her vaka eksiksiz', () => {
  assert.equal(new Set(CASES.map((c) => c.id)).size, 10);
  for (const c of CASES) {
    assert.equal(c.clues.length, 3);
    assert.equal(new Set(c.claimants.map((p) => p.name)).size, 3);
    for (const t of [...c.clues, c.letter, c.thanks, ...c.claimants.flatMap((p) => [p.name, p.statement])])
      assert.ok(t?.trim(), c.id);
  }
});
test('doğru cevap hep aynı sırada değil', () => {
  for (const i of [0, 1, 2]) assert.ok(CASES.filter((c) => c.owner === i).length >= 2);
});
test('ipuçları kimsenin adını vermez', () => {
  for (const c of CASES)
    for (const p of c.claimants)
      for (const clue of c.clues) assert.ok(!clue.includes(p.name.split(' ').at(-1)), `${c.id}: ${clue}`);
});
test('her yalancı büyüteçsiz de yakalanabilir, sahip hiç yakalanmaz', () => {
  for (const c of CASES)
    c.claimants.forEach((p, i) => {
      if (i === c.owner) return assert.deepEqual(p.caught, [], c.id);
      assert.ok(p.caught.some((k) => k < 2), `${c.id}: ${p.name}`);
      assert.ok(p.confess?.trim(), `${c.id}: ${p.name}`);
    });
});
test('sözüyle açıkça çelişen iz yıldız götürmez', () => {
  const caught = (id, name) => CASES.find((c) => c.id === id).claimants.find((p) => p.name === name).caught;
  assert.deepEqual(caught('fener', 'Madenci Bekir'), [0, 1, 2]);
  assert.deepEqual(caught('semsiye', 'Şoför Kenan'), [0, 1, 2]);
});
