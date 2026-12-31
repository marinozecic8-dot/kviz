// All game rules live here. reduce() never changes its input.
export const VALUES = [100, 200, 300, 400, 500, 600, 700];
const NAME_MAX = 16;

// Time to answer after a buzz. Listing five things takes longer.
export const answerSeconds = (kind) => (kind === 'list' ? 20 : 10);

export const tileKey = (stage, cat, points) => `${stage}-${cat}-${points}`;

export function initialState(stages) {
  return normalize({ phase: 'lobby', stage: 0, stages, chooser: '', penalty: true });
}

// The realtime database drops empty objects, arrays and nulls; put them back.
export function normalize(raw) {
  const s = { ...raw };
  s.stage = s.stage || 0;
  s.chooser = s.chooser || '';
  s.penalty = s.penalty !== false;
  s.players = s.players || {};
  s.used = s.used || {};
  s.played = s.played || {};   // quizzes already finished
  s.current = s.current
    ? {
        ...s.current,
        excluded: s.current.excluded || {},
        guesses: s.current.guesses || {},
        winners: s.current.winners || {},
        hints: s.current.hints || [],
      }
    : null;
  return s;
}

export function parsePrice(text) {
  let t = String(text).replace(/[€\s]/g, '');
  if (t.includes(',')) t = t.replace(/\./g, '').replace(',', '.');
  else if (/^\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, '');
  return /^\d+(\.\d+)?$/.test(t) ? Number(t) : null;
}

export function formatPrice(value) {
  const n = Number(value);
  const [whole, cents] = (Number.isInteger(n) ? String(n) : n.toFixed(2)).split('.');
  const grouped = whole.replace(/\B(?=(\d{3})+$)/g, '.');
  return cents ? `${grouped},${cents}` : grouped;
}

// The quiz still to be played after the current one, or -1.
export const nextQuiz = (state) =>
  state.stages.findIndex((_, i) => i !== state.stage && !state.played?.[i]);

export function stageDone(state) {
  return state.stages[state.stage].categories.every((_, cat) =>
    VALUES.every((points) => state.used?.[tileKey(state.stage, cat, points)]));
}

// "score" is the quiz being played; "past" holds the points of the earlier one.
export const total = (p) => (p.past || []).reduce((sum, n) => sum + n, p.score);

export function ranking(state) {
  return Object.entries(state.players || {})
    .map(([id, p]) => ({ id, ...p, total: total(p) }))
    .sort((a, b) => b.total - a.total || a.name.localeCompare(b.name, 'hr'));
}

const actions = {
  join(s, { id, name }) {
    const clean = String(name || '').trim().slice(0, NAME_MAX);
    if (!clean) return;
    s.players[id] = { ...s.players[id], name: clean, score: s.players[id]?.score || 0 };
  },

  setPenalty(s, { on }) {
    s.penalty = !!on;
  },

  setStage(s, { stage }) {
    if (s.phase === 'lobby' && s.stages[stage]) s.stage = stage;
  },

  // The wheel on the TV shows who was drawn; "spun" opens the board after it stops.
  start(s, { first }) {
    if (s.phase !== 'lobby') return;
    s.phase = 'wheel';
    s.chooser = s.players[first] ? first : '';
  },

  spun(s) {
    if (s.phase === 'wheel') s.phase = 'board';
  },

  pick(s, { by, cat, points }) {
    if (s.phase !== 'board') return;
    if (by !== 'host' && by !== s.chooser) return;
    if (!s.stages[s.stage].categories[cat] || !VALUES.includes(points)) return;
    const key = tileKey(s.stage, cat, points);
    if (s.used[key]) return;
    s.used[key] = true;
    s.phase = 'reading';
    s.current = { cat, points, excluded: {}, guesses: {}, winners: {}, hints: [] };
  },

  present(s, { kind, question, img }) {
    if (s.phase !== 'reading') return;
    s.current.kind = kind;
    s.current.question = question;
    if (img) s.current.img = img;
  },

  open(s) {
    if (s.phase === 'reading' && s.current.kind) s.phase = 'open';
  },

  buzz(s, { id }) {
    if (s.phase !== 'open' || s.current.kind === 'price') return;
    if (!s.players[id] || s.current.excluded[id]) return;
    s.phase = 'answering';
    s.current.buzzed = id;
  },

  guess(s, { id, value }) {
    if (s.phase !== 'open' || s.current.kind !== 'price') return;
    if (!s.players[id] || !Number.isFinite(value)) return;
    s.current.guesses[id] = value;
  },

  closeGuessing(s, { target }) {
    if (s.phase !== 'open' || s.current.kind !== 'price') return;
    const guesses = Object.entries(s.current.guesses).filter(([id]) => s.players[id]);
    // Round to cents so that equal distances really are equal.
    const distance = (v) => Math.round(Math.abs(v - target) * 100);
    const best = Math.min(...guesses.map(([, v]) => distance(v)));
    for (const [id, value] of guesses) {
      if (distance(value) === best) {
        s.players[id].score += s.current.points;
        s.current.winners[id] = true;
      } else if (s.penalty) {
        // Only those who chose to play can lose.
        s.players[id].score -= s.current.points;
      }
    }
    const first = Object.keys(s.current.winners)[0];
    if (first) s.chooser = first;
    s.current.answer = String(target);
    s.phase = 'reveal';
  },

  hint(s, { text }) {
    if (s.current && ['reading', 'open', 'answering'].includes(s.phase)) s.current.hints.push(text);
  },

  correct(s, { answer }) {
    if (s.phase !== 'answering') return;
    if (answer !== undefined) s.current.answer = String(answer);
    const id = s.current.buzzed;
    s.players[id].score += s.current.points;
    s.current.winners[id] = true;
    s.chooser = id;
    s.phase = 'reveal';
  },

  wrong(s) {
    if (s.phase !== 'answering') return;
    const id = s.current.buzzed;
    if (s.penalty) s.players[id].score -= s.current.points;
    s.current.excluded[id] = true;
    reopen(s);
  },

  showAnswer(s, { answer }) {
    if (!['reading', 'open', 'answering', 'reveal'].includes(s.phase)) return;
    s.current.answer = String(answer);
    s.phase = 'reveal';
  },

  done(s) {
    if (s.phase !== 'reveal') return;
    s.phase = 'board';
    s.current = null;
  },

  // Between two quizzes the game waits in "break", for as long as people like.
  nextStage(s) {
    const next = nextQuiz(s);
    if (s.phase === 'board') {
      s.phase = next >= 0 ? 'break' : 'end';
    } else if (s.phase === 'break' && next >= 0) {
      for (const p of Object.values(s.players)) {
        p.past = [...(p.past || []), p.score];
        p.score = 0;
      }
      s.played[s.stage] = true;
      s.stage = next;
      s.phase = 'board';
    }
  },

  finish(s) {
    if (s.phase === 'break') s.phase = 'end';
  },

  adjust(s, { id, delta }) {
    if (s.players[id]) s.players[id].score += delta;
  },

  kick(s, { id }) {
    if (!s.players[id]) return;
    delete s.players[id];
    if (s.chooser === id) s.chooser = '';
    if (s.current) {
      delete s.current.guesses[id];
      delete s.current.winners[id];
    }
    if (s.phase === 'answering' && s.current.buzzed === id) reopen(s);
  },

  reset(s) {
    for (const p of Object.values(s.players)) {
      p.score = 0;
      delete p.past;
    }
    s.phase = 'lobby';
    s.stage = 0;
    s.chooser = '';
    s.used = {};
    s.played = {};
    s.current = null;
  },
};

function reopen(s) {
  delete s.current.buzzed;
  const someoneLeft = Object.keys(s.players).some((id) => !s.current.excluded[id]);
  s.phase = someoneLeft ? 'open' : 'reveal';
}

export function reduce(state, action) {
  if (!state) return state;
  const next = normalize(structuredClone(state));
  actions[action.type]?.(next, action);
  return next;
}
