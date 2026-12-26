import { play } from './sound.js';

const GUARD_MS = 350; // art arda dokunuş kareyi okunmadan geçmesin

/** Ara sahne: kareleri sırayla gösterir. Bitince, geçilince ya da Esc ile done çağrılır. */
export function film(root, frames, done, endLabel = 'Başla') {
  const el = document.createElement('dialog');
  el.className = 'film';
  let i = -1;
  let last = 0;
  const next = () => {
    if (performance.now() - last < GUARD_MS && i >= 0) return;
    last = performance.now();
    i += 1;
    if (i >= frames.length) return el.close();
    if (i) play('page');
    el.innerHTML = `<div class="shot">${frames[i].svg}</div><p role="status">${frames[i].text}</p>
      <div class="bar"><button type="button" class="skip">Geç</button>
      <button type="button" class="next">${i === frames.length - 1 ? endLabel : 'Devam'}</button></div>`;
    el.querySelector('.next').focus();
  };
  el.addEventListener('click', (e) => (e.target.closest('.skip') ? el.close() : next()));
  el.addEventListener('close', () => {
    el.remove();
    done?.();
  });
  root.append(el);
  el.showModal();
  next();
}
