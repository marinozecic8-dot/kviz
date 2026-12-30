import { test } from 'node:test';
import assert from 'node:assert/strict';
import { soundFor } from '../js/sound.js';

const s = (phase, extra = {}) => ({ phase, current: null, ...extra });
const q = (phase, current = {}) => s(phase, { current: { excluded: {}, winners: {}, ...current } });

test('picking a tile plays the pick sound', () => {
  assert.equal(soundFor(s('board'), q('reading')), 'pick');
});

test('a buzz plays the buzz sound', () => {
  assert.equal(soundFor(q('open'), q('answering')), 'buzz');
});

test('a right answer plays the win sound', () => {
  assert.equal(soundFor(q('answering'), q('reveal', { winners: { a: true } })), 'right');
});

test('a wrong answer plays the fail sound, also for the last player', () => {
  assert.equal(soundFor(q('answering'), q('open', { excluded: { a: true } })), 'wrong');
  assert.equal(soundFor(q('answering'), q('reveal', { excluded: { a: true } })), 'wrong');
});

test('a price winner plays the win sound', () => {
  assert.equal(soundFor(q('open'), q('reveal', { winners: { a: true } })), 'right');
});

test('the final standings get a fanfare', () => {
  assert.equal(soundFor(s('board'), s('end')), 'fanfare');
});

test('nothing plays on first load or when only scores change', () => {
  assert.equal(soundFor(undefined, q('answering')), null);
  assert.equal(soundFor(q('open'), q('open')), null);
});
