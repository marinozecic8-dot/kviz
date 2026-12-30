// Shares one room between all phones. Firebase when configured, otherwise a
// practice store that only works between tabs of one browser.
import { reduce, normalize } from './game.js';

const LETTERS = 'ABCDEFGHJKLMNPRSTUVZ';
const SDK = 'https://www.gstatic.com/firebasejs/12.4.0';

export const newRoomCode = () =>
  Array.from({ length: 4 }, () => LETTERS[Math.floor(Math.random() * LETTERS.length)]).join('');

export function createLocalStore(storage) {
  const key = (code) => `kviz-room-${code}`;
  const watchers = new Map();
  const read = (code) => {
    const raw = storage.getItem(key(code));
    return raw ? normalize(JSON.parse(raw)) : null;
  };
  const tell = (code) => watchers.get(code)?.forEach((cb) => cb(read(code)));
  const write = (code, state) => {
    storage.setItem(key(code), JSON.stringify(state));
    tell(code);
  };
  globalThis.window?.addEventListener('storage', (e) => {
    for (const code of watchers.keys()) if (e.key === key(code)) tell(code);
  });
  return {
    practice: true,
    async exists(code) { return read(code) !== null; },
    async create(code, state) { write(code, state); },
    async send(code, action) {
      const state = read(code);
      if (state) write(code, reduce(state, action));
    },
    watch(code, cb) {
      if (!watchers.has(code)) watchers.set(code, new Set());
      watchers.get(code).add(cb);
      cb(read(code));
      return () => watchers.get(code).delete(cb);
    },
  };
}

async function createFirebaseStore(config) {
  const { initializeApp } = await import(`${SDK}/firebase-app.js`);
  const db = await import(`${SDK}/firebase-database.js`);
  const database = db.getDatabase(initializeApp(config));
  if (config.emulator) db.connectDatabaseEmulator(database, ...config.emulator);
  const room = (code) => db.ref(database, `rooms/${code}`);
  return {
    practice: false,
    async exists(code) { return (await db.get(room(code))).exists(); },
    async create(code, state) { await db.set(room(code), state); },
    // A transaction makes the database decide who buzzed first.
    async send(code, action) {
      await db.runTransaction(room(code),
        (state) => (state === null ? null : reduce(state, action)),
        { applyLocally: false });
    },
    watch(code, cb) {
      return db.onValue(room(code), (snap) => cb(snap.exists() ? normalize(snap.val()) : null));
    },
  };
}

export async function openStore(config) {
  return config.databaseURL ? createFirebaseStore(config) : createLocalStore(window.localStorage);
}
