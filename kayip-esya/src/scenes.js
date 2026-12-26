import { portrait } from './people.js';
import { ENDING } from './cases.js';

const inner = (svg) => svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
const place = (svg, x, y, w, box, extra = '') => `<svg x="${x}" y="${y}" width="${w}" height="${(w * box[1]) / box[0]}" viewBox="0 0 ${box.join(' ')}" ${extra}>${inner(svg)}</svg>`;
const range = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const wobble = (i, m) => (i * 7919 + 13) % m; // düzenli görünmeyen ama hep aynı dağılım

const rain = (w, h, n, color = '#a9cdf0') =>
  `<g class="rain" stroke="${color}" stroke-width="1.300" stroke-linecap="round" opacity=".5">${range(n, (i) => {
    const x = wobble(i, w + 60);
    const y = wobble(i * 3 + 1, h) - h;
    return `<path d="M${x} ${y}l-5 17M${x} ${y + h}l-5 17"/>`;
  })}</g>`;

/** Oyun ekranının üstündeki büro. looks: eşyasını almış kişiler. */
export function office(looks) {
  const n = looks.length;
  const light = 0.42 + n * 0.055;
  const boxes = Math.max(0, 6 - Math.ceil(n * 0.6));
  return `<svg viewBox="0 0 390 190" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
  <defs>
    <linearGradient id="of-wall" x2="0" y2="1"><stop stop-color="#1c3a40"/><stop offset="1" stop-color="#2f5550"/></linearGradient>
    <linearGradient id="of-sky" x2="0" y2="1"><stop stop-color="#10183a"/><stop offset="1" stop-color="#3d5684"/></linearGradient>
    <radialGradient id="of-lamp"><stop stop-color="#ffe6a3" stop-opacity=".95"/><stop offset=".35" stop-color="#ffc766" stop-opacity=".5"/><stop offset="1" stop-color="#ffb04a" stop-opacity="0"/></radialGradient>
    <clipPath id="of-win"><rect x="150" y="22" width="92" height="96" rx="4"/></clipPath>
  </defs>
  <rect width="390" height="190" fill="url(#of-wall)"/>
  <path d="M0 128h390v30H0z" fill="#24443f"/>${range(13, (i) => `<path d="M${i * 32} 130v28" stroke="#1a332f" stroke-width="2"/>`)}
  <g clip-path="url(#of-win)"><rect x="150" y="22" width="92" height="96" fill="url(#of-sky)"/>
    <path d="M150 104l14-14 12 10 10-22 16 20 12-10 28 18v14h-92z" fill="#141d38"/><path d="M168 98h4v5h-4zM206 100h4v5h-4z" fill="#ffd778"/>${rain(100, 100, 16)}</g>
  <path d="M150 22h92v96h-92zM196 22v96M150 66h92" fill="none" stroke="#5b3a24" stroke-width="6"/><path d="M142 118h108v7H142z" fill="#7a5030"/>
  <path d="M142 14h22q-2 60-18 104h-12zM250 14h-22q2 60 18 104h12z" fill="#8c3a35"/>
  <g>${[36, 74, 112].map((y, r) => `<path d="M268 ${y}h112v5H268z" fill="#7a5030"/>${range(6, (i) => {
    const h = 14 + wobble(i + r * 5, 13);
    return `<rect x="${272 + i * 18}" y="${y - h}" width="13" height="${h}" rx="1.500" fill="${['#a5563b', '#c9a15a', '#3f7f7a', '#6d5478', '#8b9a5b'][(i + r * 2) % 5]}"/><path d="M${274 + i * 18} ${y - h + 5}h9" stroke="#fff3" stroke-width="2"/>`;
  })}`).join('')}</g>
  <path d="M10 26h124v92H10z" fill="#b98a55" stroke="#5b3a24" stroke-width="5"/>
  ${range(10, (i) => {
    const x = 16 + (i % 5) * 23;
    const y = 32 + Math.floor(i / 5) * 42;
    const tilt = (wobble(i, 9) - 4) * 1.2;
    return `<g transform="rotate(${tilt.toFixed(1)} ${x + 10} ${y + 16})"><rect x="${x}" y="${y}" width="21" height="36" fill="${looks[i] ? '#fff8e6' : '#a3784a'}"/>${
      looks[i] ? place(portrait(looks[i], 'happy'), x + 1.5, y + 3, 18, [120, 146]) + `<circle cx="${x + 10.5}" cy="${y + 1}" r="2.200" fill="#c8452f"/>` : `<path d="M${x + 7} ${y + 13}q0-5 4-5t4 4-4 5v3m0 4v.5" stroke="#7d5830" stroke-width="2" fill="none" stroke-linecap="round"/>`}</g>`;
  })}
  <ellipse cx="96" cy="136" rx="190" ry="120" fill="url(#of-lamp)" opacity="${light.toFixed(2)}" class="glow"/>
  <path d="M0 158h390v32H0z" fill="#8a5832"/><path d="M0 158h390v5H0z" fill="#b97a45"/>
  <path d="M76 158h36l-5-6H81z" fill="#3a2a20"/><path d="M94 152V122" stroke="#d8a23c" stroke-width="4"/><path d="M70 124q4-18 24-18t24 18z" fill="#2f7d5f" stroke="#1d5140" stroke-width="2"/><ellipse cx="94" cy="125" rx="17" ry="3.500" fill="#fff4c9"/>
  <path d="M130 157l5-8h42l5 8z" fill="#fff3d6"/><path d="M138 152h30M136 155h24" stroke="#b5a27d" stroke-width="1.500"/>
  ${range(boxes, (i) => `<g transform="translate(${216 + (i % 3) * 52 + (i > 2 ? 24 : 0)} ${i > 2 ? 104 : 130})"><rect width="46" height="28" fill="#a87443" stroke="#5b3a24" stroke-width="2"/><path d="M18 0h10v28H18z" fill="#c99a5f"/></g>`)}
  <rect width="390" height="190" fill="#0b1030" opacity="${(0.34 - n * 0.032).toFixed(2)}"/></svg>`;
}

const film = (body) => `<svg viewBox="0 0 390 520" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>
  <linearGradient id="fl-sky" x2="0" y2="1"><stop stop-color="#0b1130"/><stop offset=".6" stop-color="#27406e"/><stop offset="1" stop-color="#52739b"/></linearGradient>
  <linearGradient id="fl-sea" x2="0" y2="1"><stop stop-color="#34588a"/><stop offset="1" stop-color="#0a1533"/></linearGradient>
  <radialGradient id="fl-glow"><stop stop-color="#ffe9ad"/><stop offset=".3" stop-color="#ffc55e" stop-opacity=".55"/><stop offset="1" stop-color="#ffb04a" stop-opacity="0"/></radialGradient></defs>${body}</svg>`;
const clouds = `<g class="drift" fill="#1a2750" opacity=".8"><ellipse cx="80" cy="70" rx="110" ry="26"/><ellipse cx="250" cy="44" rx="130" ry="30"/><ellipse cx="370" cy="96" rx="100" ry="22"/></g>`;
const man = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})" fill="#0d1226"><path d="M-14-62q14-6 28 0l8 44-8 2v16h-6l-2-14h-8l-2 14h-6v-16l-8-2z"/><circle cy="-72" r="9"/><path d="M-15-76q6-1 7-4l2-9q6-3 12 0l2 9q1 3 7 4-15 6-30 0z"/><path d="M15-26h20v16H15z"/><path d="M20-26v-5h10v5" fill="none" stroke="#0d1226" stroke-width="3"/></g>`;

const street = film(`<rect width="390" height="520" fill="url(#fl-sky)"/>${clouds}
  <path d="M0 250l40-40 40 34 30-50 44 40v286H0zM250 520V230l50-44 40 34 50-40v340z" fill="#101a38"/>
  <path d="M20 280h12v16H20zM46 310h12v16H46zM330 270h12v16h-12zM362 320h12v16h-12z" fill="#ffd778" opacity=".7"/>
  <path d="M92 250l103-74 103 74v196H92z" fill="#35312f"/><path d="M78 256l117-86 117 86-8 10-109-78-109 78z" fill="#1c1b22"/>
  <ellipse cx="195" cy="330" rx="180" ry="170" fill="url(#fl-glow)" opacity=".7" class="glow"/>
  <path d="M116 300h52v62h-52zM222 300h52v62h-52z" fill="#ffd778" stroke="#1c1511" stroke-width="6"/><path d="M142 300v62M116 330h52M248 300v62M222 330h52" stroke="#1c1511" stroke-width="4"/>
  <path d="M174 340h42v106h-42z" fill="#8c3a35" stroke="#1c1511" stroke-width="5"/><circle cx="208" cy="396" r="3" fill="#ffd778"/>
  <path d="M108 262h174v26H108z" fill="#f0dfb4" stroke="#1c1511" stroke-width="4"/><text x="195" y="281" text-anchor="middle" font-family="Georgia,serif" font-size="17" font-weight="700" fill="#2b2118">Kayıp Eşya</text>
  <path d="M0 446h390v74H0z" fill="#1a2136"/><path d="M110 446h170l50 74H60z" fill="#ffc55e" opacity=".22"/>${rain(390, 520, 110)}`);

const leaving = film(`<rect width="390" height="520" fill="url(#fl-sky)"/>${clouds}
  <path d="M0 330q100-30 200-6t190-14v210H0z" fill="url(#fl-sea)"/>
  <path d="M250 320q50-34 140-30v60H236z" fill="#111a33"/><path d="M306 296l5-108h22l5 108z" fill="#e9e2d0"/><path d="M308 260l28 0M309 226h26" stroke="#b8322a" stroke-width="13"/><path d="M308 188h28v-16h-28z" fill="#ffe9ad"/><path d="M304 172q18-20 36 0z" fill="#1c1b22"/>
  <path class="beam" d="M308 180L-20 96v130z" fill="#ffe9ad" opacity=".3"/><circle cx="322" cy="180" r="44" fill="url(#fl-glow)" class="glow"/>
  <path d="M0 400q120-40 240 0t150 10v110H0z" fill="#1d2338"/><path d="M150 520q-10-60 40-100 40-32 60-96" stroke="#39415e" stroke-width="22" fill="none"/>
  ${man(172, 470, 1.35)}${rain(390, 520, 110)}`);

const desk = film(`<rect width="390" height="520" fill="#172b31"/><path d="M40 60h130v150H40z" fill="#27406e" stroke="#5b3a24" stroke-width="10"/><path d="M105 60v150M40 135h130" stroke="#5b3a24" stroke-width="7"/><g transform="translate(40 60)"><svg width="130" height="150">${rain(130, 150, 18)}</svg></g>
  <ellipse cx="220" cy="280" rx="260" ry="220" fill="url(#fl-glow)" opacity=".85" class="glow"/>
  <path d="M0 370h390v150H0z" fill="#7a4c2b"/><path d="M0 370h390v10H0z" fill="#b97a45"/>
  <path d="M292 372h56l-8-10h-40z" fill="#2b2118"/><path d="M320 362v-92" stroke="#d8a23c" stroke-width="7"/><path d="M276 274q6-44 44-44t44 44z" fill="#2f7d5f" stroke="#1d5140" stroke-width="4"/><ellipse cx="320" cy="276" rx="34" ry="7" fill="#fff4c9"/>
  <path d="M88 372l18-62h132l18 62z" fill="#5c3a20"/><path d="M100 342l12-46 28 14 18-34 26 30 24-20 26 56z" fill="#6d5478" stroke="#2b2118" stroke-width="4" stroke-linejoin="round"/><path d="M150 342l22-56 14 6-8 50z" fill="#d8a23c" stroke="#2b2118" stroke-width="4" stroke-linejoin="round"/><circle cx="214" cy="318" r="22" fill="#a9b7bf" stroke="#2b2118" stroke-width="4"/><path d="M80 340h184v96H80z" fill="#c98a46" stroke="#2b2118" stroke-width="5"/><path d="M80 372h184M80 404h184" stroke="#2b2118" stroke-width="4"/>
  <g transform="rotate(-6 300 440)"><path d="M250 408h108v66H250z" fill="#fff3d6" stroke="#2b2118" stroke-width="3"/><path d="M262 424h84M262 438h76M262 452h50" stroke="#8a7658" stroke-width="3"/></g>`);

const door = film(`<rect width="390" height="520" fill="#13242c"/><path d="M100 90h190v390H100z" fill="url(#fl-sky)" stroke="#5b3a24" stroke-width="16"/><g transform="translate(108 98)"><svg width="174" height="374">${rain(174, 374, 34)}</svg></g>
  <path d="M290 82l84 34v430l-84-66z" fill="#8c3a35" stroke="#2b1712" stroke-width="5"/><circle cx="310" cy="310" r="6" fill="#ffd778"/>
  <ellipse cx="195" cy="330" rx="170" ry="200" fill="url(#fl-glow)" opacity=".5" class="glow"/>
  ${place(portrait('1 braid 5a3420 - - - c9973f coat', 'calm'), 105, 232, 180, [120, 146])}
  <path d="M0 450h390v70H0z" fill="#4c2f1d"/><path d="M116 450h158l40 70H76z" fill="#ffc55e" opacity=".25"/>`);

const compass = film(`<rect width="390" height="520" fill="#2a1b16"/><ellipse cx="195" cy="250" rx="300" ry="280" fill="url(#fl-glow)" opacity=".75" class="glow"/>
  <g transform="rotate(-5 195 330)"><path d="M46 96h298v360H46z" fill="#f3e2b8" stroke="#2b2118" stroke-width="4"/>${range(5, (i) => `<path d="M72 ${392 + i * 13}h${240 - (i * 47) % 90}" stroke="#a58d63" stroke-width="3" stroke-linecap="round"/>`)}</g>
  <circle cx="195" cy="250" r="126" fill="#e0a83a" stroke="#2b2118" stroke-width="6"/><circle cx="195" cy="250" r="100" fill="#1f4a52" stroke="#2b2118" stroke-width="5"/>
  ${range(12, (i) => `<path d="M195 160v${i % 3 ? 8 : 16}" stroke="#f2cf75" stroke-width="5" stroke-linecap="round" transform="rotate(${i * 30} 195 250)"/>`)}
  <g class="needle"><path d="M195 172l14 78h-28z" fill="#e8573f" stroke="#2b2118" stroke-width="4"/><path d="M195 328l14-78h-28z" fill="#f7efd9" stroke="#2b2118" stroke-width="4"/></g><circle cx="195" cy="250" r="9" fill="#f2cf75" stroke="#2b2118" stroke-width="4"/>`);

const sea = film(`<rect width="390" height="520" fill="url(#fl-sky)"/>${range(40, (i) => `<circle cx="${(i * 137.5 + 20) % 390}" cy="${(i * i * 23 + i * 61) % 235}" r="${1 + (i % 3) * 0.6}" fill="#fff6d8" opacity=".8"/>`)}
  <path d="M296 58a34 34 0 1 0 28 52 30 30 0 0 1-28-52z" fill="#fff2cc"/>
  <path d="M0 280h390v240H0z" fill="url(#fl-sea)"/><ellipse cx="195" cy="280" rx="130" ry="60" fill="url(#fl-glow)" class="glow"/>
  <g class="boat"><path d="M168 276h54l-10 14h-34z" fill="#0d1226"/><path d="M194 276v-40" stroke="#0d1226" stroke-width="4"/><circle cx="194" cy="238" r="5" fill="#fff0b8"/></g>
  ${range(9, (i) => `<path class="wave" style="animation-delay:-${i * 0.7}s" d="M${wobble(i, 120) - 40} ${302 + i * 23}q40-9 80 0t80 0 80 0 80 0 80 0" fill="none" stroke="#9fc3e6" stroke-width="2.500" opacity="${(0.5 - i * 0.04).toFixed(2)}"/>`)}
  <path d="M0 520v-60q70-26 130 0l30 60z" fill="#0d1226"/>`);

export const OPENING = [
  { svg: street, text: 'Yağmurlu bir geceydi. Kasabada tek bir ışık yanıyordu: Kayıp Eşya Bürosu.' },
  { svg: leaving, text: 'Nazım Bey otuz yıllık bürosundan çıktı. Işığı söndürmedi. Kapıyı da kilitlemedi.' },
  { svg: desk, text: 'Masada kırık eşyalarla dolu bir kutu ve bir not kaldı: “Hepsi sahibini bulsun. O zaman beni anlarsın.”' },
];
const [end1, end2] = ENDING.split(/(?=“Babamı)/);
export const FINALE = [
  { svg: door, text: 'Kapı çalıyor. Elif bu kez pusulayla birlikte eşikte duruyor.' },
  { svg: compass, text: end1.trim() },
  { svg: sea, text: end2 },
];
