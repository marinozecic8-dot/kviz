// A player's phone: join, buzz, guess prices, and pick the next tile after winning.
import { VALUES, parsePrice, formatPrice, ranking, tileKey } from './game.js';
import { firebaseConfig } from './config.js';
import { openStore } from './store.js';
import { el, tileGrid, score, logo, bottle } from './dom.js';

const app = document.getElementById('app');
let store, code, id, state, stopWatching;
let joining = false;
let lockedUntil = 0;
let lastAlert = '';
let drawn = '';

// Practice mode runs several players in one browser, so each tab needs its own identity.
const memory = () => (store.practice ? sessionStorage : localStorage);

function makeId() {
  let saved = memory().getItem('kviz-player-id');
  if (!saved) {
    saved = `p${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
    memory().setItem('kviz-player-id', saved);
  }
  return saved;
}

const send = (action) => store.send(code, action).catch((err) => {
  console.error(err);
  alert('Nema veze s kvizom. Provjeri internet i pokušaj ponovno.');
});

function watch(next) {
  stopWatching?.();
  code = next;
  stopWatching = store.watch(code, (s) => { state = s; render(); });
}

function joinForm(message) {
  const params = new URLSearchParams(location.search);
  const codeInput = el('input', {
    name: 'code', maxlength: 4, placeholder: 'KOD SOBE', autocapitalize: 'characters',
    value: (params.get('soba') || code || '').toUpperCase(),
  });
  const nameInput = el('input', {
    name: 'name', maxlength: 16, placeholder: 'Tvoje ime',
    value: memory().getItem('kviz-name') || '',
  });
  const note = el('p', { class: 'warn' }, message || '');
  async function submit(e) {
    e.preventDefault();
    const room = codeInput.value.trim().toUpperCase();
    const name = nameInput.value.trim();
    if (!room || !name) { note.textContent = 'Upiši kod sobe i ime.'; return; }
    if (!await store.exists(room)) { note.textContent = 'Ta soba ne postoji. Provjeri kod na TV-u.'; return; }
    memory().setItem('kviz-name', name);
    memory().setItem('kviz-room', room);
    joining = true;
    watch(room);
    await send({ type: 'join', id, name });
    joining = false;
    render();
  }
  return el('form', { class: 'join center', onsubmit: submit },
    logo(), codeInput, nameInput,
    el('button', { class: 'btn good', type: 'submit' }, 'Uđi'), note);
}

function buzzer(label, onpress, cls = '') {
  return el('button', { class: `buzzer ${cls}`, onpointerdown: onpress }, label);
}

function view() {
  const me = state.players[id];
  const cur = state.current;
  const myTurn = state.chooser === id;

  if (state.phase === 'lobby') return el('p', { class: 'big center' }, 'Prijavljen si. Čekaj početak na TV-u.');

  if (state.phase === 'wheel') return el('p', { class: 'big center' }, 'Kolo se vrti… gledaj TV! 🎡');

  if (state.phase === 'board') {
    if (!myTurn) {
      return el('p', { class: 'big center' },
        state.chooser ? `${state.players[state.chooser]?.name} bira pitanje…` : 'Voditelj bira pitanje…');
    }
    const used = (cat, points) => !!state.used[tileKey(state.stage, cat, points)];
    return el('div', { class: 'pick' },
      el('p', { class: 'big' }, 'Ti biraš! 👇'),
      tileGrid(state, VALUES, used, (cat, points) => send({ type: 'pick', by: id, cat, points })));
  }

  if (state.phase === 'break') {
    return el('div', { class: 'center' },
      el('h1', {}, `Kraj ${state.stage + 1}. kviza`),
      el('p', { class: 'big' }, score(me.score), ' bodova'),
      el('p', { class: 'dim' }, 'Bodovi su spremljeni. Čekaj sljedeći kviz.'));
  }

  if (state.phase === 'end') {
    const ranked = ranking(state);
    const place = ranked.findIndex((p) => p.id === id) + 1;
    return el('div', { class: 'center' }, el('h1', {}, `${place}. mjesto`), el('p', { class: 'big' }, score(ranked[place - 1].total), ' bodova'));
  }

  const head = el('div', {},
    el('p', { class: 'dim' }, `${state.stages[state.stage].categories[cur.cat]} · ${cur.points}`),
    el('p', { class: 'q' }, cur.question || ''),
    cur.img ? bottle(cur.img, cur.answer !== undefined) : null,
    cur.hints.length ? el('ol', { class: 'hints' }, cur.hints.map((h) => el('li', {}, h))) : null);
  let body;

  if (state.phase === 'reading') {
    // Pressing before the host opens costs a short lock, as on TV quiz shows.
    body = buzzer('Čekaj…', () => { lockedUntil = Date.now() + 1000; }, 'wait');
  } else if (state.phase === 'open' && cur.kind === 'price') {
    const input = el('input', { inputmode: 'decimal', placeholder: 'npr. 25,50', name: 'price' });
    const note = el('p', { class: 'warn' });
    body = el('form', {
      class: 'guess',
      onsubmit: (e) => {
        e.preventDefault();
        const value = parsePrice(input.value);
        if (value === null) { note.textContent = 'Upiši samo broj, npr. 25,50'; return; }
        send({ type: 'guess', id, value });
      },
    },
      el('p', { class: 'dim' }, `Ne moraš igrati. Najbliži dobiva ${cur.points}${state.penalty ? `, ostali koji su igrali gube ${cur.points}` : ''}.`),
      cur.guesses[id] !== undefined ? el('p', { class: 'big' }, `Tvoj pogodak: ${formatPrice(cur.guesses[id])} €`) : null,
      input, el('button', { class: 'btn good', type: 'submit' }, 'Pošalji'), note);
  } else if (state.phase === 'open') {
    body = cur.excluded[id]
      ? el('p', { class: 'big center' }, 'Krivo. Ovo pitanje preskačeš.')
      : buzzer('JAVI SE!', () => {
          if (Date.now() >= lockedUntil) send({ type: 'buzz', id });
        });
  } else if (state.phase === 'answering') {
    body = cur.buzzed === id
      ? el('div', { class: 'turn' }, 'TI ODGOVARAŠ!')
      : el('p', { class: 'big center' }, `${state.players[cur.buzzed]?.name} odgovara…`);
  } else {
    body = el('div', { class: 'center' },
      cur.answer !== undefined
        ? el('p', { class: 'answer' }, cur.kind === 'price' ? `${formatPrice(cur.answer)} €` : cur.answer)
        : el('p', { class: 'big' }, 'Nitko nije pogodio.'),
      cur.winners[id] ? el('p', { class: 'big' }, `🎉 +${cur.points}`) : null);
  }
  return el('div', { class: 'play' }, head, body);
}

function render() {
  const me = state?.players[id];
  if (!state || !me) {
    if (joining) return;
    // Keep what is being typed if the form is already on screen.
    if (!app.querySelector('form.join')) {
      const message = code && !state ? 'Soba više ne postoji.' : '';
      app.replaceChildren(joinForm(message));
    }
    drawn = '';
    return;
  }
  // Redraw only when something this phone shows has changed.
  const snapshot = JSON.stringify([state.phase, state.stage, state.chooser, state.used, me,
    state.current, state.phase === 'end' ? state.players : null]);
  if (snapshot === drawn) return;
  drawn = snapshot;

  const alertKey = state.phase === 'answering' && state.current.buzzed === id ? `${state.current.points}` : '';
  if (alertKey && alertKey !== lastAlert) navigator.vibrate?.(300);
  lastAlert = alertKey;

  const typed = app.querySelector('input[name=price]')?.value;
  app.replaceChildren(...[
    store.practice ? el('div', { class: 'banner' }, 'Probni način') : null,
    el('header', { class: 'nametag' }, el('strong', {}, me.name),
      me.past?.length && state.phase !== 'end' ? el('small', {}, `Prošli kviz: ${me.past[me.past.length - 1]}`) : null,
      score(me.score, 'span')),
    view(),
  ].filter(Boolean));
  const field = app.querySelector('input[name=price]');
  if (field && typed) field.value = typed;
}

async function start() {
  store = await openStore(firebaseConfig);
  id = makeId();
  const fromUrl = new URLSearchParams(location.search).get('soba')?.toUpperCase();
  const saved = memory().getItem('kviz-room');
  // Returning to the same room (after a reload or a locked phone) goes straight back in.
  if (saved && (!fromUrl || fromUrl === saved) && await store.exists(saved)) watch(saved);
  else app.replaceChildren(joinForm());
}

start().catch((err) => {
  console.error(err);
  app.replaceChildren(el('p', { class: 'center warn' }, 'Kviz se ne može učitati. Provjeri internet i osvježi stranicu.'));
});
