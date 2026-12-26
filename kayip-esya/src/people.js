// Portreler parçalardan kurulur. look: "ten saç saçRengi şapka yüz gözlük giysi aksesuar"
const K = '#241a17';
const SKIN = [['#f3c9a5', '#d99c78'], ['#dfa67c', '#b9794f'], ['#b87a50', '#8f5636']];
const S = `stroke="${K}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"`;
const line = (d, w = 2.4, c = K) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const fill = (d, c, extra = S) => `<path d="${d}" fill="${c}" ${extra}/>`;

const HAIR_BACK = {
  long: 'M30 58Q26 22 60 22t30 36q0 26 8 40-14 6-20-2H42q-8 8-20 2 8-14 8-40z',
  bob: 'M29 60Q26 22 60 22t31 38q1 20-4 28-8 2-12-2H45q-4 4-12 2-5-8-4-28z',
  braid: 'M31 60Q28 24 60 24t29 36l1 14q10 16 2 36l-8 2q2-18-6-26H34z',
  bun: 'M60 4a13 13 0 0 1 9 23H51a13 13 0 0 1 9-23z',
};
const HAIR = {
  bald: '',
  short: 'M32 54Q28 24 60 23q32 1 28 31-3-3-4-12-22 2-32-6-10 4-16 6-2 9-4 12z',
  side: 'M32 56Q26 26 58 22q34-2 30 34-4-4-5-14-16-2-26-10-6 8-21 10-1 10-4 14z',
  slick: 'M33 52Q30 21 60 21t27 31q-3-10-8-15-18-6-38 0-6 6-8 15z',
  curly: 'M31 58q-8-6-2-14-4-10 7-14 1-10 13-8 9-8 18-1 12-3 14 7 11 3 7 14 6 9-3 16-1-10-4-16-20-4-42 0-5 6-8 16z',
  long: 'M32 60Q30 26 60 24q30 2 28 36-5-12-8-20-14 0-22-10-8 10-18 12-4 8-8 18z',
  bob: 'M31 62Q28 25 60 24t29 38q-5-8-7-20H42q-8 8-11 20z',
  braid: 'M32 58Q30 26 60 24t28 34q-6-6-8-18-12-2-20-14-8 12-20 14-2 12-8 18z',
  bun: 'M33 54Q30 24 60 24t27 30q-6-14-27-18-21 4-27 18z',
};
const HATS = {
  flat: fill('M28 40Q30 20 62 20q26 0 28 16l8 6q-20 4-34 0t-36-2z', '#6f6250') + line('M34 38q24-6 52 0'),
  conductor: fill('M32 38l-3-18q30-14 62 0l-3 18z', '#28405e') + fill('M31 32h58v8H31z', '#b8322a') + fill('M34 40q26-6 52 0-4 8-26 8t-26-8z', '#1b2432') + `<circle cx="60" cy="26" r="4.500" fill="#e9b044" ${S}/>`,
  nurse: fill('M38 30l3-16h38l3 16q-22-6-44 0z', '#f6f5ee') + line('M60 16v10M55 21h10', 3.6, '#c8452f'),
  beanie: fill('M31 44Q30 12 60 12t29 32z', '#b5452f') + fill('M29 36h62v11q-30-6-62 0z', '#8f3325') + line('M44 16l-4 18M60 12v22M76 16l4 18', 1.6, '#7c2a1e'),
  veil: fill('M34 34Q34 14 60 14t26 20q16 40 18 74-14-20-18-60-24-14-52 0-4 40-18 60 2-34 18-74z', '#fffdf4e0') + fill('M38 34q22-14 44 0-22-6-44 0z', '#e9b044'),
  fedora: fill('M22 40q12-4 18-6l3-20q8-6 17-1 9-5 17 1l3 20q8 2 18 6-38 10-76 0z', '#6b5438') + fill('M40 34l1-7q19 5 38 0l1 7q-20 6-40 0z', '#2f2620'),
  beret: fill('M28 40Q18 20 50 14q42-6 42 14 0 10-10 12-26-8-54 0z', '#7f2436') + line('M58 14l3-6', 4),
  post: fill('M32 36l-4-14q32-14 64 0l-4 14z', '#35577a') + fill('M33 36q27-6 54 0-4 9-27 9t-27-9z', '#1b2432') + fill('M52 20h16v10H52z', '#e9b044') + line('M52 20l8 6 8-6', 1.8),
  hunter: fill('M24 40q14 2 18-6l5-18q14-8 26 0l5 18q6 8 20 6-36 14-74 0z', '#55683a') + fill('M74 28q12-18 20-20-2 14-16 24z', '#c8762f'),
  miner: fill('M30 40Q30 12 60 12t30 28q-30 8-60 0z', '#e0a02c') + fill('M26 38q34 10 68 0l2 6q-36 10-72 0z', '#b87a17') + `<circle cx="60" cy="25" r="8" fill="#fff6cf" ${S}/><circle cx="60" cy="25" r="17" fill="#fff2b0" opacity=".25"/>`,
  captain: fill('M33 34Q22 14 60 12t27 22z', '#f6f3e8') + fill('M33 32h54v8H33z', '#1c2b40') + fill('M35 40q25-5 50 0-4 8-25 8t-25-8z', '#11192a') + `<circle cx="60" cy="25" r="5" fill="#e9b044" ${S}/>`,
};
const FACE = {
  stubble: (c) => `<path d="M34 66q2 26 26 28 24-2 26-28-4 6-10 6H44q-6 0-10-6z" fill="${c}" opacity=".28"/>`,
  moustache: (c) => fill('M60 72q-6-5-13-1-3 3-7 3 6 6 13 4 5-1 7-4 2 3 7 4 7 2 13-4-4 0-7-3-7-4-13 1z', c),
  pencil: (c) => line('M50 74q6-4 10-1 4-3 10 1', 2.6, c),
  goatee: (c) => fill('M52 86q8 4 16 0 0 12-8 14-8-2-8-14z', c) + line('M50 74q6-4 10-1 4-3 10 1', 2.6, c),
  beard: (c) => fill('M33 60q2 8 9 10 6-4 18-3 12-1 18 3 7-2 9-10 3 40-27 44-30-4-27-44z', c),
};
const glassLine = (d) => line(d, 2.6, '#3b2d25');
const GLASSES = {
  round: `<g fill="#dff3f055" stroke="#3b2d25" stroke-width="2.600"><circle cx="48" cy="60" r="9"/><circle cx="72" cy="60" r="9"/></g>` + glassLine('M57 59q3-2 6 0M39 58l-6-2M81 58l6-2'),
  half: `<g fill="#dff3f055" stroke="#b98d3e" stroke-width="2.200"><path d="M39 64h18q0 8-9 8t-9-8zM63 64h18q0 8-9 8t-9-8z"/></g>` + line('M57 65q3-2 6 0', 2.2, '#b98d3e'),
  mono: `<circle cx="72" cy="60" r="9.500" fill="#dff3f055" stroke="#d6a43e" stroke-width="2.600"/>` + line('M80 66q6 16 2 36', 1.6, '#d6a43e'),
};
const EXTRA = {
  apron: fill('M38 112h44v34H38z', '#efe6d2') + line('M40 112L46 100M80 112l-6-12', 3, '#efe6d2'),
  brooch: fill('M46 98l14 16 14-16 6 8-20 18-20-18z', '#f3ead6') + `<circle cx="60" cy="117" r="4" fill="#d14d6a" ${S}/>`,
  zip: line('M60 108v38', 3, '#d8cdb4') + fill('M44 99l16 11 16-11 6 9-22 12-22-12z', '#00000030'),
  buttons: fill('M44 99l16 14 16-14 5 9-21 16-21-16z', '#00000038') + `<g fill="#e9b044" ${S} stroke-width="1.500"><circle cx="50" cy="128" r="3"/><circle cx="70" cy="128" r="3"/><circle cx="50" cy="140" r="3"/><circle cx="70" cy="140" r="3"/></g>`,
  tie: fill('M46 99l14 14 14-14 4 6-18 41-18-41z', '#f1eadb') + fill('M56 111h8l3 24-7 11-7-11z', '#a5362c'),
  comb: fill('M46 99l14 12 14-12 5 7-19 14-19-14z', '#ffffff80') + fill('M78 122h14v14H78z', '#c8c2b2') + line('M82 122v-9M86 122v-7M90 122v-9', 2),
  pin: fill('M46 99l14 12 14-12 5 7-19 14-19-14z', '#fff') + line('M82 124v10M77 129h10', 4, '#c8452f'),
  tape: line('M42 104q-4 22 2 40M78 104q4 22-2 40', 6, K) + line('M42 104q-4 22 2 40M78 104q4 22-2 40', 3.4, '#f0cf5a'),
  wool: fill('M42 96q18 10 36 0l2 12q-20 12-40 0z', '#ffffff2e') + line('M34 122q26 10 52 0M30 134q30 10 60 0', 2, '#00000040'),
  bow: fill('M46 99l14 12 14-12 5 8-19 12-19-12z', '#f1eadb') + fill('M60 114l-13-7v14zM60 114l13-7v14z', '#8b2f3b') + `<circle cx="60" cy="114" r="3" fill="#6b1f2b"/>`,
  pearls: `<g fill="#fffaf0" stroke="${K}" stroke-width="1.200">${[[43, 101], [48, 107], [54, 111], [60, 112.5], [66, 111], [72, 107], [77, 101]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.200"/>`).join('')}</g>`,
  scarf: fill('M40 96q20 14 40 0 6 8 2 14-22 12-44 0-4-6 2-14z', '#d6923a') + fill('M66 110l12-2 6 30-12 4z', '#b9742a'),
  strap: line('M34 108l40 40', 8, K) + line('M34 108l40 40', 4.6, '#a4723f') + fill('M46 99l14 12 14-12 5 7-19 14-19-14z', '#ffffff50'),
  coat: fill('M44 98l16 22 16-22 10 10-18 38H52L34 108z', '#a97b2c') + line('M60 120v26', 2.4),
};

const FEATURES = {
  calm: line('M42 50q6-4 11-1M67 49q5-3 11 1', 2.8) + eyes(60, 2.6) + line('M53 82q7 3 14 0', 2.6),
  nervous: line('M42 49q5-5 12-6M66 43q7 1 12 6', 2.8) + eyes(60, 3.6, '#fff') + line('M50 84q3-5 6 0t6 0 6 0', 2.6) +
    `<path class="sweat" d="M91 38q7 10 0 14-7-4 0-14z" fill="#9ed8ee" ${S} stroke-width="1.600"/>`,
  happy: line('M41 47q6-6 12-2M67 45q6-4 12 2', 2.8) + line('M42 61q6-7 12 0M66 61q6-7 12 0', 3) + fill('M49 79q11 4 22 0-2 13-11 13t-11-13z', '#7c2a28') + `<path d="M52 81q8 2 16 0l-1 3H53z" fill="#fff"/>`,
};
function eyes(y, r, white) {
  return [48, 72].map((x) => (white ? `<ellipse cx="${x}" cy="${y}" rx="6" ry="6.500" fill="${white}" ${S} stroke-width="1.800"/>` : '') +
    `<circle cx="${x + (white ? 1.5 : 0)}" cy="${y}" r="${r}" fill="${K}"/><circle cx="${x + 1.2}" cy="${y - 1.2}" r="1" fill="#fff"/>`).join('');
}

export function portrait(look, mood = 'calm') {
  const [skin, hair, hairHex, hat, face, glasses, coatHex, extra] = look.split(' ');
  const [base, dark] = SKIN[skin];
  const [hc, coat] = [`#${hairHex}`, `#${coatHex}`];
  const id = `k-${look.replace(/\W+/g, '_')}-${mood}`;
  const body = 'M8 148q0-32 26-40l14-6h24l14 6q26 8 26 40z';
  const head = 'M34 56q0-28 26-28t26 28q0 22-9 32-8 9-17 9t-17-9q-9-10-9-32z';
  return `<svg viewBox="0 0 120 146" preserveAspectRatio="xMidYMax meet" aria-hidden="true">` +
    `<clipPath id="${id}"><path d="${body}"/><path d="${head}"/></clipPath>` +
    (HAIR_BACK[hair] ? fill(HAIR_BACK[hair], hc) : '') +
    fill(body, coat) + fill('M48 88h24v14q-12 12-24 0z', dark) + (EXTRA[extra] ?? '') +
    fill('M35 58q-8-4-8 4t8 10zM85 58q8-4 8 4t-8 10z', base) + fill(head, base) +
    `<ellipse cx="43" cy="72" rx="6" ry="4" fill="#d8573f" opacity=".28"/><ellipse cx="77" cy="72" rx="6" ry="4" fill="#d8573f" opacity=".28"/>` +
    (FACE[face]?.(hc) ?? '') + line('M60 60q-5 9 1 10', 2.2, dark) + FEATURES[mood] +
    (HAIR[hair] ? fill(HAIR[hair], hc) : '') + (GLASSES[glasses] ?? '') + (HATS[hat] ?? '') +
    // Lamba soldan vurur: sağ yan gölgede, sol kenar sıcak.
    `<g clip-path="url(#${id})"><path d="M72 20q10 30 2 62-4 14-16 20l30 46h40V20z" fill="#1b1440" opacity=".2"/><path d="M8 148q0-32 26-40 0-90 8-60-6 30 2 48-26 14-26 52z" fill="#ffd98a" opacity=".22"/></g></svg>`;
}
