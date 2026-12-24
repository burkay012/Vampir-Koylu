// Kullanım: node render.mjs calisma_dizini font_dizini (kare k1,k2,.. | video baslangic bitis cikti.mp4)
import { createRequire } from 'module'; import fs from 'fs'; import { spawn } from 'child_process'; import { once } from 'events';
import * as D from './draw.mjs'; import { SETS } from './sets.mjs'; import { SCENES, setMouth, setSil } from './scenes.mjs';
const require = createRequire(process.env.NODE_LIB || import.meta.url); const { createCanvas, GlobalFonts } = require('@napi-rs/canvas');
const [, , WD, FD, mode, a1, a2, outp] = process.argv, { W, H, C } = D;
GlobalFonts.registerFromPath(FD + '/elite.ttf', 'Elite'); GlobalFonts.registerFromPath(FD + '/playfair.ttf', 'Playfair'); GlobalFonts.registerFromPath(FD + '/inter.ttf', 'Inter'); GlobalFonts.registerFromPath(FD + '/hand.ttf', 'Hand');
const TL = JSON.parse(fs.readFileSync(WD + '/timeline.json')), seg = Object.fromEntries(TL.segs.map(s => [s.id, s]));
const shots = []; for (const sc of TL.scenes) { const L = SCENES[sc.scene]; L.forEach(([id, [set, draw], o = {}], i) => { if (id && !seg[id]) throw Error('cümle yok ' + id); const st = id ? seg[id].start - .18 : sc.start, en = i + 1 < L.length ? seg[L[i + 1][0]].start - .18 : sc.end; shots.push({ st, en, set, draw, o, sc, i }); }); }
const cache = new Map(), bgOf = s => { const k = s.set + JSON.stringify(s.o.set || 0); if (!cache.has(k)) { const b = createCanvas(W, H); SETS[s.set](b.getContext('2d'), s.o.set || {}); cache.set(k, b); if (cache.size > 6) cache.delete(cache.keys().next().value); } return cache.get(k); };
const sil = {}; setSil((c, who, x, y, s) => { if (!sil[who]) { const b = createCanvas(700, 900), q = b.getContext('2d'); D.person(q, who, 350, 250, 1.25, 1); q.globalCompositeOperation = 'source-atop'; q.fillStyle = '#060a13'; q.fillRect(0, 0, 700, 900); sil[who] = b; } c.drawImage(sil[who], x - 350 * s, y - 250 * s, 700 * s, 900 * s); });
const cv = createCanvas(W, H), c = cv.getContext('2d'); const vig = c.createRadialGradient(W / 2, H / 2, 520, W / 2, H / 2, 1180); vig.addColorStop(0, 'rgba(4,7,14,0)'); vig.addColorStop(1, 'rgba(4,7,14,.72)'); const low = c.createLinearGradient(0, 860, 0, H); low.addColorStop(0, 'rgba(4,7,14,0)'); low.addColorStop(1, 'rgba(4,7,14,.85)');
function frame(f) {
  const T = f / TL.fps, s = shots.find(q => T < q.en) || shots.at(-1), t = T - s.st, m = [0, 1, -1].reduce((a, d) => a + (TL.mouth[f + d] || 0), 0) / 3; setMouth(() => D.cl(m * 1.25 - .06));
  const now = TL.segs.find(g => T >= g.start - .05 && T < g.end + .05);
  const S = { T, dur: s.en - s.st, left: s.sc.end - T, left0: T, who: now?.who, after: id => T >= seg[id].start, since: id => T - seg[id].start, endOf: id => seg[id].end };
  const p = D.cl(t / (s.en - s.st)), z = s.o.z || (s.o.still ? [1, 1] : s.i % 2 ? [1.07, 1.02] : [1.01, 1.07]), k = D.lerp(z[0], z[1], p), fx = s.o.fx ?? W / 2, fy = s.o.fy ?? H * .45, sh = s.sc.scene == 1 && s.i == 0 && t > 2.45 ? 16 * Math.exp(-(t - 2.45) * 6) * Math.sin(t * 90) : 0;
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.save(); c.translate(W / 2 + sh, H * (s.o.fy ? .5 : .45)); c.scale(k, k); c.translate(-fx, -fy); c.drawImage(bgOf(s), 0, 0); s.draw(c, t, S); c.restore(); c.globalAlpha = 1;
  c.fillStyle = vig; c.fillRect(0, 0, W, H);
  if (now) { c.fillStyle = low; c.fillRect(0, 860, W, H - 860); c.font = '44px Inter'; const ws = now.text.split(' '), ls = ['']; for (const w of ws) { const q = (ls.at(-1) + ' ' + w).trim(); if (c.measureText(q).width > 1450) ls.push(w); else ls[ls.length - 1] = q; } const y = 1010 - (ls.length - 1) * 54; if (now.who != 'NARRATOR') D.text(c, D.NAMES[now.who], W / 2, y - 54, 36, D.TINT[now.who]); ls.forEach((l, i) => { c.lineWidth = 9; c.strokeStyle = 'rgba(4,7,14,.9)'; c.lineJoin = 'round'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '44px Inter'; c.strokeText(l, W / 2, y + i * 54); D.text(c, l, W / 2, y + i * 54, 44, now.who == 'NARRATOR' ? '#f4ecd8' : '#fff', { font: 'Inter' }); }); }
  const fd = Math.max(s.sc.scene > 1 ? 1 - (T - s.sc.start) / .35 : 1 - T / .5, s.sc.scene < 14 ? 1 - (s.sc.end - T) / .3 : 0, 0); if (fd > 0) { c.fillStyle = `rgba(4,7,14,${fd})`; c.fillRect(0, 0, W, H); }
}
if (mode == 'shots') console.log(JSON.stringify(shots.map(s => [s.sc.scene, s.i, +(s.st).toFixed(2), +(s.en).toFixed(2)])));
else if (mode == 'kapak') { // YouTube kapağı 1280x720
  const { SETS: X } = await import('./sets.mjs'); X.dark(c); D.glow(c, 1330, 520, 900, '255,150,60', .55);
  ['MARIAN', 'MARSH', 'ELSIE', 'THORNE'].forEach((w, i) => D.at(c, 1000 + i * 235, 610, 1, 0, () => { D.glow(c, 0, -20, 240, '255,190,90', .35); D.person(c, w, 0, 0, .98, 1, { emo: ['worry', 'angry', 'worry', 'smug'][i], look: i < 2 ? -.6 : -.8 }); }));
  D.at(c, 400, 640, 1, -.1, () => D.clock(c, 0, 0, 330, 8, 40, { broken: 1 }));
  c.lineJoin = 'round'; const big = (s, x, y, z, col) => { c.font = z + 'px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 34; c.strokeStyle = '#060a13'; c.strokeText(s, x, y); D.text(c, s, x, y, z, col, { font: 'Inter' }); };
  big('WHO IS LYING?', 1180, 190, 190, '#ffd257');
  const o = createCanvas(1280, 720); o.getContext('2d').drawImage(cv, 0, 0, 1280, 720); fs.writeFileSync(a1, o.toBuffer('image/jpeg', 92)); }
else if (mode == 'kare') { // kontrol tablosu: 4 sütun, 640 px
  const F = a1.split(',').map(Number), n = Math.ceil(F.length / 4), o = createCanvas(4 * 640, n * 360), q = o.getContext('2d'); F.forEach((T, i) => { frame(Math.round(T * TL.fps)); q.drawImage(cv, (i % 4) * 640, Math.floor(i / 4) * 360, 640, 360); }); fs.writeFileSync(a2, o.toBuffer('image/jpeg', 88)); }
else { const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-r', String(TL.fps), '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-threads', '1', '-g', '48', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-vf', 'scale=out_color_matrix=bt709', outp], { stdio: ['pipe', 'inherit', 'inherit'] }); const t0 = Date.now(); for (let f = +a1; f < +a2; f++) { frame(f); if (!ff.stdin.write(Buffer.from(cv.data()))) await once(ff.stdin, 'drain'); } ff.stdin.end(); await once(ff, 'close'); console.log(outp, a2 - a1, 'kare', ((Date.now() - t0) / (a2 - a1)).toFixed(0), 'ms/kare'); }
