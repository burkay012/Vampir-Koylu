import { newGame, CELLS, LENS_MAX } from './game.js';
import { CASES } from './cases.js';

export const KEY = 'kayip-esya-v1';

const int = (n, min, max = Infinity) => Number.isInteger(n) && n >= min && n <= max;

function valid(s) {
  const c = CASES[s?.caseIndex];
  if (!c) return false;
  const piece = (p) =>
    p === null || (p?.kind === 'part' && int(p.level, 1, c.maxLevel)) || (p?.kind === 'lens' && int(p.level, 1, LENS_MAX));
  return (
    Array.isArray(s.board) && s.board.length === CELLS && s.board.every(piece) &&
    int(s.energy?.value, 0) && Number.isFinite(s.energy.at) &&
    Array.isArray(s.clues) && s.clues.length === 3 && s.clues.every((x) => typeof x === 'boolean') &&
    Array.isArray(s.eliminated) && s.eliminated.every((i) => int(i, 0, 2)) &&
    Array.isArray(s.letters) && s.letters.every((id) => CASES.some((k) => k.id === id)) &&
    int(s.stars, 0) && typeof s.done === 'boolean'
  );
}

export function load(storage, now) {
  try {
    const s = JSON.parse(storage.getItem(KEY));
    if (valid(s)) return s;
  } catch {
    // bozuk ya da erişilemeyen kayıt: aşağıda yeni oyun
  }
  return newGame(now);
}

export function save(storage, state) {
  try {
    storage.setItem(KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}
