import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkItem } from '../js/list.js';

const accept = ['Mađarska', 'Mali', 'Malta', 'Buenos Aires', 'Piña colada'];

test('an answer on the list is accepted however it is typed', () => {
  assert.deepEqual(checkItem('  madjarska ', accept, []), { text: 'Mađarska', ok: true });
  assert.deepEqual(checkItem('BUENOS  AIRES', accept, []), { text: 'Buenos Aires', ok: true });
  assert.deepEqual(checkItem('pina colada', accept, []), { text: 'Piña colada', ok: true });
});

test('one typing mistake is forgiven in long words only', () => {
  assert.equal(checkItem('Buenos Aries', accept, []).ok, true);
  assert.equal(checkItem('Madarsk', accept, []).ok, false);
  assert.equal(checkItem('Malt', accept, []).ok, false);
});

test('an answer not on the list is kept as typed for the host to judge', () => {
  assert.deepEqual(checkItem('Švedska', accept, []), { text: 'Švedska', ok: false });
});

test('the same answer twice counts once', () => {
  const said = [checkItem('Malta', accept, [])];
  assert.equal(checkItem('malta', accept, said), null);
  assert.equal(checkItem('   ', accept, said), null);
});
