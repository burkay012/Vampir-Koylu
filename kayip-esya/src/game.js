import { MAX, spend, grant } from './energy.js';

export const CELLS = 35;
export const LENS_MAX = 3;
export const REWARD = 20;
const PART_CHANCE = 0.75;

const put = (arr, i, v) => arr.map((x, k) => (k === i ? v : x)); // Array.with eski WebView'larda yok
const emptyBoard = () => Array(CELLS).fill(null);
const freshCase = () => ({ board: emptyBoard(), clues: [false, false, false], eliminated: [], tried: [], mistakes: 0 });

export function newGame(now) {
  return { caseIndex: 0, ...freshCase(), energy: { value: MAX, at: now }, stars: 0, letters: [], done: false };
}

const has = (state, kind, level) => state.board.some((c) => c?.kind === kind && c.level === level);

export const isComplete = (state, cases) => has(state, 'part', cases[state.caseIndex].maxLevel);

/** Kutudan şu an hangi türler çıkabilir? */
export function boxKinds(state, cases) {
  if (state.done) return [];
  const kinds = [];
  if (!isComplete(state, cases)) kinds.push('part');
  if (!state.clues[2] && !has(state, 'lens', LENS_MAX)) kinds.push('lens');
  return kinds;
}

export function tapBox(state, cases, now, rng) {
  const kinds = boxKinds(state, cases);
  if (!kinds.length) return { state, error: 'ready' };
  const empty = state.board.flatMap((c, i) => (c ? [] : [i]));
  if (!empty.length) return { state, error: 'full' };
  const energy = spend(state.energy, 1, now);
  if (!energy) return { state, error: 'energy' };

  const kind = kinds.length === 1 ? kinds[0] : rng() < PART_CHANCE ? 'part' : 'lens';
  const cell = empty[Math.floor(rng() * empty.length)];
  const board = put(state.board, cell, { kind, level: 1 });
  return { state: { ...state, board, energy }, cell };
}

export function move(state, cases, from, to) {
  const a = state.board[from];
  if (!a || from === to || !(to >= 0 && to < CELLS)) return { state, merged: false };
  const b = state.board[to];
  const { maxLevel } = cases[state.caseIndex];
  const top = a.kind === 'lens' ? LENS_MAX : maxLevel;
  if (!b || a.kind !== b.kind || a.level !== b.level || a.level >= top)
    return { state: { ...state, board: put(put(state.board, from, b), to, a) }, merged: false };

  const level = a.level + 1;
  const board = put(put(state.board, from, null), to, { kind: a.kind, level });
  const clues = [...state.clues];
  if (a.kind === 'part') {
    if (level >= 2) clues[0] = true;
    if (level >= maxLevel - 1) clues[1] = true;
  }
  return { state: { ...state, board, clues }, merged: true };
}

export function useLens(state, cell) {
  const c = state.board[cell];
  if (c?.kind !== 'lens' || c.level !== LENS_MAX || state.clues[2]) return { state };
  const board = state.board.map((p) => (p?.kind === 'lens' ? null : p)); // artık işe yaramazlar
  return { state: { ...state, board, clues: put(state.clues, 2, true) } };
}

export const caseStars = (state) => Math.max(1, 3 - state.mistakes);

/** Kişiye bir iz gösterir. */
export function confront(state, cases, person, clue) {
  if (state.done || !isComplete(state, cases)) return { state, error: 'not-ready' };
  if (state.eliminated.includes(person)) return { state, error: 'gone' };
  if (!state.clues[clue]) return { state, error: 'locked' };
  const key = `${person}-${clue}`;
  if (state.tried.includes(key)) return { state, error: 'tried' };

  const c = cases[state.caseIndex];
  const next = { ...state, tried: [...state.tried, key] };
  if (c.claimants[person].caught.includes(clue))
    return { state: { ...next, eliminated: [...state.eliminated, person] }, result: 'caught' };
  if (clue === 2) return { state: next, result: person === c.owner ? 'confirm' : 'soft' };
  return { state: { ...next, mistakes: state.mistakes + 1 }, result: 'wrong' };
}

export function deliver(state, cases, claimant, now) {
  if (state.done) return { state, error: 'done' };
  if (!isComplete(state, cases)) return { state, error: 'not-ready' };
  if (state.eliminated.includes(claimant)) return { state, error: 'eliminated' };

  const c = cases[state.caseIndex];
  if (claimant !== c.owner)
    return { state: { ...state, eliminated: [...state.eliminated, claimant], mistakes: state.mistakes + 1 }, correct: false };

  const last = state.caseIndex === cases.length - 1;
  return {
    correct: true,
    state: {
      ...state,
      ...freshCase(),
      caseIndex: last ? state.caseIndex : state.caseIndex + 1,
      energy: grant(state.energy, REWARD, now),
      stars: state.stars + caseStars(state),
      letters: [...state.letters, c.id],
      done: last,
    },
  };
}
