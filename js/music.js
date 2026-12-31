// Background music from a file on the host phone. The file is kept in that
// phone's own storage and is never sent anywhere.
const QUESTION = ['reading', 'open', 'answering', 'reveal'];
export const musicLevel = (phase) => (QUESTION.includes(phase) ? 0.08 : 0.5);

let audio, context, gain;
let level = musicLevel('lobby');
let loaded = false;
let muted = false;

export const hasMusic = () => loaded;
export const isMuted = () => muted;

// Browsers only allow sound after a tap, so this is also called on every tap.
function start() {
  if (!loaded || muted) return;
  try {
    if (!context) {
      context = new AudioContext();
      gain = context.createGain();
      gain.gain.value = level;
      // Through a gain node, because iPhones ignore the player's own volume.
      context.createMediaElementSource(audio).connect(gain).connect(context.destination);
    }
    context.resume();
    audio.play().catch(() => {});
  } catch { /* music is optional */ }
}

function use(file) {
  if (audio.src) URL.revokeObjectURL(audio.src);
  audio.src = URL.createObjectURL(file);
  loaded = true;
  start();
}

function saved(mode, action) {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open('kviz-music', 1);
    open.onupgradeneeded = () => open.result.createObjectStore('song');
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const request = action(open.result.transaction('song', mode).objectStore('song'));
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    };
  });
}

export async function initMusic(onReady) {
  audio = new Audio();
  audio.loop = true;
  document.addEventListener('pointerdown', start);
  const file = await saved('readonly', (s) => s.get('file')).catch(() => null);
  if (file) { use(file); onReady(); }
}

export async function chooseMusic(file) {
  muted = false;
  use(file);
  await saved('readwrite', (s) => s.put(file, 'file')).catch(() => {});
}

export function toggleMusic() {
  muted = !muted;
  if (muted) audio.pause();
  else start();
}

export function setMusicPhase(phase) {
  level = musicLevel(phase);
  gain?.gain.setTargetAtTime(level, context.currentTime, 0.4);
}
