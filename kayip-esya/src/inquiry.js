import { caseStars } from './game.js';
import { itemSvg } from './art.js';
import { portrait } from './people.js';

const MOOD = { caught: 'nervous', soft: 'nervous', confirm: 'happy' };
const WRONG = ['“Bunun benim sözümle ne ilgisi var?”', '“Evet, öyle. Ben başka bir şey mi dedim?”', '“Beni boşuna suçluyorsun.”'];

/** Kişinin son gösterilen ize verdiği cevap. */
export function reply(person, result, clue) {
  if (result === 'caught') return person.confess;
  if (result === 'confirm') return '“İşte bu! Onu benden başka kim bilebilir?”';
  if (result === 'soft') return '“Şey… bu tek başına bir şey kanıtlamaz.” Ama gözlerini kaçırıyor.';
  return WRONG[clue];
}

/** Sorgu ekranı. sel: seçili kişi, last: {result, text} son cevap. */
export function inquiry(state, c, sel, last, room = '') {
  const p = c.claimants[sel];
  const gone = (i) => state.eliminated.includes(i);
  const stars = caseStars(state);
  const left = c.claimants.length - state.eliminated.length;
  const asks = p && !gone(sel);
  const text = last?.text ?? (p ? (gone(sel) ? p.confess : p.statement) : 'Üç kişi de “benim” diyor. Birine dokun, dinle. Sonra sözüyle çelişen izi göster.');
  return `<section class="inquiry">
    <header><span class="mini">${itemSvg(c.id, c.maxLevel, c.maxLevel)}</span><h2>${c.item} kimin?</h2>
      <span class="stars" role="img" aria-label="${stars} yıldız">${[1, 2, 3].map((n) => `<i class="${n <= stars ? 'on' : ''}">★</i>`).join('')}</span>
      <button type="button" data-close aria-label="Rafa dön">✕</button></header>
    <div class="stand"><div class="room">${room}</div>${c.claimants.map((x, i) => {
      const mood = gone(i) ? 'nervous' : i === sel && last ? MOOD[last.result] ?? 'calm' : 'calm';
      const cls = [i === sel ? 'sel' : '', gone(i) ? 'gone' : '', i === sel && last ? last.result : ''].join(' ');
      return `<button type="button" data-person="${i}" class="${cls}" aria-pressed="${i === sel}">${portrait(x.look, mood)}<b>${x.name}</b></button>`;
    }).join('')}</div>
    <div class="speech" role="status">${p ? `<b>${p.name}${gone(sel) ? ' (yalanı ortaya çıktı)' : ''}</b>` : ''}<p>${text}</p></div>
    <div class="evidence">${c.clues.map((t, i) => {
      const open = state.clues[i];
      const used = p && state.tried.includes(`${sel}-${i}`);
      return `<button type="button" data-clue="${i}" ${open && asks && !used ? '' : 'disabled'} class="${used ? 'used' : ''}">${open ? t : 'Bir iz daha var. Büyüteçle bakarsan görürsün.'}</button>`;
    }).join('')}</div>
    <button type="button" data-give class="main" ${asks ? '' : 'disabled'}>${
      !p ? 'Önce birini dinle' : !asks ? 'Diğerlerini dinle' : left === 1 ? 'Eşyayı sahibine ver' : 'Eşyayı bu kişiye ver'}</button>
  </section>`;
}
