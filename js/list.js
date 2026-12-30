// Checks what a player lists in "Nabroji 5" against the accepted answers.
const plain = (text) => String(text).toLowerCase().replace(/đ/g, 'dj')
  .normalize('NFD').replace(/\p{M}/gu, '').replace(/[^a-z0-9]+/g, ' ').trim();

// True when one change (swap, add, drop or replace) turns a into b.
function oneTypo(a, b) {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  const rest = (x, y) => a.slice(i + x) === b.slice(i + y);
  return rest(1, 1) || rest(1, 0) || rest(0, 1) || (a[i] === b[i + 1] && a[i + 1] === b[i] && rest(2, 2));
}

// Returns null for an empty or repeated answer.
export function checkItem(typed, accept, said) {
  const t = plain(typed);
  if (!t) return null;
  const match = accept.find((a) => plain(a) === t)
    || (t.length >= 6 && accept.find((a) => plain(a).length >= 6 && oneTypo(t, plain(a))));
  const text = match || String(typed).trim();
  if (said.some((s) => plain(s.text) === plain(text))) return null;
  return { text, ok: !!match };
}
