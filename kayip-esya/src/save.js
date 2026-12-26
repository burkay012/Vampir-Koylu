import { newGame, CELLS, LENS_MAX } from './game.js';
import { CASES } from './cases.js';

export const KEY = 'kayip-esya-v1';

const int = (n, min, max = Infinity) => Number.isInteger(n) && n >= min && n <= max;

function valid(s) {
  if (!int(s?.caseIndex, 0, CASES.length - 1)) return false;
  const c = CASES[s.caseIndex];
  const piece = (p) =>
    p === null || (p?.kind === 'part' && int(p.level, 1, c.maxLevel)) || (p?.kind === 'lens' && int(p.level, 1, LENS_MAX));
  return (
    Array.isArray(s.board) && s.board.length === CELLS && s.board.every(piece) &&
    int(s.energy?.value, 0) && Number.isFinite(s.energy.at) &&
    Array.isArray(s.clues) && s.clues.length === 3 && s.clues.every((x) => typeof x === 'boolean') &&
    Array.isArray(s.eliminated) && s.eliminated.every((i) => int(i, 0, 2) && i !== c.owner) &&
    Array.isArray(s.tried) && s.tried.every((k) => /^[0-2]-[0-2]$/.test(k)) && int(s.mistakes, 0) &&
    Array.isArray(s.letters) && s.letters.every((id) => CASES.some((k) => k.id === id)) &&
    int(s.stars, 0) && typeof s.done === 'boolean'
  );
}

// İlk sürümde yalnız hatasız teslim 1 yıldız verirdi, sorgu yoktu. Şimdi hatasız 3, hatalı en az 1.
const upgrade = (s) =>
  s && s.mistakes === undefined ? { ...s, tried: [], mistakes: s.eliminated?.length ?? 0, stars: 2 * s.stars + (s.letters?.length ?? 0) } : s;

export function load(storage, now) {
  try {
    const s = upgrade(JSON.parse(storage.getItem(KEY)));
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
