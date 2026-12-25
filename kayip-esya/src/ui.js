import { CASES, INTRO, ENDING } from './cases.js';
import { MAX, refill, msToNext } from './energy.js';
import { newGame, tapBox, move, useLens, deliver, isComplete, boxKinds, CELLS, LENS_MAX, REWARD } from './game.js';
import { load, save } from './save.js';
import { itemSvg, lensSvg, crateSvg } from './art.js';

const LOCKED = ['Parçaları birleştirince açılır', 'Eşya belirginleşince açılır', 'Büyüteç yap ve ona dokun'];
const DRAG_START_PX = 8;
const TAP_GUARD_MS = 500; // hızlı ikinci dokunuş yeni açılan pencerede seçim yapmasın

export function start(root, storage) {
  root.innerHTML = `
    <header>
      <div id="energy" role="status"></div>
      <h1 id="title"></h1>
      <button id="letters" type="button"></button>
    </header>
    <ol id="clues"></ol>
    <div id="board">${Array.from({ length: CELLS }, (_, i) => `<div class="cell" data-cell="${i}"></div>`).join('')}</div>
    <footer>
      <p id="hint"></p>
      <div class="actions">
        <button id="box" type="button">${crateSvg}<span></span></button>
        <button id="deliver" type="button">Sahibini bul</button>
      </div>
    </footer>
    <div id="toast" role="alert"></div>
    <dialog></dialog>`;
  const $ = (s) => root.querySelector(s);
  const board = $('#board');
  const cells = [...root.querySelectorAll('[data-cell]')];
  const dialog = $('dialog');
  let state = load(storage, Date.now());

  const current = () => CASES[state.caseIndex];
  const setState = (next) => {
    state = next;
    save(storage, state);
    render();
  };

  // --- çizim ---
  function renderEnergy() {
    const now = Date.now();
    if (now < state.energy.at) { // saat geri alınmış: dolumu bugünden başlat ve kaydet
      state = { ...state, energy: refill(state.energy, now) };
      save(storage, state);
    }
    const ms = msToNext(state.energy, now);
    $('#energy').innerHTML =
      `<b>⚡ ${refill(state.energy, now).value}</b><small>${ms ? `+1: ${clock(ms)}` : 'dolu'}</small>`;
  }

  function hint() {
    if (state.done) return '';
    if (state.board.some((p) => p?.kind === 'lens' && p.level === LENS_MAX) && !state.clues[2]) return 'Büyüteç hazır. Ona dokun.';
    if (state.caseIndex > 0) return '';
    if (isComplete(state, CASES)) return 'Eşya tamam! Sahibini bul.';
    const seen = new Set();
    const pair = state.board.some((p) => p && (seen.has(p.kind + p.level) || !seen.add(p.kind + p.level)));
    if (pair) return 'Aynıları birleştir: birini ötekinin üstüne sürükle.';
    return 'Kutuya dokun, bakalım ne çıkacak.';
  }

  function render() {
    const c = current();
    const complete = !state.done && isComplete(state, CASES);
    $('#title').innerHTML = `<small>Eşya ${state.caseIndex + 1} / ${CASES.length}</small>${complete || state.done ? c.item : 'Bu ne?'}`;
    $('#letters').innerHTML = `<b>✉ ${state.letters.length}</b><small>★ ${state.stars}</small>`;
    $('#letters').setAttribute('aria-label', `Mektup: ${state.letters.length} parça, ${state.stars} yıldız`);
    $('#clues').innerHTML = c.clues
      .map((t, i) => (state.clues[i] ? `<li class="open">${t}</li>` : `<li>${LOCKED[i]}</li>`)).join('');
    cells.forEach((el, i) => {
      const p = state.board[i];
      const key = p ? `${state.caseIndex}-${p.kind}-${p.level}` : '';
      if (el.dataset.key === key) return;
      el.dataset.key = key;
      if (!p) {
        el.innerHTML = '';
        delete el.dataset.level;
        delete el.dataset.kind;
        return;
      }
      el.dataset.level = p.level;
      el.dataset.kind = p.kind;
      const svg = p.kind === 'lens' ? lensSvg(p.level) : itemSvg(c.id, p.level, c.maxLevel);
      el.innerHTML = `<div class="piece">${svg}<i>${p.level}</i></div>`;
    });
    const closed = !state.done && boxKinds(state, CASES).length === 0;
    $('#box').classList.toggle('closed', closed);
    $('#box span').innerHTML = state.done ? 'Son sahneyi aç' : closed ? 'Kutu boşaldı' : 'Kutuyu karıştır<small>1 enerji</small>';
    $('#deliver').hidden = !complete;
    $('#hint').textContent = hint();
    renderEnergy();
  }

  let toastTimer;
  function toast(text) {
    $('#toast').textContent = text;
    $('#toast').classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => $('#toast').classList.remove('show'), 2600);
  }

  // --- pencereler ---
  let onClose = null;
  function show(html, after = null) {
    onClose = after;
    dialog.innerHTML = html;
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
  }
  dialog.addEventListener('close', () => {
    const f = onClose;
    onClose = null;
    f?.();
  });
  dialog.addEventListener('click', (e) => {
    if (e.target.closest('[data-close]')) return dialog.close();
    if (e.target.closest('#restart')) {
      setState(newGame(Date.now()));
      onClose = null;
      dialog.close();
      return showIntro();
    }
    const who = e.target.closest('[data-claimant]');
    if (who) give(Number(who.dataset.claimant));
  });

  const showIntro = () =>
    show(`<h2>Kayıp Eşya Bürosu</h2><p>${INTRO}</p><button class="main" data-close>İşe başla</button>`);

  const showEnding = () =>
    show(`<div class="hero">${itemSvg('pusula', 1, 1)}</div><p>${ENDING}</p><h2>Nazım Bey nerede?</h2>
      <p>2. bölümde aramaya çıkıyoruz. İlk denemede bulduğun sahip: ★ ${state.stars} / ${CASES.length}</p>
      <button class="main" data-close>Kapat</button><button id="restart">Baştan oyna</button>`);

  function showClaimants(message = 'Üç kişi de “benim” diyor. İzlere bak, birini seç.') {
    const c = current();
    const scroll = dialog.open ? dialog.scrollTop : 0;
    show(`<div class="hero">${itemSvg(c.id, c.maxLevel, c.maxLevel)}</div><h2>${c.item} kimin?</h2>
      <ul class="found">${c.clues.map((t, i) => (state.clues[i] ? `<li>${t}</li>` : '')).join('')}</ul>
      ${state.clues[2] ? '' : '<p class="note">Büyüteçle bakarsan bir iz daha bulabilirsin.</p>'}
      <p role="status">${message}</p>
      <div class="people" inert>${c.claimants.map((p, i) => `<button class="who" data-claimant="${i}" ${state.eliminated.includes(i) ? 'disabled' : ''}>
        <b>${p.name}</b><span>${p.statement}</span></button>`).join('')}</div>
      <button data-close>Biraz daha düşün</button>`);
    dialog.scrollTop = scroll;
    if (scroll) dialog.querySelector('[role="status"]').scrollIntoView({ block: 'nearest' });
    const people = dialog.querySelector('.people');
    setTimeout(() => { people.inert = false; }, TAP_GUARD_MS);
  }

  function give(i) {
    const c = current();
    const r = deliver(state, CASES, i, Date.now());
    if (r.error) return;
    setState(r.state);
    if (!r.correct) return showClaimants(`${c.claimants[i].name} eşyaya uzun uzun baktı. “Yok,” dedi, “benimki bu değilmiş.”`);
    show(`<div class="hero given">${itemSvg(c.id, c.maxLevel, c.maxLevel)}<em>Sahibini buldu</em></div>
      <p><b>${c.claimants[i].name}:</b> ${c.thanks}</p>
      <div class="letter"><small>Nazım Bey'in mektubu, ${state.letters.length}. parça</small><p>${c.letter}</p></div>
      <button class="main" data-close>${state.done ? 'Kapı çalıyor…' : `Sıradaki eşya (+${REWARD} enerji)`}</button>`,
    state.done ? showEnding : null);
    const next = dialog.querySelector('[data-close]');
    next.disabled = true;
    setTimeout(() => { next.disabled = false; }, TAP_GUARD_MS);
  }

  const showLetters = () =>
    show(`<h2>Nazım Bey'in mektubu</h2>${
      state.letters.length
        ? `<div class="letter">${state.letters.map((id) => `<p>${CASES.find((k) => k.id === id).letter}</p>`).join('')}</div>`
        : '<p>Henüz parça yok. İlk eşyayı sahibine verince mektup açılmaya başlar.</p>'
    }<button class="main" data-close>Kapat</button>`);

  // --- dokunma ve sürükleme ---
  $('#letters').addEventListener('click', showLetters);
  $('#deliver').addEventListener('click', () => showClaimants());
  $('#box').addEventListener('click', () => {
    if (state.done) return showEnding();
    const now = Date.now();
    const r = tapBox(state, CASES, now, Math.random);
    if (r.error === 'energy') return toast(`Enerjin bitti. ${clock(msToNext(state.energy, now))} sonra 1 enerji gelecek.`);
    if (r.error === 'full') return toast('Raflar doldu. Önce aynı parçaları birleştir.');
    if (r.error === 'ready') return toast('Kutuda işine yarayacak parça kalmadı.');
    setState(r.state);
    pop(r.cell, 'drop');
  });

  function pop(i, cls) {
    const el = cells[i].firstElementChild;
    if (!el) return;
    el.classList.add(cls);
    el.addEventListener('animationend', () => el.classList.remove(cls), { once: true });
  }

  let drag = null;
  const cellAt = (x, y) => cells.indexOf(document.elementFromPoint(x, y)?.closest('[data-cell]'));
  function endDrag() {
    if (!drag) return;
    drag.ghost?.remove();
    cells[drag.from].classList.remove('lifted');
    cells.forEach((el) => el.classList.remove('target'));
    drag = null;
  }
  board.addEventListener('pointerdown', (e) => {
    if (drag || !e.isPrimary) return;
    const from = cellAt(e.clientX, e.clientY);
    if (from < 0 || !state.board[from]) return;
    drag = { from, id: e.pointerId, x: e.clientX, y: e.clientY, ghost: null };
    try { board.setPointerCapture(e.pointerId); } catch { /* işaretçi çoktan kalktı */ }
  });
  board.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    if (!drag.ghost) {
      if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < DRAG_START_PX) return;
      const src = cells[drag.from];
      drag.ghost = src.firstElementChild.cloneNode(true);
      drag.ghost.classList.add('ghost');
      drag.ghost.style.width = drag.ghost.style.height = `${src.offsetWidth * 1.15}px`;
      root.append(drag.ghost);
      src.classList.add('lifted');
    }
    drag.ghost.style.left = `${e.clientX}px`;
    drag.ghost.style.top = `${e.clientY}px`;
    const over = cellAt(e.clientX, e.clientY);
    cells.forEach((el, i) => el.classList.toggle('target', i === over && i !== drag.from));
  });
  board.addEventListener('pointerup', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const { from, ghost } = drag;
    const to = cellAt(e.clientX, e.clientY);
    endDrag();
    if (!ghost) {
      const r = useLens(state, from);
      if (r.state !== state) {
        setState(r.state);
        toast('Yeni bir iz buldun!');
      }
      return;
    }
    if (to < 0) return;
    const r = move(state, CASES, from, to);
    if (r.state === state) return;
    const wasComplete = isComplete(state, CASES);
    const opened = r.state.clues.some((x, i) => x && !state.clues[i]);
    setState(r.state);
    if (!r.merged) return;
    pop(to, 'merge');
    navigator.vibrate?.(12);
    if (!wasComplete && isComplete(state, CASES)) toast(`Demek buymuş: ${current().item}!`);
    else if (opened) toast('Yeni bir iz buldun!');
  });
  board.addEventListener('pointercancel', endDrag);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) endDrag();
    else renderEnergy();
  });

  setInterval(renderEnergy, 1000);
  render();
  if (state.done) showEnding();
  else if (state.caseIndex === 0 && state.energy.value === MAX && state.board.every((p) => !p)) showIntro();
}

function clock(ms) {
  const s = Math.ceil(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
