// Eşya başına tek çizim (64x64). Seviye, çizimin ne kadarının onarıldığını belirler.
const K = '#2b2118'; // kontur
const S = `stroke="${K}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"`;

const DRAW = {
  semsiye: `<path d="M32 10v40q0 7 6 7t6-6" fill="none" stroke="${K}" stroke-width="6" stroke-linecap="round"/>
    <path d="M32 10v40q0 7 6 7t6-6" fill="none" stroke="#b5793a" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M4 34Q7 9 32 8q25 1 28 26-5-5-9.500 0-4.500-5-9.500 0-4.500-5-9 0-4.500-5-9 0-5-5-9.500 0-4.500-5-9.500 0z" fill="#3f8f86" ${S}/>
    <path d="M23 34Q24 14 32 8q8 6 9 26-4.500-5-9 0-4.500-5-9 0z" fill="#6fbcae" ${S}/>
    <circle cx="12" cy="28" r="2" fill="#e8573f"/><circle cx="17" cy="25" r="2" fill="#f2b93b"/><circle cx="51" cy="26" r="2" fill="#f2b93b"/>`,
  saat: `<path d="M32 14v-6" ${S}/><circle cx="32" cy="7" r="4" fill="none" stroke="${K}" stroke-width="3"/>
    <rect x="28" y="11" width="8" height="6" rx="1.500" fill="#8d9aa3" ${S}/>
    <circle cx="32" cy="37" r="22" fill="#a9b7bf" ${S}/><circle cx="32" cy="37" r="17" fill="#f7efd9" ${S}/>
    <path d="M32 23v3M32 48v3M18 37h3M43 37h3" ${S}/><path d="M32 37V27M32 37l8 5" ${S} stroke-width="2.800"/>
    <circle cx="32" cy="37" r="2.200" fill="#c8452f"/><path d="M12 12q8-8 14-5" fill="none" stroke="#8d9aa3" stroke-width="2.500" stroke-dasharray="3 2"/>`,
  ayi: `<circle cx="17" cy="13" r="7" fill="#b9783d" ${S}/><circle cx="47" cy="13" r="7" fill="#d99a5b" ${S}/>
    <path d="M41 18l5 2M42 15l5 1" stroke="#c8452f" stroke-width="1.800"/>
    <ellipse cx="32" cy="47" rx="16" ry="14" fill="#b9783d" ${S}/><ellipse cx="32" cy="48" rx="9" ry="9" fill="#e8bf88" ${S}/>
    <ellipse cx="13" cy="43" rx="6" ry="8" fill="#b9783d" ${S}/><ellipse cx="51" cy="43" rx="6" ry="8" fill="#b9783d" ${S}/>
    <ellipse cx="19" cy="58" rx="8" ry="5" fill="#d99a5b" ${S}/><ellipse cx="45" cy="58" rx="8" ry="5" fill="#d99a5b" ${S}/>
    <circle cx="32" cy="23" r="16" fill="#b9783d" ${S}/><ellipse cx="32" cy="28" rx="7" ry="5.500" fill="#e8bf88" ${S}/>
    <circle cx="25" cy="20" r="2.200" fill="${K}"/><circle cx="39" cy="20" r="2.200" fill="${K}"/><ellipse cx="32" cy="26" rx="2.600" ry="1.800" fill="${K}"/>`,
  kamera: `<path d="M8 18h16l4-8h14l4 8h10v36H8z" fill="#5c4636" ${S}/><rect x="8" y="26" width="48" height="20" fill="#a5563b" ${S}/>
    <circle cx="34" cy="36" r="15" fill="#c9ced0" ${S}/><circle cx="34" cy="36" r="10.500" fill="#35535d" ${S}/><circle cx="34" cy="36" r="5" fill="#7fc0c4" ${S}/>
    <circle cx="31" cy="33" r="2" fill="#fff"/><rect x="11" y="13" width="9" height="5" fill="#e0a83a" ${S}/><rect x="31" y="13" width="8" height="5" fill="#f7efd9" ${S}/>
    <path d="M8 22Q1 30 5 46" fill="none" stroke="#c99a5c" stroke-width="3"/><circle cx="51" cy="31" r="2" fill="#f7efd9"/>`,
  muzik: `<path d="M8 26L14 6h40l-6 20z" fill="#7d3f58" ${S}/><path d="M15 22l3.500-12h29l-3.500 12z" fill="#e6b3bd" ${S}/>
    <rect x="6" y="26" width="46" height="30" rx="2" fill="#9c5270" ${S}/><rect x="11" y="31" width="36" height="17" fill="#3a2a33" ${S}/>
    <rect x="14" y="35" width="24" height="9" rx="3" fill="#e0a83a" ${S}/><path d="M19 37v1M24 41v1M29 37v1M33 41v1M22 38v1" ${S}/>
    <circle cx="42" cy="39.500" r="4" fill="#f2cf75" ${S}/><path d="M52 40h7v-8" fill="none" ${S} stroke-width="3"/><circle cx="59" cy="30" r="3.500" fill="#c8452f" ${S}/>
    <rect x="9" y="56" width="7" height="4" fill="#5c2c40" ${S}/><rect x="42" y="56" width="7" height="4" fill="#5c2c40" ${S}/>`,
  bavul: `<path d="M23 16V8h18v8" fill="none" stroke="${K}" stroke-width="7"/><path d="M23 16V8h18v8" fill="none" stroke="#c99a5c" stroke-width="3"/>
    <rect x="4" y="16" width="56" height="42" rx="5" fill="#b0652f" ${S}/><path d="M14 16v42M50 16v42" stroke="${K}" stroke-width="7"/><path d="M14 16v42M50 16v42" stroke="#e0b070" stroke-width="3.500"/>
    <rect x="27" y="14" width="10" height="8" rx="1" fill="#e0a83a" ${S}/><circle cx="32" cy="18" r="1.300" fill="${K}"/>
    <circle cx="28" cy="35" r="7" fill="#3f8f86" ${S}/><path d="M24 36l4-4 4 4" fill="none" stroke="#f7efd9" stroke-width="2"/>
    <path d="M34 40l11-3 2 9-11 3z" fill="#f2cf75" ${S}/><path d="M21 46h10v7H21z" fill="#c8452f" ${S}/>`,
  gozluk: `<path d="M5 34Q3 14 12 10M59 34Q61 14 52 10" fill="none" stroke="${K}" stroke-width="5" stroke-linecap="round"/>
    <path d="M5 34Q3 14 12 10M59 34Q61 14 52 10" fill="none" stroke="#c9ced0" stroke-width="2" stroke-linecap="round"/>
    <circle cx="18" cy="38" r="13.500" fill="#bfe3e0" stroke="${K}" stroke-width="5"/><circle cx="46" cy="38" r="13.500" fill="#bfe3e0" stroke="${K}" stroke-width="5"/>
    <circle cx="18" cy="38" r="13.500" fill="none" stroke="#c9ced0" stroke-width="2"/><circle cx="46" cy="38" r="13.500" fill="none" stroke="#c9ced0" stroke-width="2"/>
    <path d="M30 35q2-3 4 0" fill="none" ${S} stroke-width="3.500"/><path d="M11 37l7-7M40 41l9-9" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M22 48l5-3 1 3-4 3z" fill="#e0a83a" ${S} stroke-width="1.200"/>`,
  fener: `<path d="M18 14Q18 3 32 3t14 11" fill="none" stroke="${K}" stroke-width="4"/><path d="M22 18l3-8h14l3 8z" fill="#c8452f" ${S}/>
    <rect x="15" y="18" width="34" height="6" rx="1.500" fill="#8f2f22" ${S}/><rect x="18" y="24" width="28" height="26" fill="#ffe08a" ${S}/>
    <path d="M32 28q8 9 0 18-8-9 0-18z" fill="#f08a2c" ${S}/><path d="M32 36q3 4 0 8-3-4 0-8z" fill="#fff3c4"/>
    <path d="M18 24h7v26h-7zM39 24h7v26h-7z" fill="#5d7078" ${S}/><path d="M18 30h7M18 36h7M18 42h7M39 30h7M39 36h7M39 42h7" ${S} stroke-width="1.400"/>
    <path d="M13 50h38l4 10H9z" fill="#c8452f" ${S}/><path d="M12 55h40" stroke="#f2b93b" stroke-width="2.500"/>`,
  daktilo: `<path d="M18 4h28v20H18z" fill="#f7efd9" ${S}/><path d="M23 9h18M23 13h18M23 17h11" stroke="#8d9aa3" stroke-width="1.800"/>
    <rect x="6" y="20" width="52" height="8" rx="4" fill="#3c4a50" ${S}/><circle cx="6" cy="24" r="4" fill="#c8452f" ${S}/><circle cx="58" cy="24" r="4" fill="#c8452f" ${S}/>
    <path d="M12 28h40l8 30H4z" fill="#3f7f8f" ${S}/><path d="M18 32h28l1 5H17z" fill="#24353b" ${S}/>
    <g fill="#f7efd9" stroke="${K}" stroke-width="1.300"><circle cx="17" cy="43" r="2.600"/><circle cx="24.500" cy="43" r="2.600"/><circle cx="32" cy="43" r="2.600"/><circle cx="39.500" cy="43" r="2.600"/><circle cx="47" cy="43" r="2.600"/>
    <circle cx="14" cy="50" r="2.600"/><circle cx="23" cy="50" r="2.600"/><circle cx="32" cy="50" r="2.600" fill="#f2b93b"/><circle cx="41" cy="50" r="2.600"/><circle cx="50" cy="50" r="2.600"/></g>`,
  pusula: `<circle cx="32" cy="7" r="4.500" fill="none" stroke="${K}" stroke-width="3"/><circle cx="32" cy="36" r="25" fill="#e0a83a" ${S}/><circle cx="32" cy="36" r="19.500" fill="#1f4a52" ${S}/>
    <path d="M32 19v4M32 49v4M15 36h4M45 36h4" stroke="#f2cf75" stroke-width="2.500" stroke-linecap="round"/><path d="M20 24l2 2M44 24l-2 2M20 48l2-2M44 48l-2-2" stroke="#7fc0c4" stroke-width="2"/>
    <path d="M44 25L35 39l-6-6z" fill="#e8573f" ${S}/><path d="M20 47l9-14 6 6z" fill="#f7efd9" ${S}/><circle cx="32" cy="36" r="2.500" fill="#f2cf75" ${S}/>`,
};

const rad = (d) => (d * Math.PI) / 180;
const at = (deg, r) => [32 + r * Math.cos(rad(deg)), 34 + r * Math.sin(rad(deg))];

// İlk parçanın çizimin neresinden geldiği (derece). Boş köşeye denk gelen eşyalar için ayrı değer.
const START = { gozluk: 150, saat: 20, ayi: 150, kamera: 200, pusula: 120 };

// Çizimi merkezden geçen zikzak kırıklarla böler. İlk parçalar bilerek küçüktür: eşya hemen anlaşılmasın.
function shardPolygon(k, n, start) {
  const sweep = 360 * (k / n) ** 1.5;
  const edge = (a) => [at(a + 9, 9), at(a - 6, 17), at(a + 5, 25), at(a, 46)];
  const pts = [at(0, 0), ...edge(start)];
  for (let d = 15; d < sweep; d += 15) pts.push(at(start + d, 46));
  return [...pts, ...edge(start + sweep).reverse()];
}

let uid = 0;
export function itemSvg(caseId, level, maxLevel) {
  if (level >= maxLevel) return `<svg viewBox="0 0 64 64" aria-hidden="true">${DRAW[caseId]}</svg>`;
  const pts = shardPolygon(level, maxLevel, START[caseId] ?? -110);
  const clamp = (v) => Math.max(3, Math.min(61, v));
  const xs = pts.map(([x]) => clamp(x));
  const ys = pts.map(([, y]) => clamp(y));
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const size = Math.max(x1 - x0, y1 - y0) + 4;
  const box = [(x0 + x1 - size) / 2, (y0 + y1 - size) / 2, size, size].map((v) => v.toFixed(1)).join(' ');
  const id = `k${++uid}`;
  const poly = pts.map((p) => p.map((v) => v.toFixed(1)).join()).join(' ');
  return `<svg viewBox="${box}" aria-hidden="true"><clipPath id="${id}"><polygon points="${poly}"/></clipPath><g clip-path="url(#${id})">${DRAW[caseId]}</g></svg>`;
}

const LENS = [
  `<path d="M22 24q8-9 20 0-2 14-10 16-9-3-10-16z" fill="#bfe3e0" ${S}/><path d="M28 28l5-4" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`,
  `<circle cx="32" cy="32" r="18" fill="#bfe3e0" stroke="${K}" stroke-width="8"/><circle cx="32" cy="32" r="18" fill="none" stroke="#e0a83a" stroke-width="4"/><path d="M23 32q1-8 8-9" stroke="#fff" stroke-width="3.500" fill="none" stroke-linecap="round"/>`,
  `<path d="M38 38l18 18" stroke="${K}" stroke-width="12" stroke-linecap="round"/><path d="M40 40l16 16" stroke="#a5563b" stroke-width="7" stroke-linecap="round"/><circle cx="26" cy="26" r="18" fill="#bfe3e0" stroke="${K}" stroke-width="8"/><circle cx="26" cy="26" r="18" fill="none" stroke="#e0a83a" stroke-width="4"/><path d="M17 26q1-8 8-9" stroke="#fff" stroke-width="3.500" fill="none" stroke-linecap="round"/>`,
];
export const lensSvg = (level) => `<svg viewBox="0 0 64 64" aria-hidden="true">${LENS[level - 1]}</svg>`;

export const crateSvg = `<svg viewBox="0 0 64 52" aria-hidden="true"><path d="M8 18L16 4h32l8 14z" fill="#5c3a20" ${S}/><path d="M18 17l4-9 8 3 6-5 8 11z" fill="#6fbcae" ${S}/><rect x="4" y="17" width="56" height="32" rx="2" fill="#c98a46" ${S}/><path d="M4 28h56M4 38h56" ${S}/><path d="M22 24h20v18H22z" fill="#f7efd9" ${S}/><path d="M29 30q0-4 3.500-4t3.500 3.500q0 2-3.500 4v1.500" fill="none" stroke="#c8452f" stroke-width="2.600" stroke-linecap="round"/><circle cx="32.500" cy="38.500" r="1.700" fill="#c8452f"/></svg>`;
