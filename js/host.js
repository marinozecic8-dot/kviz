// The host screen. This is what gets mirrored to the TV, so an answer is only
// drawn after "Pokaži odgovor" or a correct answer.
import { VALUES, initialState, ranking, stageDone, tileKey } from './game.js';
import { STAGES, stageNames } from './questions.js';
import { firebaseConfig } from './config.js';
import { openStore, newRoomCode } from './store.js';
import { el, tileGrid } from './dom.js';

const app = document.getElementById('app');
const SAVED = 'kviz-host-room';
const SECONDS = { normal: 10, list: 20, clues: 10 };

let store, code, state, stopWatching;
let editing = '';        // player whose score is being changed
let timer = null, secondsLeft = 0, timedFor = '', presented = '';

const send = (action) => store.send(code, action).catch(showError);
const clueFor = (cur) => STAGES[state.stage].categories[cur.cat].clues[cur.points];
const nameOf = (id) => state.players[id]?.name || '';

function showError(err) {
  console.error(err);
  app.replaceChildren(el('div', { class: 'center' },
    el('h2', {}, 'Nešto ne radi'),
    el('p', {}, String(err.message || err)),
    el('button', { class: 'btn', onclick: () => location.reload() }, 'Pokušaj ponovno')));
}

async function newRoom() {
  let next;
  do next = newRoomCode(); while (await store.exists(next));
  await store.create(next, initialState(stageNames(STAGES)));
  localStorage.setItem(SAVED, next);
  open(next);
}

function open(next) {
  stopWatching?.();
  code = next;
  stopWatching = store.watch(code, (s) => {
    state = s;
    if (state) update();
  });
}

function update() {
  const cur = state.current;
  // A tile was picked (here or on a phone): add its question to the room.
  if (state.phase === 'reading' && !cur.kind) {
    const key = tileKey(state.stage, cur.cat, cur.points);
    if (presented !== key) {
      presented = key;
      const { kind } = STAGES[state.stage].categories[cur.cat];
      send({ type: 'present', kind, question: clueFor(cur).q });
    }
    return;
  }
  if (state.phase !== 'reading') presented = '';
  runTimer();
  render();
}

function runTimer() {
  const id = state.phase === 'answering' ? `${state.current.buzzed}-${state.current.points}` : '';
  if (id === timedFor) return;
  timedFor = id;
  clearInterval(timer);
  if (!id) return;
  beep(880, 0.25);
  secondsLeft = SECONDS[state.current.kind] || 10;
  timer = setInterval(() => {
    secondsLeft -= 1;
    const node = document.getElementById('timer');
    if (node) node.textContent = String(Math.max(secondsLeft, 0));
    if (secondsLeft <= 0) {
      clearInterval(timer);
      beep(220, 0.6);
    }
  }, 1000);
}

let audio;
function beep(freq, length) {
  try {
    audio ||= new AudioContext();
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.2, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + length);
    osc.connect(gain).connect(audio.destination);
    osc.start();
    osc.stop(audio.currentTime + length);
  } catch { /* sound is optional */ }
}

const button = (label, onclick, cls = '', disabled = false) =>
  el('button', { class: `btn ${cls}`, onclick, disabled }, label);

function fullscreen() {
  if (document.fullscreenElement) document.exitFullscreen();
  else document.documentElement.requestFullscreen?.();
}

function banner() {
  return store.practice
    ? el('div', { class: 'banner' }, 'Probni način: radi samo na ovom uređaju. Dodaj Firebase postavke (UPUTE.md).')
    : null;
}

function scoreBar() {
  const players = ranking(state);
  const chips = players.map((p) => el('button', {
    class: p.id === state.chooser ? 'chip chooser' : 'chip',
    onclick: () => { editing = editing === p.id ? '' : p.id; render(); },
  }, `${p.name} ${p.score}`));
  const edit = state.players[editing]
    ? el('div', { class: 'edit' },
        el('span', {}, nameOf(editing)),
        button('−100', () => send({ type: 'adjust', id: editing, delta: -100 }), 'small'),
        button('+100', () => send({ type: 'adjust', id: editing, delta: 100 }), 'small'),
        button('Izbaci', () => { send({ type: 'kick', id: editing }); editing = ''; }, 'small bad'))
    : null;
  return el('footer', {}, edit, el('div', { class: 'chips' }, chips));
}

function lobby() {
  const url = new URL(`index.html?soba=${code}`, location.href).href;
  const qr = qrcode(0, 'M');
  qr.addData(url);
  qr.make();
  const players = Object.entries(state.players);
  return el('section', { class: 'lobby' },
    el('img', { class: 'qr', src: qr.createDataURL(8, 16), alt: 'QR kod za ulazak' }),
    el('div', {},
      el('p', {}, 'Skeniraj kod ili otvori stranicu i upiši:'),
      el('div', { class: 'code' }, code),
      el('p', { class: 'url' }, url),
      el('div', { class: 'chips' }, players.length
        ? players.map(([id, p]) => el('button', {
            class: 'chip', title: 'Izbaci', onclick: () => send({ type: 'kick', id }),
          }, `${p.name} ✕`))
        : el('span', { class: 'dim' }, 'Čekamo igrače…')),
      el('label', { class: 'check' },
        el('input', {
          type: 'checkbox', checked: state.penalty,
          onchange: (e) => send({ type: 'setPenalty', on: e.target.checked }),
        }),
        'Krivi odgovor oduzima bodove'),
      el('div', { class: 'row' },
        button('Počni kviz', () => {
          const ids = players.map(([id]) => id);
          send({ type: 'start', first: ids[Math.floor(Math.random() * ids.length)] });
          keepAwake();
        }, 'good', players.length === 0),
        button('Cijeli zaslon', fullscreen),
        button('Nova soba', newRoom))));
}

function board() {
  const stage = state.stages[state.stage];
  const last = state.stage === state.stages.length - 1;
  const used = (cat, points) => !!state.used[tileKey(state.stage, cat, points)];
  return el('section', { class: 'board' },
    el('header', {},
      el('strong', {}, `${state.stage + 1}. krug: ${stage.name}`),
      el('span', {}, state.chooser ? `Bira: ${nameOf(state.chooser)}` : 'Bira voditelj'),
      el('span', { class: 'row' },
        stageDone(state)
          ? button(last ? 'Konačni poredak' : 'Sljedeći krug', () => send({ type: 'nextStage' }), 'good small')
          : null,
        button('⛶', fullscreen, 'small'))),
    tileGrid(state, VALUES, used, (cat, points) => send({ type: 'pick', by: 'host', cat, points })),
    scoreBar());
}

function question() {
  const cur = state.current;
  const { phase } = state;
  const price = cur.kind === 'price';
  const clue = clueFor(cur);
  const category = state.stages[state.stage].categories[cur.cat];
  const guesses = Object.keys(cur.guesses).length;
  const answer = () => send({ type: 'showAnswer', answer: clue.a });
  const moreHints = cur.kind === 'clues' && cur.hints.length < clue.hints.length;
  const hintButton = moreHints
    ? button(`Trag ${cur.hints.length + 1}`, () => send({ type: 'hint', text: clue.hints[cur.hints.length] }))
    : null;

  let status = null;
  let controls = [];
  if (phase === 'reading') {
    status = el('p', { class: 'dim' }, 'Pročitaj pitanje, zatim otvori.');
    controls = [button(price ? 'Otvori pogađanje' : 'Otvori javljanje', () => send({ type: 'open' }), 'good'),
      hintButton, button('Preskoči', answer)];
  } else if (phase === 'open' && price) {
    status = el('p', { class: 'status' }, `Pogodaka: ${guesses} / ${Object.keys(state.players).length}`);
    controls = [button('Otkrij cijenu', () => send({ type: 'closeGuessing', target: clue.a }), 'good', guesses === 0),
      button('Preskoči', answer)];
  } else if (phase === 'open') {
    status = el('p', { class: 'status' }, '🔔 Javljanje je otvoreno!');
    controls = [hintButton, button('Pokaži odgovor', answer)];
  } else if (phase === 'answering') {
    status = el('p', { class: 'who' }, `🔔 ${nameOf(cur.buzzed)} odgovara! `,
      el('span', { id: 'timer' }, String(Math.max(secondsLeft, 0))));
    controls = [button('✓ Točno', () => send({ type: 'correct', answer: clue.a }), 'good'), button('✗ Krivo', () => send({ type: 'wrong' }), 'bad'), hintButton];
  } else {
    // Everyone answering wrong ends here without the answer yet.
    const winners = Object.keys(cur.winners).map(nameOf).join(', ');
    status = el('div', {},
      cur.answer === undefined
        ? el('p', { class: 'dim' }, 'Nitko nije pogodio.')
        : el('p', { class: 'answer' }, price ? `Cijena: ${cur.answer} €` : cur.answer),
      winners ? el('p', { class: 'who' }, `+${cur.points}: ${winners}`) : null,
      price ? el('p', { class: 'dim' }, Object.entries(cur.guesses)
        .map(([id, v]) => `${nameOf(id)}: ${v} €`).join(' · ')) : null);
    controls = [cur.answer === undefined ? button('Pokaži odgovor', answer) : null,
      button('Dalje', () => send({ type: 'done' }), 'good')];
  }

  return el('section', { class: 'question' },
    el('header', {}, el('strong', {}, `${category} · ${cur.points}`)),
    el('div', { class: 'body' },
      el('h1', {}, cur.question),
      cur.hints.length ? el('ol', { class: 'hints' }, cur.hints.map((h) => el('li', {}, h))) : null,
      status),
    el('div', { class: 'row controls' }, controls),
    scoreBar());
}

function end() {
  return el('section', { class: 'end center' },
    el('h1', {}, '🏆 Konačni poredak'),
    el('ol', {}, ranking(state).map((p) => el('li', {}, `${p.name} – ${p.score}`))),
    el('div', { class: 'row' },
      button('Nova igra (isti igrači)', () => send({ type: 'reset' }), 'good'),
      button('Nova soba', newRoom)));
}

function render() {
  const view = state.phase === 'lobby' ? lobby()
    : state.phase === 'board' ? board()
    : state.phase === 'end' ? end()
    : question();
  app.replaceChildren(...[banner(), view].filter(Boolean));
}

async function keepAwake() {
  try { await navigator.wakeLock?.request('screen'); } catch { /* optional */ }
}
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') keepAwake();
});

try {
  store = await openStore(firebaseConfig);
  const saved = localStorage.getItem(SAVED);
  if (saved && await store.exists(saved)) open(saved);
  else await newRoom();
} catch (err) {
  showError(err);
}
