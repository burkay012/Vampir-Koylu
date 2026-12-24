// Çizim araçları, karakterler ve eşyalar
export const W = 1920, H = 1080, TAU = Math.PI * 2;
export const C = { ink: '#0a101c', night: '#101a2e', navy: '#1a2842', slate: '#33456a', mist: '#7d8fb0', paper: '#eadfc6', amber: '#f4a63a', glow: '#ffcf7a', red: '#b8433a', teal: '#2c5a63' };
export const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const ease = x => { x = cl(x); return x * x * (3 - 2 * x); };
export const lerp = (a, b, k) => a + (b - a) * k;
export const rnd = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export function at(c, x, y, s, r, f) { c.save(); c.translate(x, y); if (r) c.rotate(r); if (Array.isArray(s)) c.scale(...s); else c.scale(s, s); f(); c.restore(); }
export function poly(c, p, fill) { c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); } }
export function path(c, d, fill, stroke, lw = 4) { c.beginPath(); d(c); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.lineCap = c.lineJoin = 'round'; c.stroke(); } }
export const el = (c, x, y, rx, ry, fill, stroke, lw) => path(c, q => q.ellipse(x, y, rx, ry, 0, 0, TAU), fill, stroke, lw);
export const rr = (c, x, y, w, h, r, fill, stroke, lw) => path(c, q => q.roundRect(x, y, w, h, r), fill, stroke, lw);
export const rect = (c, x, y, w, h, f) => { c.fillStyle = f; c.fillRect(x, y, w, h); };
export const line = (c, pts, col, lw = 4) => path(c, q => pts.forEach(([x, y], i) => i ? q.lineTo(x, y) : q.moveTo(x, y)), null, col, lw);
export function grad(c, y0, y1, ...cs) { const g = c.createLinearGradient(0, y0, 0, y1); cs.forEach((k, i) => g.addColorStop(i / (cs.length - 1), k)); return g; }
export function glow(c, x, y, r, rgb, a) { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(.4, `rgba(${rgb},${a * .35})`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); }
let DICT = null; export const setDict = d => { DICT = d; };   // ekran yazılarının çevirisi
export const tx = s => !DICT ? s : s in DICT ? DICT[s] : s.replace(/ PM$/, '');
export function text(c, s, x, y, size, col, { font = 'Elite', align = 'center', a = 1 } = {}) { c.save(); c.globalAlpha *= a; s = tx(s); c.font = `${size}px ${font}, ${font}X`; c.textAlign = align; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(s, x, y); c.restore(); }

export function clock(c, x, y, r, h, m, { broken = 0, sec = null, face = C.paper, rim = '#5b3b24' } = {}) {
  at(c, x, y, r / 100, 0, () => {
    el(c, 0, 0, 112, 112, '#2f1d12'); el(c, 0, 0, 108, 108, rim); el(c, 0, 0, 94, 94, face);
    for (let i = 0; i < 60; i++) { const a = i / 60 * TAU, b = i % 5 == 0; line(c, [[Math.sin(a) * 88, -Math.cos(a) * 88], [Math.sin(a) * (b ? 78 : 84), -Math.cos(a) * (b ? 78 : 84)]], '#3a2c1f', b ? 3.5 : 1.2); }
    for (let i = 1; i <= 12; i++) { const a = i / 12 * TAU; text(c, String(i), Math.sin(a) * 65, -Math.cos(a) * 65 + 2, 19, '#2a2019', { font: 'Playfair' }); }
    const hand = (a, l, w, col) => { c.save(); c.rotate(a); path(c, q => { q.moveTo(-w, 12); q.lineTo(0, -l); q.lineTo(w, 12); q.closePath(); }, col); c.restore(); };
    hand((h % 12 + m / 60) / 12 * TAU, 44, 5, '#1b1512'); hand(m / 60 * TAU, 74, 3.6, '#1b1512');
    if (sec != null) hand(sec / 60 * TAU, 80, 1.4, C.red);
    el(c, 0, 0, 5, 5, '#1b1512');
    path(c, q => { q.arc(0, 0, 90, -2.6, -1.7); }, null, 'rgba(255,255,255,.35)', 6);
    if (broken) { const o = [18, -14]; for (let i = 0; i < 9; i++) { const a = i * .7 + rnd(i) * .4, L = 70 + rnd(i + 5) * 30; let p = [o]; for (let k = 1; k <= 3; k++) { const q = [o[0] + Math.cos(a + (rnd(i * 7 + k) - .5) * .3) * L * k / 3, o[1] + Math.sin(a + (rnd(i * 3 + k) - .5) * .3) * L * k / 3]; const d = Math.hypot(...q); p.push(d > 92 ? q.map(v => v * 92 / d) : q); } line(c, p, 'rgba(40,40,50,.75)', 1.6); } poly(c, [[18, -14], [56, -46], [66, -8]], 'rgba(30,28,30,.55)'); }
  });
}
export function candle(c, x, y, s, t, lit = 1, lean = 0) {
  at(c, x, y, s, 0, () => {
    el(c, 0, 4, 62, 16, '#6d5530'); el(c, 0, 0, 56, 13, '#a8854a');
    rr(c, -19, -74, 38, 76, 6, '#efe3c5'); rect(c, 6, -70, 13, 70, 'rgba(120,90,50,.25)');
    path(c, q => { q.moveTo(-19, -70); q.quadraticCurveTo(-26, -40, -21, -22); q.quadraticCurveTo(-14, -30, -12, -70); }, '#fff5da'); el(c, 0, -74, 19, 6, '#d9c79c');
    line(c, [[0, -74], [1, -88]], '#2a2019', 3);
    if (lit) { const f = 1 + .08 * Math.sin(t * 13) + .06 * Math.sin(t * 23); glow(c, 0, -110, 220 * f, '255,180,80', .5 * lit); path(c, q => { q.moveTo(0, -84); q.bezierCurveTo(-20, -100, -8, -120 * f, 3 * Math.sin(t * 5), -146 * f); q.bezierCurveTo(10, -120, 20, -102, 0, -84); }, C.amber); path(c, q => { q.moveTo(0, -86); q.bezierCurveTo(-9, -98, -3, -110, 0, -122 * f); q.bezierCurveTo(6, -108, 9, -98, 0, -86); }, '#fff3c4'); }
  });
}
export function footprint(c, x, y, s, r, a, col = '18,28,46') { at(c, x, y, s, r, () => { c.fillStyle = `rgba(${col},${a})`; c.beginPath(); c.ellipse(0, -18, 15, 27, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(0, 27, 11, 13, 0, 0, TAU); c.fill(); c.strokeStyle = `rgba(255,255,255,${a * .22})`; c.lineWidth = 2; for (let i = -2; i < 3; i++) { c.beginPath(); c.moveTo(-10, -18 + i * 9); c.lineTo(10, -18 + i * 9); c.stroke(); } }); }

export const NAMES = { CRAKE: 'CRAKE', FINCH: 'FINCH', MARIAN: 'MARIAN', MARSH: 'MARSH', ELSIE: 'ELSIE', THORNE: 'DR THORNE' };
export const TINT = { CRAKE: '#8fd0d6', FINCH: '#9fbcf5', MARIAN: '#f2b457', MARSH: '#a9c4c9', ELSIE: '#d3b3e6', THORNE: '#e98b7e' };
const P = {
  CRAKE: { skin: '#d9ab8a', sh: '#a87a62', hair: '#9aa3ae', coat: '#24505a', coat2: '#1a3c45', jaw: 58, brow: '#6f7681', eye: '#3d6e78', lip: '#a05a50', age: 1 },
  FINCH: { skin: '#eebd98', sh: '#c08a6b', hair: '#b5622f', coat: '#22315a', coat2: '#182444', jaw: 64, brow: '#96501f', eye: '#4b7a4a', lip: '#b8695a', wide: 1.05 },
  MARIAN: { skin: '#e8b592', sh: '#b78268', hair: '#7a3320', coat: '#c08a2e', coat2: '#94681f', jaw: 54, brow: '#5d2818', eye: '#5a4326', lip: '#b0453f' },
  MARSH: { skin: '#c98f6d', sh: '#95624a', hair: '#e2e2dc', coat: '#1f3a55', coat2: '#162b41', jaw: 74, brow: '#e2e2dc', eye: '#3a6a8c', lip: '#93503f', age: 1, wide: 1.12 },
  ELSIE: { skin: '#e3b698', sh: '#b28872', hair: '#bfc0c6', coat: '#7a6392', coat2: '#5f4c74', jaw: 60, brow: '#8f9098', eye: '#5b6a83', lip: '#a8625c', age: 1 },
  THORNE: { skin: '#dcb59a', sh: '#a67f6b', hair: '#231f25', coat: '#4a2730', coat2: '#351a22', jaw: 60, brow: '#231f25', eye: '#3c3230', lip: '#9b5a50' },
};
// Yarım boy karakter. mouth 0..1; emo: calm|worry|angry|smug|sad|shock
export function person(c, who, x, y, s, t, { mouth = 0, look = 0, emo = 'calm', arm = 0, flip = 1, dark = 0 } = {}) {
  const p = P[who], id = who.charCodeAt(0) + who.length, wd = p.wide || 1;
  const br = Math.sin(t * 1.7 + id) * 4, talk = cl(mouth * 1.6), nod = Math.sin(t * 2.3 + id) * .018 + Math.sin(t * 6.1) * .02 * talk;
  const bl = (t * .31 + rnd(id)) % 1 < .035 || ((t * .31 + rnd(id)) % 1 > .5 && (t * .31 + rnd(id)) % 1 < .53) ? .08 : 1;
  at(c, x, y, [s * flip, s], 0, () => {
    // gövde
    c.save(); c.translate(0, br);
    if (who == 'MARIAN') path(c, q => { q.moveTo(-95, -60); q.bezierCurveTo(-150, 60, -140, 190, -105, 250); q.lineTo(105, 250); q.bezierCurveTo(145, 190, 150, 60, 95, -60); }, '#5f2617');
    path(c, q => { q.moveTo(-215 * wd, 640); q.bezierCurveTo(-245 * wd, 330, -225 * wd, 215, -120 * wd, 182); q.lineTo(-48, 145); q.lineTo(48, 145); q.lineTo(120 * wd, 182); q.bezierCurveTo(225 * wd, 215, 245 * wd, 330, 215 * wd, 640); q.closePath(); }, p.coat);
    path(c, q => { q.moveTo(-215 * wd, 640); q.bezierCurveTo(-245 * wd, 330, -225 * wd, 215, -120 * wd, 182); q.lineTo(-90, 170); q.bezierCurveTo(-150, 330, -140, 480, -120, 640); q.closePath(); }, p.coat2);
    path(c, q => { q.moveTo(-42, 70); q.lineTo(-46, 168); q.quadraticCurveTo(0, 205, 46, 168); q.lineTo(42, 70); }, p.sh);
    if (who == 'CRAKE') { path(c, q => { q.moveTo(-52, 150); q.quadraticCurveTo(0, 215, 52, 150); q.lineTo(60, 185); q.quadraticCurveTo(0, 250, -60, 185); }, C.amber); poly(c, [[-20, 205], [22, 205], [34, 330], [-4, 345]], '#d98c25'); poly(c, [[-60, 118], [-150, 180], [-95, 300], [-38, 215]], p.coat2); poly(c, [[60, 118], [150, 180], [95, 300], [38, 215]], '#2d626d'); for (const y of [360, 440, 520]) { el(c, -38, y, 9, 9, '#14272c'); el(c, 38, y, 9, 9, '#14272c'); } }
    if (who == 'FINCH') { poly(c, [[-46, 150], [0, 215], [-62, 232]], '#dfe6f2'); poly(c, [[46, 150], [0, 215], [62, 232]], '#dfe6f2'); poly(c, [[-13, 200], [13, 200], [20, 400], [0, 425], [-20, 400]], '#10182e'); for (const sx of [-1, 1]) { rr(c, sx * 160 - 40, 196, 80, 20, 8, '#10182e'); rr(c, sx * 120 - 34, 300, 68, 60, 6, null, '#10182e', 4); } el(c, 120, 285, 13, 13, '#cfd6e4'); }
    if (who == 'MARIAN') { poly(c, [[-48, 148], [48, 148], [0, 290]], '#20302f'); poly(c, [[-52, 142], [-130, 190], [-70, 320], [0, 300]], '#a8782a'); poly(c, [[52, 142], [130, 190], [70, 320], [0, 300]], '#d49d3e'); el(c, 0, 205, 8, 10, C.glow); }
    if (who == 'MARSH') { rr(c, -62, 118, 124, 70, 24, '#284a6b'); for (let i = -5; i < 6; i++) line(c, [[i * 11, 126], [i * 11, 180]], '#1b3550', 3); for (let i = 0; i < 5; i++) line(c, [[-150, 260 + i * 70], [150, 260 + i * 70]], 'rgba(10,20,34,.35)', 5); }
    if (who == 'ELSIE') { poly(c, [[-48, 150], [48, 150], [22, 420], [-22, 420]], '#ece4da'); path(c, q => { q.moveTo(-48, 148); q.quadraticCurveTo(-10, 180, 0, 205); q.quadraticCurveTo(-50, 220, -78, 190); }, '#fff'); path(c, q => { q.moveTo(48, 148); q.quadraticCurveTo(10, 180, 0, 205); q.quadraticCurveTo(50, 220, 78, 190); }, '#fff'); el(c, 0, 208, 12, 14, '#4d8a7a'); for (const y of [290, 360, 430]) el(c, 34, y, 7, 7, '#473759'); }
    if (who == 'THORNE') { poly(c, [[-48, 148], [48, 148], [40, 420], [-40, 420]], '#eee9e0'); poly(c, [[-46, 230], [46, 230], [52, 640], [-52, 640]], '#7a6a45'); poly(c, [[-52, 142], [-120, 200], [-52, 440]], '#351a22'); poly(c, [[52, 142], [120, 200], [52, 440]], '#5b323c'); poly(c, [[0, 182], [-44, 160], [-44, 206]], C.red); poly(c, [[0, 182], [44, 160], [44, 206]], C.red); el(c, 0, 183, 10, 11, '#8d2f29'); poly(c, [[95, 330], [150, 322], [140, 300], [122, 315], [108, 298]], '#eee9e0'); }
    // kol hareketi
    const g = Math.max(arm, cl(talk * .9) * ease(.5 + .5 * Math.sin(t * .9 + id)));
    if (g > .02) { const hx = 175 + 20 * Math.sin(t * 2.1), hy = 560 - 250 * g + 14 * Math.sin(t * 3.7); path(c, q => { q.moveTo(208 * wd, 300); q.quadraticCurveTo(275 * wd, 470, hx + 10, hy + 40); }, null, p.coat2, 84); path(c, q => { q.moveTo(208 * wd, 300); q.quadraticCurveTo(275 * wd, 470, hx + 10, hy + 40); }, null, p.coat, 74); line(c, [[hx + 14, hy + 52], [hx + 6, hy + 34]], p.coat2, 70); el(c, hx, hy, 32, 36, p.skin); for (let i = 0; i < 4; i++) line(c, [[hx - 18 + i * 12, hy - 18], [hx - 26 + i * 15, hy - 54 - (i == 1 || i == 2 ? 8 : 0)]], p.skin, 14); line(c, [[hx - 24, hy + 6], [hx - 48, hy - 14]], p.skin, 14); }
    c.restore();
    // baş
    c.save(); c.translate(0, 100 + br * .6); c.rotate(nod); c.translate(0, -100 - talk * 3); const L = look * 9;
    if (who == 'CRAKE') path(c, q => { q.moveTo(-100, 78); q.bezierCurveTo(-135, -60, -90, -132, 0, -134); q.bezierCurveTo(90, -132, 135, -60, 100, 78); q.quadraticCurveTo(80, 92, 62, 70); q.lineTo(-62, 70); q.quadraticCurveTo(-80, 92, -100, 78); }, '#7f8894');
    if (who == 'ELSIE') { el(c, 0, -138, 44, 38, '#a7a8b0'); path(c, q => { q.arc(0, -138, 26, .3, 3.6); }, null, '#8a8b94', 5); }
    for (const sx of [-1, 1]) el(c, sx * 86 * wd, 8, who == 'FINCH' ? 22 : 15, who == 'FINCH' ? 27 : 21, sx < 0 ? p.sh : p.skin);
    const face = q => { q.moveTo(-84 * wd, -30); q.bezierCurveTo(-88 * wd, -118, 88 * wd, -118, 84 * wd, -30); q.bezierCurveTo(88 * wd, 40, p.jaw + 12, 84, p.jaw * .45, 108); q.quadraticCurveTo(0, 118, -p.jaw * .45, 108); q.bezierCurveTo(-p.jaw - 12, 84, -88 * wd, 40, -84 * wd, -30); };
    path(c, face, p.skin); c.save(); c.beginPath(); face(c); c.clip(); c.fillStyle = p.sh; c.globalAlpha = .55; c.beginPath(); c.moveTo(-120, -130); c.lineTo(-34, -130); c.quadraticCurveTo(-64, 0, -22, 130); c.lineTo(-120, 130); c.fill(); c.globalAlpha = .5; glow(c, 60, 30, 60, '220,110,90', .35); c.restore();
    if (who == 'FINCH') for (let i = 0; i < 10; i++) el(c, (i < 5 ? -1 : 1) * (32 + rnd(i) * 32), 24 + rnd(i + 20) * 20, 2.6, 2.6, 'rgba(170,90,50,.55)');
    if (p.age) { for (const sx of [-1, 1]) { path(c, q => { q.moveTo(sx * 28 + L, 40); q.quadraticCurveTo(sx * 46 + L, 58, sx * 42 + L, 74); }, null, p.sh, 3); path(c, q => { q.arc(sx * 37 + L, 6, 25, .6, 2.4); }, null, p.sh, 2.5); } }
    // gözler ve kaşlar
    const B = { calm: [0, 0], worry: [-9, 4], angry: [11, -3], smug: [3, 5], sad: [-11, 2], shock: [-3, 16] }[emo], big = emo == 'shock' ? 1.25 : emo == 'smug' ? .72 : 1;
    for (const sx of [-1, 1]) { const ex = sx * 37 + L; c.save(); c.translate(ex, -4); c.scale(1, bl * big); el(c, 0, 0, 21, 15, '#fbf6ea'); el(c, look * 9, 1, 9.5, 11, p.eye); el(c, look * 9, 1, 5, 6, '#120e0e'); el(c, look * 9 + 3, -3, 2.6, 3, '#fff'); path(c, q => { q.ellipse(0, 0, 21, 15, 0, Math.PI, TAU); }, null, '#2a1a18', 4.5); c.restore();
      if (who == 'MARIAN' || who == 'ELSIE') line(c, [[ex + sx * 20, -10], [ex + sx * 29, -18]], '#2a1a18', 4);
      const by = -40 - B[1] - talk * 3; path(c, q => { q.moveTo(ex - sx * 22, by + B[0]); q.quadraticCurveTo(ex, by - 9, ex + sx * 25, by + 5 - B[0] * .4); }, null, p.brow, who == 'MARSH' ? 14 : who == 'THORNE' ? 9 : 7); }
    path(c, q => { q.moveTo(2 + L, 0); q.quadraticCurveTo(who == 'MARSH' ? 26 + L : 17 + L, 34, 13 + L, 38); q.quadraticCurveTo(2 + L, 46, -11 + L, 38); }, null, p.sh, 6);
    if (who == 'MARSH') { el(c, 3 + L, 33, 19, 15, '#c17a5c'); path(c, q => { q.moveTo(-94, 12); q.bezierCurveTo(-104, 110, -66, 178, 0, 184); q.bezierCurveTo(66, 178, 104, 110, 94, 12); q.bezierCurveTo(74, 52, 46, 50, 0, 48); q.bezierCurveTo(-46, 50, -74, 52, -94, 12); }, p.hair); path(c, q => { q.moveTo(-94, 12); q.bezierCurveTo(-104, 110, -66, 178, 0, 184); q.bezierCurveTo(-42, 140, -54, 90, -46, 50); q.bezierCurveTo(-70, 50, -80, 42, -94, 12); }, '#bcbdb9'); }
    // ağız
    const my = 74, mw = 24 + 5 * talk, mh = mouth * 25, mx = L * .8, sm = emo == 'smug' ? -9 : emo == 'calm' ? -2 : 5;
    if (mh > 2.2) { path(c, q => { q.moveTo(mx - mw, my); q.quadraticCurveTo(mx, my - 9, mx + mw, my); q.quadraticCurveTo(mx + mw * .7, my + mh * 1.5, mx, my + mh * 1.55); q.quadraticCurveTo(mx - mw * .7, my + mh * 1.5, mx - mw, my); }, '#4a1a1c'); if (mh > 5) { rr(c, mx - mw * .62, my - 3, mw * 1.24, 6, 3, '#f5eee0'); el(c, mx, my + mh * 1.15, mw * .5, mh * .32, '#b8534f'); } path(c, q => { q.moveTo(mx - mw, my); q.quadraticCurveTo(mx, my - 9, mx + mw, my); }, null, p.lip, 5); }
    else path(c, q => { q.moveTo(mx - 24, my + sm * .4); q.quadraticCurveTo(mx, my - sm, mx + 24, my + sm * .4 + (emo == 'smug' ? -8 : 0)); }, null, p.lip, 6);
    if (who == 'THORNE') { path(c, q => { q.moveTo(mx, 54); q.quadraticCurveTo(mx + 26, 50, mx + 42, 66); q.quadraticCurveTo(mx + 18, 68, mx, 63); q.quadraticCurveTo(mx - 18, 68, mx - 42, 66); q.quadraticCurveTo(mx - 26, 50, mx, 54); }, p.hair); }
    if (who == 'MARSH') path(c, q => { q.moveTo(mx - 44, 70); q.quadraticCurveTo(mx, 40, mx + 44, 70); q.quadraticCurveTo(mx, 62, mx - 44, 70); }, '#f2f2ec');
    // saç ve şapka
    if (who == 'CRAKE') { path(c, q => { q.moveTo(-98, 62); q.bezierCurveTo(-116, -60, -84, -124, 10, -124); q.bezierCurveTo(-20, -96, -62, -70, -74, -20); q.quadraticCurveTo(-74, 30, -98, 62); }, p.hair); path(c, q => { q.moveTo(98, 62); q.bezierCurveTo(120, -60, 84, -128, 0, -124); q.bezierCurveTo(30, -92, 66, -72, 76, -20); q.quadraticCurveTo(76, 30, 98, 62); }, '#b3bbc5'); path(c, q => { q.moveTo(20, -120); q.bezierCurveTo(50, -100, 74, -80, 84, -30); }, null, '#d5dae1', 5); }
    if (who == 'FINCH') { for (let i = 0; i < 6; i++) poly(c, [[-88 + i * 6, -30 + i], [-92 + i * 4, -70], [-60 + i * 8, -62]], p.hair); poly(c, [[88, -28], [92, -70], [58, -62]], p.hair); path(c, q => { q.moveTo(-104, -62); q.bezierCurveTo(-140, -150, 140, -150, 104, -62); q.closePath(); }, '#1b2850'); rect(c, -101, -84, 202, 26, '#0e152b'); for (let i = 0; i < 12; i++) rect(c, -100 + i * 17, i % 2 ? -84 : -71, 17, 13, '#e6eaf2'); path(c, q => { q.moveTo(-98, -60); q.quadraticCurveTo(0, -24, 98, -60); q.quadraticCurveTo(0, -78, -98, -60); }, '#080c18'); el(c, 0, -104, 15, 17, '#cfd6e4'); el(c, 0, -104, 7, 8, '#7f8aa3'); }
    if (who == 'MARIAN') { path(c, q => { q.moveTo(24, -122); q.bezierCurveTo(-90, -138, -122, -40, -112, 60); q.bezierCurveTo(-120, 130, -90, 150, -84, 170); q.bezierCurveTo(-66, 90, -88, 30, -76, -20); q.bezierCurveTo(-40, -40, 6, -70, 24, -122); }, p.hair); path(c, q => { q.moveTo(10, -122); q.bezierCurveTo(100, -138, 124, -40, 110, 60); q.bezierCurveTo(124, 130, 96, 150, 86, 170); q.bezierCurveTo(70, 90, 92, 30, 78, -20); q.bezierCurveTo(60, -60, 40, -80, 10, -122); }, '#943f27'); path(c, q => { q.moveTo(40, -108); q.bezierCurveTo(86, -84, 98, -20, 94, 40); }, null, '#b9583a', 5); }
    if (who == 'MARSH') { poly(c, [[-92, 16], [-98, -60], [-72, -60], [-76, -10]], p.hair); poly(c, [[92, 16], [98, -60], [72, -60], [76, -10]], '#fff'); path(c, q => { q.moveTo(-102, -58); q.bezierCurveTo(-138, -140, 138, -140, 102, -58); q.closePath(); }, '#e9e6da'); rect(c, -100, -76, 200, 24, '#132238'); path(c, q => { q.moveTo(-96, -54); q.quadraticCurveTo(0, -18, 96, -54); q.quadraticCurveTo(0, -70, -96, -54); }, '#0a1322'); line(c, [[0, -100], [0, -72]], C.amber, 5); path(c, q => { q.arc(0, -84, 11, .2, 2.94); }, null, C.amber, 5); }
    if (who == 'ELSIE') { path(c, q => { q.moveTo(-90, 6); q.bezierCurveTo(-110, -90, -60, -128, 0, -124); q.bezierCurveTo(60, -128, 110, -90, 90, 6); q.bezierCurveTo(78, -50, 50, -76, 0, -80); q.bezierCurveTo(-50, -76, -78, -50, -90, 6); }, p.hair); for (const sx of [-1, 1]) el(c, sx * 37 + L, -3, 29, 26, 'rgba(210,230,250,.13)', '#4a3b2e', 5); line(c, [[-8 + L, -5], [8 + L, -5]], '#4a3b2e', 5); }
    if (who == 'THORNE') { path(c, q => { q.moveTo(-88, -4); q.bezierCurveTo(-106, -100, -50, -130, 14, -128); q.bezierCurveTo(84, -126, 102, -70, 88, -4); q.bezierCurveTo(80, -46, 72, -66, 40, -76); q.bezierCurveTo(0, -78, -50, -90, -72, -50); q.quadraticCurveTo(-82, -30, -88, -4); }, p.hair); for (const sx of [-1, 1]) poly(c, [[sx * 88, 0], [sx * 92, -52], [sx * 77, -48], [sx * 79, -10]], '#9a959b'); path(c, q => { q.moveTo(-40, -106); q.quadraticCurveTo(20, -120, 66, -84); }, null, '#4a4450', 5); }
    c.restore();
  });
}
// Uzak plan için küçük figür
export function fig(c, x, y, s, t, col, { walk = 0, hat = 0, coat = 1, flip = 1, hair = 0 } = {}) {
  at(c, x, y, [s * flip, s], 0, () => { const w = Math.sin(t * 6) * walk; line(c, [[0, -90], [22 * w - 8, 0]], col, 20); line(c, [[0, -90], [-22 * w + 8, 0]], col, 20); poly(c, [[-26, -200], [26, -200], [coat ? 40 : 28, -70], [coat ? -40 : -28, -70]], col); line(c, [[-22, -188], [-34 - 12 * w, -100]], col, 15); line(c, [[22, -188], [34 + 12 * w, -100]], col, 15); el(c, 0, -230, 21, 25, col); if (hat) { rect(c, -30, -244, 60, 7, col); rr(c, -21, -266, 42, 26, 8, col); } if (hair) el(c, -4, -222, 27, 34, col); });
}
export function rain(c, t, n = 160, a = .3, x0 = 0, y0 = 0, w = W, h = H) { c.save(); c.beginPath(); c.rect(x0, y0, w, h); c.clip(); c.strokeStyle = `rgba(170,195,235,${a})`; c.lineWidth = 2; c.beginPath(); for (let i = 0; i < n; i++) { const sp = 900 + rnd(i) * 600, x = x0 + rnd(i + 99) * (w + 200), y = y0 + (rnd(i + 7) * h + t * sp) % (h + 60) - 30; c.moveTo(x, y); c.lineTo(x - 9, y + 34); } c.stroke(); c.restore(); }
export function fog(c, t, y, a, rgb = '140,160,195') { for (let i = 0; i < 7; i++) { const x = ((rnd(i) * 2600 + t * (14 + rnd(i + 3) * 22)) % 2700) - 400; at(c, x, y + rnd(i + 11) * 120 - 60, [1.9, .42], 0, () => glow(c, 0, 0, 330, rgb, a)); } }
export function motes(c, t, n = 30, a = .35) { for (let i = 0; i < n; i++) { const x = (rnd(i) * W + Math.sin(t * .3 + i) * 60), y = (rnd(i + 40) * H - t * (6 + rnd(i) * 10)) % H; c.fillStyle = `rgba(255,215,150,${a * (.4 + .6 * Math.abs(Math.sin(t * .7 + i)))})`; c.beginPath(); c.arc(x, y < 0 ? y + H : y, 1.5 + rnd(i + 8) * 2, 0, TAU); c.fill(); } }
