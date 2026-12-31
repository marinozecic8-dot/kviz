import { test } from 'node:test';
import assert from 'node:assert/strict';
import { musicLevel } from '../js/music.js';

test('the music is louder where players pick than during a question', () => {
  for (const phase of ['reading', 'open', 'answering', 'reveal']) {
    assert.ok(musicLevel(phase) < musicLevel('board') / 3, phase);
    assert.ok(musicLevel(phase) > 0, `${phase} stays audible`);
  }
});

test('lobby, break and final screen play at the same level as the board', () => {
  for (const phase of ['lobby', 'wheel', 'break', 'end']) assert.equal(musicLevel(phase), musicLevel('board'), phase);
});
