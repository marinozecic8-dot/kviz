// The host screen. This is what gets mirrored to the TV, so an answer is only
// drawn after "Pokaži odgovor" or a correct answer.
import { VALUES, initialState, ranking, stageDone, tileKey, formatPrice, answerSeconds, nextQuiz } from './game.js';
import { STAGES, stageNames } from './questions.js';
import { firebaseConfig } from './config.js';
import { openStore, newRoomCode } from './store.js';
import { el, tileGrid, score, logo, bottle } from './dom.js';
import { soundFor, play } from './sound.js';
import { checkItem } from './list.js';
import { initMusic, chooseMusic, useBuiltInSong, toggleMusic, setMusicPhase, usesOwnSong, hasLobbySong, isMuted } from './music.js';

const app = document.getElementById('app');
const SAVED = 'kviz-host-room';
const OPEN_SECONDS = 3;      // from the question appearing until buzzing opens

let store, code, state, stopWatching;
let editing = '';        // player whose score is being changed
let timer = null, secondsLeft = 0, secondsTotal = 1, timedFor = '', presented = '';
let shownQuestion = '', shownRound = '';   // so that animations play only once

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
  state = undefined;
  shownQuestion = shownRound = '';
  stopWatching = store.watch(code, (s) => {
    const before = state;
    state = s;
    if (!state) return;
    play(soundFor(before, state));
    update();
  });
}

function update() {
  setMusicPhase(state.phase);
  const cur = state.current;
  // A tile was picked (here or on a phone): add its question to the room.
  if (state.phase === 'reading' && !cur.kind) {
    const key = tileKey(state.stage, cur.cat, cur.points);
    if (presented !== key) {
      presented = key;
      const { kind } = STAGES[state.stage].categories[cur.cat];
      const { q, img } = clueFor(cur);
      send({ type: 'present', kind, question: q, ...(img && { img }) });
    }
    return;
  }
  if (state.phase !== 'reading') presented = '';
  if (state.phase !== 'wheel') wheelFor = '';
  // Back in the lobby: forget what was already drawn, so a replay starts clean.
  if (state.phase === 'lobby') shownQuestion = shownRound = listTurn = '';
  runTimer();
  autoOpen();
  render();
}

function runTimer() {
  const id = state.phase === 'answering' ? `${state.current.buzzed}-${state.current.points}` : '';
  if (id === timedFor) return;
  timedFor = id;
  clearInterval(timer);
  if (!id) return;
  secondsTotal = secondsLeft = answerSeconds(state.current.kind);
  timer = setInterval(() => {
    secondsLeft -= 1;
    document.querySelector('.lights')?.replaceWith(lights());
    if (secondsLeft <= 0) {
      clearInterval(timer);
      play('timeup');
    }
  }, 1000);
}

// Buzzing opens by itself a moment after the question appears.
let opening = null, openingFor = '', openLeft = 0;

function autoOpen() {
  const cur = state.current;
  const id = state.phase === 'reading' ? `${code}-${state.stage}-${cur.cat}-${cur.points}` : '';
  if (id === openingFor) return;
  openingFor = id;
  clearInterval(opening);
  if (!id) return;
  openLeft = OPEN_SECONDS;
  opening = setInterval(() => {
    openLeft -= 1;
    if (openLeft > 0) return document.querySelector('.countdown')?.replaceWith(countdown());
    clearInterval(opening);
    send({ type: 'open' });
  }, 1000);
}

const countdown = () => el('p', { class: 'countdown' },
  `${state.current.kind === 'price' ? 'Pogađanje' : 'Javljanje'} se otvara za ${openLeft}…`);

// Nine lamps that go out from the edges towards the middle, as on TV.
function lights() {
  const lit = Math.ceil((Math.max(secondsLeft, 0) / secondsTotal) * 5);
  return el('div', { class: 'lights' },
    Array.from({ length: 9 }, (_, i) => el('i', { class: Math.abs(i - 4) < lit ? 'on' : '' })));
}

const button = (label, onclick, cls = '', disabled = false) =>
  el('button', { class: `btn ${cls}`, onclick, disabled }, label);

// Start the same game over: the players stay, points and played questions go.
const resetButton = () => button('↺ Reset', () => {
  if (confirm('Krenuti ispočetka? Bodovi i odigrana pitanja se brišu, igrači ostaju.')) send({ type: 'reset' });
}, 'small');

// Full screen and sideways, as a TV wants it. Android allows both; iPhones
// allow neither, so there the phone has to be turned by hand.
async function goWide() {
  try {
    if (!document.fullscreenElement) await document.documentElement.requestFullscreen?.();
    await screen.orientation?.lock?.('landscape');
  } catch { /* not supported on this device */ }
}

function fullscreen() {
  if (document.fullscreenElement) document.exitFullscreen();
  else goWide();
}

// Kept outside the redrawn page, so choosing a file is never interrupted.
let songFor = 'game';
const songPicker = el('input', {
  type: 'file', accept: 'audio/*', hidden: true,
  onchange: async (e) => {
    if (e.target.files[0]) await chooseMusic(songFor, e.target.files[0]);
    e.target.value = '';
    if (state) render();
  },
});
document.body.append(songPicker);
const pickSong = (slot) => { songFor = slot; songPicker.click(); };

// The lobby song, played by YouTube's own player, which has to stay visible.
// It lives outside the redrawn page, so someone joining does not restart it.
const LOBBY_VIDEO = 'yyDMMFxImrA';   // "Lobby - Library of Ruina OST"
const lobbySong = el('div', { class: 'video' });
document.body.append(lobbySong);

function showLobbySong(on) {
  if (!on) lobbySong.replaceChildren();
  else if (!lobbySong.firstChild) {
    lobbySong.append(el('iframe', {
      src: `https://www.youtube-nocookie.com/embed/${LOBBY_VIDEO}?loop=1&playlist=${LOBBY_VIDEO}&playsinline=1&rel=0`,
      title: 'Pjesma za lobby', allow: 'autoplay; encrypted-media', referrerpolicy: 'strict-origin-when-cross-origin',
    }), el('small', { class: 'credit' }, '▶ Pritisni za pjesmu u lobiju'));
  }
  document.body.classList.toggle('with-video', on);
}

const muteButton = () => button(isMuted() ? '🔇' : '🔊', () => { toggleMusic(); render(); }, 'small');

function banner() {
  return store.practice
    ? el('div', { class: 'banner' }, 'Probni način: radi samo na ovom uređaju. Dodaj Firebase postavke (UPUTE.md).')
    : null;
}

function scoreBar() {
  const cur = state.current;
  const podiums = ranking(state)
    // Keep podiums in the order people joined by name, so they do not jump around.
    .sort((a, b) => a.name.localeCompare(b.name, 'hr'))
    .map((p) => {
      const marks = [
        p.id === state.chooser && state.phase === 'board' && 'chooser',
        cur?.buzzed === p.id && state.phase === 'answering' && 'ringing',
        cur?.excluded[p.id] && 'out',
        cur?.winners[p.id] && 'won',
      ].filter(Boolean).join(' ');
      return el('button', {
        class: `podium ${marks}`,
        onclick: () => { editing = editing === p.id ? '' : p.id; render(); },
      }, score(p.score), el('span', {}, p.name));
    });
  const edit = state.players[editing]
    ? el('div', { class: 'edit' },
        el('span', {}, nameOf(editing)),
        button('−100', () => send({ type: 'adjust', id: editing, delta: -100 }), 'small'),
        button('+100', () => send({ type: 'adjust', id: editing, delta: 100 }), 'small'),
        button('Izbaci', () => { send({ type: 'kick', id: editing }); editing = ''; }, 'small bad'))
    : null;
  return el('footer', {}, edit, el('div', { class: 'podiums' }, podiums));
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
      logo(),
      el('p', {}, 'Skeniraj kod ili otvori stranicu i upiši:'),
      el('div', { class: 'code' }, code),
      el('p', { class: 'url' }, url),
      el('div', { class: 'row' }, state.stages.map((s, i) => button(`${i + 1}. kviz: ${s.name}`,
        () => send({ type: 'setStage', stage: i }), i === state.stage ? 'small chosen' : 'small'))),
      button('Počni kviz', () => {
        goWide();
        const ids = players.map(([id]) => id);
        send({ type: 'start', first: ids[Math.floor(Math.random() * ids.length)] });
        keepAwake();
      }, 'good', players.length === 0),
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
        button('Cijeli zaslon', fullscreen, 'small'),
        button('Nova soba', newRoom, 'small'),
        button('Spremljena igra', resumeRoom, 'small'),
        button('🎵 Pjesma za lobby', () => pickSong('lobby'), 'small'),
        button('🎵 Pjesma za igru', () => pickSong('game'), 'small'),
        usesOwnSong() ? button('↩ Izvorne pjesme', async () => { await useBuiltInSong(); render(); }, 'small') : null,
        muteButton()),
      // The licence of the built-in song asks for this credit.
      el('small', { class: 'credit' }, 'Glazba: „Sneaky Snitch”, Kevin MacLeod (incompetech.com), CC BY 4.0')));
}

// Saved games stay in the database. This device remembers the last room by
// itself; the code brings it back on any other one.
async function resumeRoom() {
  const next = prompt('Upiši kod sobe koju želiš nastaviti')?.trim().toUpperCase();
  if (!next) return;
  if (!await store.exists(next).catch(() => false)) return alert('Ta soba ne postoji. Provjeri kod.');
  localStorage.setItem(SAVED, next);
  open(next);
}

// The end of the first quiz: its standings, until the second one is started.
function halftime() {
  return el('section', { class: 'end' },
    el('h1', {}, `Kraj ${state.stage + 1}. kviza`),
    el('p', {}, 'Bodovi su spremljeni. Slobodno odmorite.'),
    el('ol', { class: 'standings' }, ranking(state).map((p) => el('li', {}, el('span', {}, p.name), score(p.score)))),
    el('p', { class: 'dim' }, `Kod sobe: ${code}. Sljedeći kviz kreće s novim bodovima, a na kraju se zbrajaju.`),
    el('div', { class: 'row' },
      button(`Počni ${nextQuiz(state) + 1}. kviz`, () => { goWide(); send({ type: 'nextStage' }); keepAwake(); }, 'good'),
      button('Konačni poredak', () => send({ type: 'finish' })),
      button('⛶', fullscreen),
      resetButton()));
}

function board() {
  const stage = state.stages[state.stage];
  const last = nextQuiz(state) < 0;
  const used = (cat, points) => !!state.used[tileKey(state.stage, cat, points)];
  const fresh = !Object.keys(state.used).some((k) => k.startsWith(`${state.stage}-`));
  const round = `${code}-${state.stage}`;
  const intro = fresh && shownRound !== round;
  shownRound = round;
  return el('section', { class: 'board' },
    el('header', {},
      el('strong', {}, `${state.stage + 1}. kviz: ${stage.name}`),
      el('span', {}, state.chooser ? `Bira: ${nameOf(state.chooser)}` : 'Bira voditelj'),
      el('span', { class: 'row' },
        stageDone(state)
          ? button(last ? 'Konačni poredak' : `Kraj ${state.stage + 1}. kviza`, () => send({ type: 'nextStage' }), 'good small')
          : null,
        resetButton(),
        muteButton(),
        button('⛶', fullscreen, 'small'))),
    tileGrid(state, VALUES, used, (cat, points) => send({ type: 'pick', by: 'host', cat, points }), intro),
    scoreBar(),
    intro
      ? el('div', { class: 'splash', onanimationend: (e) => { if (e.target === e.currentTarget) e.target.remove(); } },
          el('span', {}, `${state.stage + 1}. kviz`), el('strong', {}, stage.name))
      : null);
}

// "Nabroji 5": the host types what the player says. The panel is built once per
// turn and reused, so a redraw does not wipe what is being typed.
let listTurn = '', listPanel = null;

function itemList(turn, accept) {
  if (turn === listTurn) return listPanel;
  listTurn = turn;
  const said = [];
  const counter = el('strong', { class: 'count' });
  const items = el('div', { class: 'items' });
  const input = el('input', { name: 'item', placeholder: 'Upiši što je rekao/la…', autocomplete: 'off', enterkeyhint: 'enter' });
  const draw = () => {
    const good = said.filter((s) => s.ok).length;
    counter.textContent = `${Math.min(good, 5)} / 5`;
    counter.classList.toggle('full', good >= 5);
    items.replaceChildren(...said.map((s) => el('button', {
      type: 'button',
      class: s.ok ? 'item ok' : 'item',
      // Not on the list: the host can still accept it, or take an accepted one back.
      onclick: () => { s.ok = !s.ok; draw(); },
    }, `${s.ok ? '✓' : '✗'} ${s.text}`)));
  };
  draw();
  listPanel = el('form', {
    class: 'list',
    onsubmit: (e) => {
      e.preventDefault();
      const item = checkItem(input.value, accept, said);
      if (item) said.push(item);
      input.value = '';
      draw();
    },
  }, el('div', { class: 'row' }, input, el('button', { class: 'btn small', type: 'submit' }, 'Provjeri'), counter), items);
  return listPanel;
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
    status = countdown();
    controls = [hintButton, button('Preskoči', answer)];
  } else if (phase === 'open' && price) {
    status = el('p', { class: 'status' }, `Igra: ${guesses} od ${Object.keys(state.players).length}`);
    controls = [button('Otkrij cijenu', () => send({ type: 'closeGuessing', target: clue.a }), 'good', guesses === 0),
      button('Preskoči', answer)];
  } else if (phase === 'open') {
    status = el('p', { class: 'status' }, '🔔 Javljanje je otvoreno!');
    controls = [hintButton, button('Pokaži odgovor', answer)];
  } else if (phase === 'answering') {
    status = el('div', {}, el('p', { class: 'who' }, `${nameOf(cur.buzzed)} odgovara!`), lights(),
      cur.kind === 'list' ? itemList(`${code}-${cur.cat}-${cur.points}-${cur.buzzed}`, clue.accept) : null);
    controls = [button('✓ Točno', () => send({ type: 'correct', answer: clue.a }), 'good'), button('✗ Krivo', () => send({ type: 'wrong' }), 'bad'), hintButton];
  } else {
    // Everyone answering wrong ends here without the answer yet.
    const winners = Object.keys(cur.winners).map(nameOf).join(', ');
    status = el('div', {},
      cur.answer === undefined
        ? el('p', { class: 'dim' }, 'Nitko nije pogodio.')
        : el('p', { class: 'answer' }, price ? `Cijena: ${formatPrice(cur.answer)} €` : cur.answer),
      winners ? el('p', { class: 'who' }, `+${cur.points}: ${winners}`) : null,
      price ? el('p', { class: 'dim' }, Object.entries(cur.guesses)
        .map(([id, v]) => `${nameOf(id)}: ${formatPrice(v)} €`).join(' · ')) : null);
    controls = [cur.answer === undefined ? button('Pokaži odgovor', answer) : null,
      button('Dalje', () => send({ type: 'done' }), 'good')];
  }

  // Zoom out of the tile the first time this question is drawn.
  const key = `${code}-${state.stage}-${cur.cat}-${cur.points}`;
  const enter = shownQuestion !== key;
  shownQuestion = key;
  const origin = `${(cur.cat + 0.5) * 20}% ${(VALUES.indexOf(cur.points) + 1.5) * 12.5}%`;

  return el('section', { class: enter ? 'question enter' : 'question', style: `transform-origin:${origin}` },
    el('header', {}, el('strong', {}, `${category} · ${cur.points}`)),
    el('div', { class: cur.img ? 'body picture' : 'body' },
      // Only the shape shows until the answer is out.
      cur.img ? bottle(cur.img, cur.answer !== undefined) : null,
      el('div', { class: 'text' },
        el('h1', {}, cur.question),
        cur.hints.length ? el('ol', { class: 'hints' }, cur.hints.map((h) => el('li', {}, h))) : null,
        status)),
    el('div', { class: 'row controls' }, controls, resetButton()),
    scoreBar());
}

// "1. kviz + 2. kviz" under each total.
const parts = (p) => (p.past?.length ? el('small', {}, [...p.past, p.score].join(' + ')) : null);

function end() {
  const all = ranking(state);
  // Second, first, third: the winner stands in the middle.
  const steps = [1, 0, 2].filter((i) => all[i]).map((i) =>
    el('div', { class: `step place${i + 1}` },
      el('span', { class: 'medal' }, ['🥇', '🥈', '🥉'][i]),
      el('span', { class: 'name' }, all[i].name),
      score(all[i].total),
      parts(all[i])));
  return el('section', { class: 'end' },
    el('div', { class: 'confetti' },
      Array.from({ length: 40 }, (_, i) => el('i', { style: `--x:${(i * 37) % 100};--d:${(i % 10) / 4}s;--h:${(i * 53) % 360}` }))),
    el('h1', {}, 'Pobjednici'),
    el('div', { class: 'steps' }, steps),
    el('p', { class: 'rest' }, all.slice(3).map((p, i) => `${i + 4}. ${p.name} ${p.total}`).join('   ·   ')),
    el('div', { class: 'row' },
      button('Nova igra (isti igrači)', () => confirm('Bodovi će se obrisati. Nastaviti?') && send({ type: 'reset' }), 'good'),
      button('Nova soba', () => confirm('Ova igra ostaje spremljena pod kodom ' + code + '. Otvoriti novu sobu?') && newRoom())));
}

// The draw for who starts. Built once, so that a redraw does not restart the spin.
let wheelFor = '', wheelView = null;

function wheel() {
  if (wheelFor === code && wheelView) return wheelView;
  wheelFor = code;
  const players = Object.entries(state.players);
  const slice = 360 / players.length;
  const at = Math.max(players.findIndex(([id]) => id === state.chooser), 0);
  const colors = ['#e8b10a', '#2740e0', '#1c9e55', '#c92a3f', '#7a3fd1', '#0f8fa8'];
  // Two neighbours never share a colour, also where the circle closes.
  const color = (i) => colors[(i === players.length - 1 && i % colors.length === 0 && i > 0 ? 1 : i) % colors.length];
  const disc = el('div', {
    class: 'disc',
    style: `background:conic-gradient(${players.map((_, i) => `${color(i)} ${i * slice}deg ${(i + 1) * slice}deg`).join(',')})`,
  }, players.map(([, p], i) => el('span', { style: `transform:rotate(${(i + 0.5) * slice - 90}deg)` }, p.name)));
  const result = el('p', { class: 'result' }, 'Tko počinje?');
  wheelView = el('section', { class: 'wheel' },
    el('h1', {}, 'Kolo sreće'),
    el('div', { class: 'spinner' }, el('i', { class: 'pointer' }), disc),
    result);

  // Stop with the drawn player's slice under the pointer, a little off centre.
  const stop = 6 * 360 - (at + 0.5) * slice + (Math.random() - 0.5) * slice * 0.7;
  const spin = disc.animate([{ transform: 'rotate(0deg)' }, { transform: `rotate(${stop}deg)` }],
    { duration: 5000, delay: 600, easing: 'cubic-bezier(.12, .7, .1, 1)', fill: 'both' });
  const round = code;
  spin.finished.then(() => {
    result.textContent = `Prvi bira: ${players[at][1].name}!`;
    result.classList.add('won');
    play('right');
    setTimeout(() => {
      if (round === code && state.phase === 'wheel') send({ type: 'spun' });
    }, 2500);
  });
  return wheelView;
}

// Only shown (by CSS) while the phone is held upright.
const turnHint = () => el('button', { class: 'turnhint', onclick: goWide }, '🔄 Okreni mobitel vodoravno za TV');

function render() {
  showLobbySong(state.phase === 'lobby' && !hasLobbySong());
  const view = state.phase === 'lobby' ? lobby()
    : state.phase === 'wheel' ? wheel()
    : state.phase === 'board' ? board()
    : state.phase === 'break' ? halftime()
    : state.phase === 'end' ? end()
    : question();
  if (view === wheelView && view.isConnected) return;
  app.replaceChildren(...[banner(), turnHint(), view].filter(Boolean));
}

async function keepAwake() {
  try { await navigator.wakeLock?.request('screen'); } catch { /* optional */ }
}
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') keepAwake();
});

try {
  store = await openStore(firebaseConfig);
  initMusic(() => state && render());
  const saved = localStorage.getItem(SAVED);
  if (saved && await store.exists(saved)) open(saved);
  else await newRoom();
} catch (err) {
  showError(err);
}
