// Short original sounds made in the browser, so there are no audio files.
export function soundFor(prev, next) {
  if (!prev) return null;
  const went = (phase) => next.phase === phase && prev.phase !== phase;
  const count = (state, field) => Object.keys(state.current?.[field] || {}).length;
  if (went('end')) return 'fanfare';
  if (prev.phase === 'board' && went('reading')) return 'pick';
  if (went('answering')) return 'buzz';
  if (prev.phase === 'answering' && count(next, 'excluded') > count(prev, 'excluded')) return 'wrong';
  if (went('reveal') && count(next, 'winners') > 0) return 'right';
  return null;
}

// Each note: [frequency, start in seconds, length, wave, end frequency]
const TUNES = {
  pick: [[300, 0, 0.35, 'sine', 900]],
  buzz: [[880, 0, 0.12, 'square'], [1175, 0.1, 0.22, 'square']],
  right: [[523, 0, 0.14, 'triangle'], [659, 0.12, 0.14, 'triangle'], [784, 0.24, 0.14, 'triangle'], [1047, 0.36, 0.5, 'triangle']],
  wrong: [[180, 0, 0.55, 'sawtooth', 90]],
  timeup: [[300, 0, 0.18, 'square'], [300, 0.24, 0.45, 'square']],
  fanfare: [[392, 0, 0.18, 'triangle'], [523, 0.18, 0.18, 'triangle'], [659, 0.36, 0.18, 'triangle'],
    [784, 0.54, 0.35, 'triangle'], [659, 0.92, 0.15, 'triangle'], [784, 1.08, 0.9, 'triangle']],
};

let audio;
export function play(name) {
  if (!TUNES[name]) return;
  try {
    audio ||= new AudioContext();
    audio.resume();
    for (const [freq, start, length, wave, to] of TUNES[name]) {
      const t = audio.currentTime + start;
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      osc.type = wave;
      osc.frequency.setValueAtTime(freq, t);
      if (to) osc.frequency.exponentialRampToValueAtTime(to, t + length);
      gain.gain.setValueAtTime(wave === 'triangle' || wave === 'sine' ? 0.25 : 0.1, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + length);
      osc.connect(gain).connect(audio.destination);
      osc.start(t);
      osc.stop(t + length);
    }
  } catch { /* sound is optional */ }
}
