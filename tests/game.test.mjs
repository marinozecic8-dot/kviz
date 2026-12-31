import { test } from 'node:test';
import assert from 'node:assert/strict';
import { VALUES, initialState, reduce, normalize, parsePrice, formatPrice, tileKey, stageDone, ranking, answerSeconds } from '../js/game.js';

const STAGES = [
  { name: 'Prva', categories: ['A', 'B', 'C', 'D', 'E'] },
  { name: 'Druga', categories: ['F', 'G', 'H', 'I', 'J'] },
];
const run = (s, ...actions) => actions.reduce(reduce, s);
const join = (id, name = id) => ({ type: 'join', id, name });
const lobby = () => run(initialState(STAGES), join('ana', 'Ana'), join('marko', 'Marko'));
const wheel = () => run(lobby(), { type: 'start', first: 'ana' });
const board = () => run(wheel(), { type: 'spun' });
const reading = (kind = 'normal', points = 300) =>
  run(board(), { type: 'pick', by: 'ana', cat: 0, points }, { type: 'present', kind, question: 'Q?' });
const open = (kind, points) => run(reading(kind, points), { type: 'open' });
const answering = (id = 'marko') => run(open(), { type: 'buzz', id });

test('point values run from 100 to 700', () => {
  assert.deepEqual(VALUES, [100, 200, 300, 400, 500, 600, 700]);
});

test('players join the lobby with zero points', () => {
  const s = lobby();
  assert.equal(s.phase, 'lobby');
  assert.equal(s.players.ana.name, 'Ana');
  assert.equal(s.players.marko.score, 0);
});

test('rejoining keeps the score and updates the name', () => {
  const s = run(lobby(), { type: 'adjust', id: 'ana', delta: 200 }, join('ana', 'Anica'));
  assert.equal(s.players.ana.score, 200);
  assert.equal(s.players.ana.name, 'Anica');
});

test('blank names are rejected and long names are cut', () => {
  assert.equal(run(lobby(), join('x', '   ')).players.x, undefined);
  assert.equal(run(lobby(), join('x', 'a'.repeat(40))).players.x.name.length, 16);
});

test('starting spins the wheel for the first player', () => {
  const s = wheel();
  assert.equal(s.phase, 'wheel');
  assert.equal(s.chooser, 'ana');
});

test('nothing can be picked while the wheel spins', () => {
  assert.equal(run(wheel(), { type: 'pick', by: 'ana', cat: 0, points: 100 }).phase, 'wheel');
});

test('after the wheel the chosen player picks from the board', () => {
  const s = board();
  assert.equal(s.phase, 'board');
  assert.equal(s.chooser, 'ana');
});

test('the wheel does nothing once the game is on', () => {
  assert.equal(run(answering('marko'), { type: 'spun' }).phase, 'answering');
});

test('only the chooser or the host can pick a tile', () => {
  assert.equal(run(board(), { type: 'pick', by: 'marko', cat: 0, points: 100 }).phase, 'board');
  assert.equal(run(board(), { type: 'pick', by: 'ana', cat: 0, points: 100 }).phase, 'reading');
  assert.equal(run(board(), { type: 'pick', by: 'host', cat: 0, points: 100 }).phase, 'reading');
});

test('a used tile cannot be picked again', () => {
  let s = run(reading('normal', 300), { type: 'showAnswer', answer: 'x' }, { type: 'done' });
  assert.equal(s.used[tileKey(0, 0, 300)], true);
  s = run(s, { type: 'pick', by: 'host', cat: 0, points: 300 });
  assert.equal(s.phase, 'board');
});

test('a tile outside the board is ignored', () => {
  assert.equal(run(board(), { type: 'pick', by: 'host', cat: 9, points: 100 }).phase, 'board');
  assert.equal(run(board(), { type: 'pick', by: 'host', cat: 0, points: 150 }).phase, 'board');
});

test('buzzing is closed while the question is being read', () => {
  assert.equal(run(reading(), { type: 'buzz', id: 'marko' }).phase, 'reading');
});

test('the first buzz wins and later ones are ignored', () => {
  const s = run(answering('marko'), { type: 'buzz', id: 'ana' });
  assert.equal(s.phase, 'answering');
  assert.equal(s.current.buzzed, 'marko');
});

test('a stranger cannot buzz', () => {
  assert.equal(run(open(), { type: 'buzz', id: 'nobody' }).phase, 'open');
});

test('a right answer adds the points and gives the next choice', () => {
  const s = run(answering('marko'), { type: 'correct' });
  assert.equal(s.players.marko.score, 300);
  assert.equal(s.chooser, 'marko');
  assert.equal(s.phase, 'reveal');
});

test('a wrong answer takes the points and reopens for the others', () => {
  const s = run(answering('marko'), { type: 'wrong' });
  assert.equal(s.players.marko.score, -300);
  assert.equal(s.phase, 'open');
  assert.equal(s.chooser, 'ana');
  assert.equal(run(s, { type: 'buzz', id: 'marko' }).phase, 'open');
  assert.equal(run(s, { type: 'buzz', id: 'ana' }).current.buzzed, 'ana');
});

test('with the penalty off a wrong answer costs nothing', () => {
  const s = run(lobby(), { type: 'setPenalty', on: false }, { type: 'start', first: 'ana' }, { type: 'spun' },
    { type: 'pick', by: 'ana', cat: 0, points: 500 }, { type: 'present', kind: 'normal', question: 'Q' },
    { type: 'open' }, { type: 'buzz', id: 'marko' }, { type: 'wrong' });
  assert.equal(s.players.marko.score, 0);
});

test('when everyone was wrong the question goes to reveal', () => {
  const s = run(answering('marko'), { type: 'wrong' }, { type: 'buzz', id: 'ana' }, { type: 'wrong' });
  assert.equal(s.phase, 'reveal');
});

test('the answer is only in the shared state after it is shown', () => {
  assert.equal(open().current.answer, undefined);
  assert.equal(run(open(), { type: 'showAnswer', answer: 'Canberra' }).current.answer, 'Canberra');
});

test('done returns to the board with the question cleared', () => {
  const s = run(answering('marko'), { type: 'correct' }, { type: 'done' });
  assert.equal(s.phase, 'board');
  assert.equal(s.current, null);
});

test('hints appear one by one', () => {
  const s = run(open('clues'), { type: 'hint', text: 'one' }, { type: 'hint', text: 'two' });
  assert.deepEqual(s.current.hints, ['one', 'two']);
});

test('price round: the closest guess wins the points and picks next', () => {
  const s = run(open('price', 400), { type: 'guess', id: 'ana', value: 50 },
    { type: 'guess', id: 'marko', value: 70 }, { type: 'closeGuessing', target: 80 });
  assert.equal(s.phase, 'reveal');
  assert.equal(s.players.marko.score, 400);
  assert.equal(s.players.ana.score, -400);
  assert.equal(s.chooser, 'marko');
  assert.equal(s.current.answer, '80');
});

test('price round: a tie pays both and a guess can be changed', () => {
  const s = run(open('price', 100), { type: 'guess', id: 'ana', value: 1 },
    { type: 'guess', id: 'ana', value: 90 }, { type: 'guess', id: 'marko', value: 110 },
    { type: 'closeGuessing', target: 100 });
  assert.equal(s.players.ana.score, 100);
  assert.equal(s.players.marko.score, 100);
});

test('price round: buzzing does nothing', () => {
  assert.equal(run(open('price'), { type: 'buzz', id: 'ana' }).phase, 'open');
});

test('a stage is done when all 35 tiles are used, then the next one starts', () => {
  let s = board();
  for (let cat = 0; cat < 5; cat++) {
    for (const points of VALUES) {
      assert.equal(stageDone(s), false);
      s = run(s, { type: 'pick', by: 'host', cat, points }, { type: 'present', kind: 'normal', question: 'q' },
        { type: 'showAnswer', answer: 'a' }, { type: 'done' });
    }
  }
  assert.equal(stageDone(s), true);
  s = run(s, { type: 'nextStage' }, { type: 'nextStage' });
  assert.equal(s.stage, 1);
  assert.equal(s.phase, 'board');
  assert.equal(run(s, { type: 'nextStage' }).phase, 'end');
});

test('a new game keeps the players and clears the rest', () => {
  const s = run(answering('marko'), { type: 'correct' }, { type: 'reset' });
  assert.equal(s.phase, 'lobby');
  assert.equal(s.players.marko.score, 0);
  assert.deepEqual(s.used, {});
});

test('removing the chooser hands the choice to the host', () => {
  const s = run(board(), { type: 'kick', id: 'ana' });
  assert.equal(s.players.ana, undefined);
  assert.equal(s.chooser, '');
});

test('removing the player who is answering reopens the question', () => {
  const s = run(answering('marko'), { type: 'kick', id: 'marko' });
  assert.equal(s.phase, 'open');
});

test('ranking sorts by score', () => {
  const s = run(lobby(), { type: 'adjust', id: 'marko', delta: 100 });
  assert.deepEqual(ranking(s).map((p) => p.name), ['Marko', 'Ana']);
});

test('the input state is never changed', () => {
  const s = lobby();
  const copy = structuredClone(s);
  run(s, join('eva', 'Eva'), { type: 'start' }, { type: 'spun' });
  assert.deepEqual(s, copy);
});

test('normalize restores the empty fields the database drops', () => {
  const s = normalize({ phase: 'open', stages: STAGES, current: { cat: 0, points: 100 } });
  assert.deepEqual(s.players, {});
  assert.deepEqual(s.used, {});
  assert.deepEqual(s.current.excluded, {});
  assert.deepEqual(s.current.guesses, {});
  assert.deepEqual(s.current.hints, []);
});

test('prices can be typed the Croatian way', () => {
  assert.equal(parsePrice('6,50'), 6.5);
  assert.equal(parsePrice('1.299,99'), 1299.99);
  assert.equal(parsePrice('1.299'), 1299);
  assert.equal(parsePrice('80 €'), 80);
  assert.equal(parsePrice('36.7'), 36.7);
  assert.equal(parsePrice('abc'), null);
  assert.equal(parsePrice(''), null);
});

test('a right answer publishes the answer in the same step', () => {
  const s = run(answering('marko'), { type: 'correct', answer: 'Canberra' });
  assert.equal(s.current.answer, 'Canberra');
});

test('prices are shown the Croatian way', () => {
  assert.equal(formatPrice(12.5), '12,50');
  assert.equal(formatPrice('6.5'), '6,50');
  assert.equal(formatPrice(40), '40');
  assert.equal(formatPrice(1299.99), '1.299,99');
});

test('price round: players who guessed and were not closest lose the points', () => {
  const s = run(open('price', 400), { type: 'guess', id: 'ana', value: 50 },
    { type: 'guess', id: 'marko', value: 70 }, { type: 'closeGuessing', target: 80 });
  assert.equal(s.players.marko.score, 400);
  assert.equal(s.players.ana.score, -400);
});

test('price round: players who stayed out lose nothing', () => {
  const s = run(open('price', 400), { type: 'guess', id: 'marko', value: 70 }, { type: 'closeGuessing', target: 80 });
  assert.equal(s.players.ana.score, 0);
  assert.equal(s.players.marko.score, 400);
});

test('price round: with the minus off nobody loses', () => {
  const s = run(lobby(), { type: 'setPenalty', on: false }, { type: 'start', first: 'ana' }, { type: 'spun' },
    { type: 'pick', by: 'ana', cat: 0, points: 200 }, { type: 'present', kind: 'price', question: 'Q' }, { type: 'open' },
    { type: 'guess', id: 'ana', value: 1 }, { type: 'guess', id: 'marko', value: 9 }, { type: 'closeGuessing', target: 10 });
  assert.equal(s.players.ana.score, 0);
});

test('a picture question carries its picture to the phones', () => {
  const s = run(board(), { type: 'pick', by: 'ana', cat: 0, points: 100 },
    { type: 'present', kind: 'clues', question: 'Q', img: 'b1' });
  assert.equal(s.current.img, 'b1');
  assert.equal('img' in reading().current, false);
});

// Two quizzes: points of the first are put aside, the second starts from zero.
const afterFirst = () => run(board(),
  { type: 'adjust', id: 'ana', delta: 500 }, { type: 'adjust', id: 'marko', delta: 200 },
  { type: 'nextStage' });

test('the first quiz ends in a break with its points still showing', () => {
  const s = afterFirst();
  assert.equal(s.phase, 'break');
  assert.equal(s.stage, 0);
  assert.equal(s.players.ana.score, 500);
});

test('nothing can be picked during the break', () => {
  assert.equal(run(afterFirst(), { type: 'pick', by: 'host', cat: 0, points: 100 }).phase, 'break');
});

test('the second quiz starts from zero and the first points are saved', () => {
  const s = run(afterFirst(), { type: 'nextStage' });
  assert.equal(s.players.ana.score, 0);
  assert.deepEqual(s.players.ana.past, [500]);
  assert.deepEqual(s.players.marko.past, [200]);
});

test('the winner is decided by both quizzes added together', () => {
  const s = run(afterFirst(), { type: 'nextStage' },
    { type: 'adjust', id: 'ana', delta: 100 }, { type: 'adjust', id: 'marko', delta: 700 }, { type: 'nextStage' });
  assert.equal(s.phase, 'end');
  assert.deepEqual(ranking(s).map((p) => [p.name, p.total]), [['Marko', 900], ['Ana', 600]]);
});

test('coming back to the game keeps the saved points', () => {
  const s = run(afterFirst(), { type: 'nextStage' }, join('ana', 'Anica'));
  assert.deepEqual(s.players.ana.past, [500]);
});

test('someone who joins for the second quiz has only those points', () => {
  const s = run(afterFirst(), { type: 'nextStage' }, join('iva', 'Iva'), { type: 'adjust', id: 'iva', delta: 300 });
  assert.equal(ranking(s).find((p) => p.name === 'Iva').total, 300);
});

test('a new game clears the saved points', () => {
  const s = run(afterFirst(), { type: 'nextStage' }, { type: 'reset' });
  assert.equal(ranking(s).find((p) => p.name === 'Ana').total, 0);
});

test('naming five things gets 20 seconds, everything else 10', () => {
  assert.equal(answerSeconds('list'), 20);
  assert.equal(answerSeconds('normal'), 10);
  assert.equal(answerSeconds('clues'), 10);
});

// The host may start with either quiz.
const startSecond = () => run(lobby(), { type: 'setStage', stage: 1 }, { type: 'start', first: 'ana' }, { type: 'spun' });

test('the second quiz can be chosen on the start screen', () => {
  const s = startSecond();
  assert.equal(s.stage, 1);
  assert.equal(s.phase, 'board');
});

test('a quiz that does not exist cannot be chosen, nor changed mid game', () => {
  assert.equal(run(lobby(), { type: 'setStage', stage: 7 }).stage, 0);
  assert.equal(run(board(), { type: 'setStage', stage: 1 }).stage, 0);
});

test('after starting with the second quiz, the first one is next', () => {
  let s = run(startSecond(), { type: 'adjust', id: 'ana', delta: 300 }, { type: 'nextStage' });
  assert.equal(s.phase, 'break');
  s = run(s, { type: 'nextStage' });
  assert.equal(s.stage, 0);
  assert.deepEqual(s.players.ana.past, [300]);
  assert.equal(run(s, { type: 'nextStage' }).phase, 'end');
});

test('the game can be finished after just one quiz', () => {
  const s = run(afterFirst(), { type: 'finish' });
  assert.equal(s.phase, 'end');
  assert.equal(ranking(s)[0].total, 500);
});

test('finishing is only possible in the break', () => {
  assert.equal(run(board(), { type: 'finish' }).phase, 'board');
});
