import { test } from 'node:test';
import assert from 'node:assert/strict';
import { musicLevel, plays } from '../js/music.js';

test('the music is louder where players pick than during a question', () => {
  for (const phase of ['reading', 'open', 'answering', 'reveal']) {
    assert.ok(musicLevel(phase) < musicLevel('board') / 3, phase);
    assert.ok(musicLevel(phase) > 0, `${phase} stays audible`);
  }
});

test('break and final screen play at the same level as the board', () => {
  for (const phase of ['wheel', 'break', 'end']) assert.equal(musicLevel(phase), musicLevel('board'), phase);
});

test('the game music stays off in the lobby, where the video plays', () => {
  assert.equal(plays('lobby'), false);
  for (const phase of ['wheel', 'board', 'reading', 'open', 'answering', 'reveal', 'break', 'end']) assert.equal(plays(phase), true, phase);
});

test('a lobby song chosen on the phone plays in the lobby', () => {
  assert.equal(plays('lobby', true), true);
  assert.equal(plays('board', true), true);
});
