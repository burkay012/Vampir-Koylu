import { CASES } from './cases.js';
import { MAX, refill, msToNext } from './energy.js';
import { newGame, tapBox, move, useLens, deliver, confront, caseStars, isComplete, boxKinds, CELLS, LENS_MAX, REWARD } from './game.js';
import { load, save } from './save.js';
import { itemSvg, lensSvg, crateSvg } from './art.js';
import { portrait } from './people.js';
import { office, OPENING, FINALE } from './scenes.js';
import { film } from './film.js';
import { inquiry, reply } from './inquiry.js';
import { play, muted, toggleMute } from './sound.js';

const LOCKED = ['Bu iz iki parça birleşince açılır.', 'Bu iz eşya belirginleşince açılır.', 'Bu iz için büyüteç yap ve ona dokun.'];
const DRAG_START_PX = 8;
const TAP_GUARD_MS = 500; // hızlı ikinci dokunuş yeni açılan pencerede seçim yapmasın
const TOAST_MS = 3600;

export function start(root, storage) {
  root.innerHTML = `
    <div class="scene"><div id="office"></div>
      <header>
        <div id="energy"></div>
        <h1 id="title"></h1>
        <button id="letters" type="button"></button>
        <button id="sound" type="button" aria-label="Sesi kapat"></button>
      </header>
    </div>
    <div id="traces">${LOCKED.map((_, i) => `<button type="button" data-trace="${i}"></button>`).join('')}</div>
    <div id="board">${Array.from({ length: CELLS }, (_, i) => `<div class="cell" data-cell="${i}"></div>`).join('')}</div>
    <footer>
      <p id="hint"></p>
      <div class="actions">
        <button id="box" type="button">${crateSvg}<span></span></button>
        <button id="deliver" type="button">Sahibini bul</button>
      </div>
    </footer>
    <div id="toast" role="alert"></div>
    <p class="turn">Oyunu görmek için telefonu dik tut.</p>
    <dialog id="paper"></dialog>
    <svg width="0" height="0" aria-hidden="true" class="defs"><filter id="vol" x="-10%" y="-10%" width="120%" height="120%">
      <feOffset in="SourceAlpha" dx="-1.200" dy="-1.800" result="o"/><feComposite in="SourceAlpha" in2="o" operator="out" result="edge"/>
      <feGaussianBlur in="edge" stdDeviation=".8"/><feColorMatrix values="0 0 0 0 .1 0 0 0 0 .05 0 0 0 0 .15 0 0 0 .55 0"/><feComposite in2="SourceAlpha" operator="in" result="shade"/>
      <feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="shade"/></feMerge></filter></svg>`;
  const $ = (s) => root.querySelector(s);
  const board = $('#board');
  const cells = [...root.querySelectorAll('[data-cell]')];
  const dialog = $('#paper');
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

  const looksOf = (ids) => ids.map((id) => CASES.find((c) => c.id === id)).map((c) => c.claimants[c.owner].look);
  let officeKey = null;

  function render() {
    const c = current();
    const complete = !state.done && isComplete(state, CASES);
    if (officeKey !== state.letters.length) {
      officeKey = state.letters.length;
      $('#office').innerHTML = office(looksOf(state.letters));
    }
    $('#title').innerHTML = `<small>Eşya ${state.caseIndex + 1} / ${CASES.length}</small>${complete || state.done ? c.item : 'Bu ne?'}`;
    $('#letters').innerHTML = `<b>✉ ${state.letters.length}</b><small>★ ${state.stars}</small>`;
    $('#letters').setAttribute('aria-label', `Mektup: ${state.letters.length} parça, ${state.stars} yıldız`);
    root.querySelectorAll('[data-trace]').forEach((el, i) => {
      el.classList.toggle('open', state.clues[i]);
      el.textContent = state.clues[i] ? `${i + 1}. iz` : i === 2 ? 'Büyüteç izi' : `${i + 1}. iz kapalı`;
    });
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

  function renderSound() {
    $('#sound').setAttribute('aria-pressed', String(muted()));
    $('#sound').innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/>${
      muted() ? '<path d="M16 9l5 6M21 9l-5 6"/>' : '<path d="M16 9q3 3 0 6M18.500 6.500q5 5.500 0 11"/>'}</svg>`;
  }

  let toastTimer;
  function toast(text) {
    $('#toast').textContent = text;
    $('#toast').classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => $('#toast').classList.remove('show'), TOAST_MS);
  }

  // --- pencereler ---
  let onClose = null;
  function show(html, { after = null, kind = 'paper', guard = false } = {}) {
    onClose = after;
    dialog.className = kind;
    dialog.innerHTML = html;
    if (!dialog.open) dialog.showModal();
    root.classList.add('covered'); // arkadaki animasyonlar boşuna çalışmasın
    dialog.scrollTop = 0;
    if (guard) {
      const el = dialog.firstElementChild;
      el.inert = true;
      setTimeout(() => { el.inert = false; }, TAP_GUARD_MS);
    }
  }
  dialog.addEventListener('close', () => {
    dialog.innerHTML = '';
    root.classList.remove('covered');
    const top = $('.scene header'); // kapatma düğmesine ikinci dokunuş alttaki düğmeye geçmesin
    top.inert = true;
    setTimeout(() => { top.inert = false; }, TAP_GUARD_MS);
    const f = onClose;
    onClose = null;
    f?.();
  });
  dialog.addEventListener('click', (e) => {
    const hit = (s) => e.target.closest(s);
    if (hit('[data-close]')) return dialog.close();
    if (hit('.reveal')) return openInquiry();
    if (hit('#restart')) return askRestart();
    if (hit('#restart-yes')) return restart();
    if (hit('[data-person]')) return listen(Number(hit('[data-person]').dataset.person));
    if (hit('[data-clue]')) return present(Number(hit('[data-clue]').dataset.clue));
    if (hit('[data-give]')) return give();
  });

  const showEnding = () =>
    show(`<div class="hero">${itemSvg('pusula', 1, 1)}</div><h2>Nazım Bey nerede?</h2>
      <p>2. bölümde denize açılıyoruz. Bu bölümde topladığın yıldız: ★ ${state.stars} / ${CASES.length * 3}</p>
      <button class="main" data-close>Kapat</button><button id="restart">Baştan oyna</button>`);
  const showFinale = () => film(root, FINALE, showEnding, 'Bitir');
  const askRestart = () =>
    show(`<div><h2>Baştan başlansın mı?</h2><p>Mektup parçaların ve yıldızların silinir. Enerjin kalır.</p>
      <button class="main" data-close>Vazgeç</button><button id="restart-yes">Evet, baştan başla</button></div>`, { guard: true });
  function restart() {
    const now = Date.now();
    setState({ ...newGame(now), energy: refill(state.energy, now) });
    onClose = null;
    dialog.close();
    film(root, OPENING);
  }

  // --- sorgu ---
  let sel = null;
  function drawInquiry(last = null, guard = false) {
    show(inquiry(state, current(), sel, last, $('#office').innerHTML), { kind: 'full', guard });
  }
  function openInquiry() {
    sel = null;
    drawInquiry(null, true);
  }
  function listen(i) {
    sel = i;
    play('page');
    drawInquiry();
    dialog.querySelector(`[data-person="${i}"]`).focus({ focusVisible: false });
  }
  function present(clue) {
    const r = confront(state, CASES, sel, clue);
    if (r.error) return;
    setState(r.state);
    play({ caught: 'caught', wrong: 'wrong', confirm: 'clue', soft: 'page' }[r.result]);
    if (r.result === 'wrong') navigator.vibrate?.(60);
    drawInquiry({ result: r.result, text: reply(current().claimants[sel], r.result) });
    dialog.querySelector(`[data-person="${sel}"]`).focus({ focusVisible: false });
  }
  function give() {
    const c = current();
    const stars = caseStars(state);
    const r = deliver(state, CASES, sel, Date.now());
    if (r.error) return;
    setState(r.state);
    if (!r.correct) {
      play('wrong');
      return drawInquiry({ result: 'caught', text: c.claimants[sel].confess });
    }
    play('stamp');
    const p = c.claimants[c.owner];
    show(`<div class="given"><div class="hero">${portrait(p.look, 'happy')}${itemSvg(c.id, c.maxLevel, c.maxLevel)}<em>Sahibini buldu</em></div>
      <p class="won" role="img" aria-label="${stars} yıldız">${'★'.repeat(stars)}<i>${'★'.repeat(3 - stars)}</i></p>
      <p><b>${p.name}:</b> ${c.thanks}</p>
      <div class="letter"><small>Nazım Bey'in mektubu, ${state.letters.length}. parça</small><p>${c.letter}</p></div>
      <button class="main" data-close>${state.done ? 'Kapı çalıyor…' : `Sıradaki eşya (+${REWARD} enerji)`}</button></div>`,
    { after: state.done ? showFinale : null, guard: true });
  }

  const showLetters = () =>
    show(`<h2>Nazım Bey'in mektubu</h2>${
      state.letters.length
        ? state.letters.map((id) => CASES.find((k) => k.id === id)).map((k) =>
          `<div class="letter"><p>${k.letter}</p></div><div class="said">${portrait(k.claimants[k.owner].look, 'happy')}<p><b>${k.claimants[k.owner].name}</b> ${k.thanks}</p></div>`).join('')
        : '<p>Henüz parça yok. İlk eşyayı sahibine verince mektup açılmaya başlar.</p>'
    }<button class="main" data-close>Kapat</button>`);

  // --- dokunma ve sürükleme ---
  $('#letters').addEventListener('click', showLetters);
  $('#sound').addEventListener('click', () => {
    toggleMute();
    renderSound();
    play('clue');
  });
  $('#deliver').addEventListener('click', openInquiry);
  $('#traces').addEventListener('click', (e) => {
    const i = e.target.closest('[data-trace]')?.dataset.trace;
    if (i !== undefined) toast(state.clues[i] ? current().clues[i] : LOCKED[i]);
  });
  $('#box').addEventListener('click', () => {
    if (state.done) return showFinale();
    const now = Date.now();
    const r = tapBox(state, CASES, now, Math.random);
    if (r.error === 'energy') return toast(`Enerjin bitti. ${clock(msToNext(state.energy, now))} sonra 1 enerji gelecek.`);
    if (r.error === 'full') return toast('Raflar doldu. Önce aynı parçaları birleştir.');
    if (r.error === 'ready') return toast('Kutuda işine yarayacak parça kalmadı.');
    setState(r.state);
    play('drop');
    const from = $('#box svg').getBoundingClientRect();
    const to = cells[r.cell].getBoundingClientRect();
    const el = cells[r.cell].firstElementChild;
    el.style.setProperty('--dx', `${from.x + from.width / 2 - to.x - to.width / 2}px`);
    el.style.setProperty('--dy', `${from.y - to.y}px`);
    pop(r.cell, 'drop');
  });

  function pop(i, cls) {
    const el = cells[i].firstElementChild;
    if (!el) return;
    el.classList.add(cls);
    el.addEventListener('animationend', () => el.classList.remove(cls), { once: true });
  }
  function sparks(i) {
    const el = document.createElement('div');
    el.className = 'sparks';
    el.innerHTML = Array.from({ length: 10 }, (_, k) => `<i style="--a:${k * 36}deg;--r:${34 + (k % 3) * 12}px"></i>`).join('');
    cells[i].append(el);
    setTimeout(() => el.remove(), 650);
  }

  let drag = null;
  const cellAt = (x, y) => cells.indexOf(document.elementFromPoint(x, y)?.closest('[data-cell]'));
  function endDrag() {
    if (!drag) return;
    drag.ghost?.remove();
    cells[drag.from].classList.remove('lifted');
    cells.forEach((el) => el.classList.remove('target', 'match'));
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
      const a = state.board[drag.from];
      drag.ghost = src.firstElementChild.cloneNode(true);
      drag.ghost.classList.add('ghost');
      drag.ghost.style.width = drag.ghost.style.height = `${src.offsetWidth * 1.2}px`;
      root.append(drag.ghost);
      src.classList.add('lifted');
      const top = a.kind === 'lens' ? LENS_MAX : current().maxLevel;
      state.board.forEach((b, i) => {
        if (i !== drag.from && b?.kind === a.kind && b.level === a.level && a.level < top) cells[i].classList.add('match');
      });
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
        play('clue');
        toast(`Yeni iz: ${current().clues[2]}`);
      }
      return;
    }
    if (to < 0) return;
    const r = move(state, CASES, from, to);
    if (r.state === state) return;
    const wasComplete = isComplete(state, CASES);
    const opened = r.state.clues.findIndex((x, i) => x && !state.clues[i]);
    setState(r.state);
    if (!r.merged) return;
    pop(to, 'merge');
    sparks(to);
    navigator.vibrate?.(12);
    if (!wasComplete && isComplete(state, CASES)) return reveal();
    play(opened >= 0 ? 'clue' : 'merge', state.board[to].level);
    if (opened >= 0) toast(`Yeni iz: ${current().clues[opened]}`);
  });
  board.addEventListener('pointercancel', endDrag);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) endDrag();
    else renderEnergy();
  });

  function reveal() {
    const c = current();
    play('reveal');
    show(`<button type="button" class="reveal"><span class="rays"></span>${itemSvg(c.id, c.maxLevel, c.maxLevel)}
      <small>Demek buymuş</small><strong>${c.item}</strong><span class="go">Üç kişi kapıda bekliyor</span></button>`, { kind: 'full', guard: true });
  }

  setInterval(renderEnergy, 1000);
  render();
  renderSound();
  if (state.done) showEnding();
  else if (!state.caseIndex && state.energy.value >= MAX && state.board.every((p) => !p)) film(root, OPENING);
}

function clock(ms) {
  const s = Math.ceil(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
