export const MAX = 60;
export const REGEN_MS = 120000;

export function refill(e, now) {
  if (e.value >= MAX || now < e.at) return { value: e.value, at: now };
  const gained = Math.floor((now - e.at) / REGEN_MS);
  const value = Math.min(MAX, e.value + gained);
  return { value, at: value === MAX ? now : e.at + gained * REGEN_MS };
}

export function spend(e, n, now) {
  const r = refill(e, now);
  return r.value < n ? null : { value: r.value - n, at: r.at };
}

export function grant(e, n, now) {
  const r = refill(e, now);
  return { value: r.value + n, at: r.at };
}

export function msToNext(e, now) {
  const r = refill(e, now);
  return r.value >= MAX ? 0 : REGEN_MS - (now - r.at);
}
