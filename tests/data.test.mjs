import { test } from 'node:test';
import assert from 'node:assert/strict';
import { VALUES, initialState } from '../js/game.js';
import { STAGES, stageNames } from '../js/questions.js';
import { createLocalStore, newRoomCode } from '../js/store.js';

test('there are two stages of five categories', () => {
  assert.equal(STAGES.length, 2);
  for (const stage of STAGES) assert.equal(stage.categories.length, 5);
});

test('every category has a usable question for every point value', () => {
  for (const { name, kind, clues } of STAGES.flatMap((s) => s.categories)) {
    assert.ok(['normal', 'list', 'price', 'clues'].includes(kind), name);
    for (const v of VALUES) {
      const c = clues[v];
      assert.ok(c?.q, `${name} ${v} question`);
      if (kind === 'price') assert.ok(Number.isFinite(c.a), `${name} ${v} price`);
      else assert.ok(c.a, `${name} ${v} answer`);
      if (kind === 'clues') assert.ok(c.hints.length > 0, `${name} ${v} hints`);
    }
  }
});

test('stageNames keeps only names for the shared state', () => {
  assert.deepEqual(Object.keys(stageNames(STAGES)[0]), ['name', 'categories']);
  assert.equal(typeof stageNames(STAGES)[0].categories[0], 'string');
});

test('room codes are four easy-to-read letters', () => {
  for (let i = 0; i < 50; i++) assert.match(newRoomCode(), /^[ABCDEFGHJKLMNPRSTUVZ]{4}$/);
});

const memory = () => {
  const m = new Map();
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) };
};

test('the practice store saves actions and tells watchers', async () => {
  const store = createLocalStore(memory());
  const seen = [];
  assert.equal(await store.exists('ABCD'), false);
  await store.create('ABCD', initialState(stageNames(STAGES)));
  assert.equal(await store.exists('ABCD'), true);
  const stop = store.watch('ABCD', (s) => seen.push(s));
  await store.send('ABCD', { type: 'join', id: 'a', name: 'Ana' });
  assert.equal(seen.at(-1).players.a.name, 'Ana');
  stop();
});

test('sending to a room that does not exist creates nothing', async () => {
  const store = createLocalStore(memory());
  await store.send('ZZZZ', { type: 'join', id: 'a', name: 'Ana' });
  assert.equal(await store.exists('ZZZZ'), false);
});

const byName = (name) => STAGES.flatMap((s) => s.categories).find((c) => c.name === name).clues;

test('no placeholder questions are left and no question repeats', () => {
  const all = STAGES.flatMap((s) => s.categories).flatMap((c) => VALUES.map((v) => c.clues[v]));
  for (const c of all) assert.doesNotMatch(`${c.q} ${c.a}`, /ovdje dolazi/);
  const questions = all.filter((c) => !c.hints).map((c) => c.q);
  assert.equal(new Set(questions).size, questions.length);
});

test('every scrambled word uses exactly the letters of its answer', () => {
  const sorted = (w) => [...w].sort().join('');
  for (const v of VALUES) {
    const { q, a } = byName('Pomiješana slova')[v];
    const scrambled = q.replace('Složi riječ: ', '');
    assert.equal(sorted(scrambled), sorted(a), a);
    assert.notEqual(scrambled, a);
  }
});

test('no bottle hint gives away the name', () => {
  for (const v of VALUES) {
    const { a, hints } = byName('Pogodi alkohol')[v];
    assert.equal(hints.length, 3);
    for (const h of hints) assert.ok(!h.toLowerCase().includes(a.toLowerCase()), `${a}: ${h}`);
  }
});

test('every "name five" question has enough accepted answers', () => {
  for (const v of VALUES) assert.ok(byName('Nabroji 5')[v].accept.length >= 10, String(v));
});

test('every bottle question has its picture', async () => {
  const { existsSync } = await import('node:fs');
  for (const v of VALUES) {
    const { img } = byName('Pogodi alkohol')[v];
    assert.ok(existsSync(new URL(`../img/${img}.webp`, import.meta.url)), img);
  }
});
