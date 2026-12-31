// Background music: the built-in song, or a file from the host phone. A chosen
// file is kept in that phone's own storage and is never sent anywhere.
const BUILT_IN = 'music/sneaky-snitch.mp3';
const QUESTION = ['reading', 'open', 'answering', 'reveal'];
export const musicLevel = (phase) => (QUESTION.includes(phase) ? 0.08 : 0.5);

let audio, context, gain;
let level = musicLevel('lobby');
let own = false;   // playing a file chosen on this phone
let muted = false;

export const usesOwnSong = () => own;
export const isMuted = () => muted;

// Browsers only allow sound after a tap, so this is also called on every tap.
function start() {
  if (!audio || muted) return;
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
  if (audio.src.startsWith('blob:')) URL.revokeObjectURL(audio.src);
  own = !!file;
  audio.src = file ? URL.createObjectURL(file) : BUILT_IN;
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
  use(file);
  onReady();
}

export async function chooseMusic(file) {
  muted = false;
  use(file);
  await saved('readwrite', (s) => s.put(file, 'file')).catch(() => {});
}

export async function useBuiltInSong() {
  use(null);
  await saved('readwrite', (s) => s.delete('file')).catch(() => {});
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
