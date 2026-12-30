// Small helpers. Text always goes in as text, so player names cannot inject HTML.
export function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k.startsWith('on')) node.addEventListener(k.slice(2), v);
    else if (v === true) node.setAttribute(k, '');
    else if (v !== false && v != null) node.setAttribute(k, v);
  }
  node.append(...children.flat(Infinity).filter((c) => c != null && c !== false));
  return node;
}

export const score = (points, tag = 'b') => el(tag, { class: points < 0 ? 'score neg' : 'score' }, String(points));

export const logo = (small) => el('div', { class: small ? 'logo small' : 'logo' },
  el('span', {}, 'Novogodišnji'), el('strong', {}, 'KVIZ'));

export const bottle = (name, revealed) => el('img', {
  class: revealed ? 'bottle' : 'bottle shadow', src: `img/${name}.webp`, alt: 'Boca',
});

export function tileGrid(state, values, isUsed, onPick, intro = false) {
  const { categories } = state.stages[state.stage];
  return el('div', { class: intro ? 'grid intro' : 'grid' },
    categories.map((name, i) => el('div', { class: 'cat', style: `--i:${i}` }, el('span', {}, name))),
    values.map((points, row) => categories.map((_, cat) => {
      const used = isUsed(cat, points);
      return el('button', {
        class: used ? 'tile used' : 'tile',
        disabled: used || !onPick,
        'data-tile': `${cat}-${points}`,
        style: `--i:${cat + row}`,
        onclick: () => onPick(cat, points),
      }, used ? '' : String(points));
    })));
}
