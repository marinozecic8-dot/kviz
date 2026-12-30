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

export function tileGrid(state, values, isUsed, onPick) {
  const { categories } = state.stages[state.stage];
  return el('div', { class: 'grid' },
    categories.map((name) => el('div', { class: 'cat' }, name)),
    values.map((points) => categories.map((_, cat) => {
      const used = isUsed(cat, points);
      return el('button', {
        class: used ? 'tile used' : 'tile',
        disabled: used || !onPick,
        'data-tile': `${cat}-${points}`,
        onclick: () => onPick(cat, points),
      }, used ? '' : String(points));
    })));
}
