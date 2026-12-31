// Background music: the built-in song, or files from the host phone (one for
// the lobby, one for the game). Chosen files are kept in that phone's own
// storage and are never sent anywhere.
const BUILT_IN = 'music/sneaky-snitch.mp3';
const QUESTION = ['reading', 'open', 'answering', 'reveal'];
export const musicLevel = (phase) => (QUESTION.includes(phase) ? 0.08 : 0.5);
// Without a lobby song of its own, the lobby stays quiet for the video there.
export const plays = (phase, hasLobbySong = false) => phase !== 'lobby' || hasLobbySong;

let audio, context, gain;
let phase = 'lobby';
let muted = false;
let playing = '';                           // the address the player was given
const own = { lobby: null, game: null };    // addresses of files from this phone

export const usesOwnSong = () => !!(own.lobby || own.game);
export const hasLobbySong = () => !!own.lobby;
export const isMuted = () => muted;
const wanted = () => plays(phase, hasLobbySong());

// Browsers only allow sound after a tap, so this is also called on every tap.
function start() {
  if (!audio || muted) return;
  try {
    if (!context) {
      context = new AudioContext();
      gain = context.createGain();
      gain.gain.value = musicLevel(phase);
      // Through a gain node, because iPhones ignore the player's own volume.
      context.createMediaElementSource(audio).connect(gain).connect(context.destination);
    }
    context.resume();
    // Started inside the tap even when silent for now, which iPhones require.
    audio.play().then(() => { if (!wanted()) audio.pause(); }).catch(() => {});
  } catch { /* music is optional */ }
}

// Put on the song that belongs to this screen, without restarting it needlessly.
function choose() {
  if (!audio) return;
  const want = (phase === 'lobby' ? own.lobby : own.game) || BUILT_IN;
  if (want !== playing) audio.src = playing = want;
  if (wanted()) start();
  else audio.pause();
}

function use(slot, file) {
  const old = own[slot];
  own[slot] = file ? URL.createObjectURL(file) : null;
  choose();
  if (old) URL.revokeObjectURL(old);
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

const KEY = { lobby: 'lobby', game: 'file' };

export async function initMusic(onReady) {
  audio = new Audio();
  audio.loop = true;
  document.addEventListener('pointerdown', start);
  for (const slot of ['lobby', 'game']) {
    const file = await saved('readonly', (s) => s.get(KEY[slot])).catch(() => null);
    if (file) own[slot] = URL.createObjectURL(file);
  }
  choose();
  onReady();
}

export async function chooseMusic(slot, file) {
  muted = false;
  use(slot, file);
  await saved('readwrite', (s) => s.put(file, KEY[slot])).catch(() => {});
}

export async function useBuiltInSong() {
  for (const slot of ['lobby', 'game']) {
    use(slot, null);
    await saved('readwrite', (s) => s.delete(KEY[slot])).catch(() => {});
  }
}

export function toggleMusic() {
  muted = !muted;
  if (muted) audio.pause();
  else if (wanted()) start();
}

export function setMusicPhase(next) {
  if (next === phase) return;
  phase = next;
  gain?.gain.setTargetAtTime(musicLevel(phase), context.currentTime, 0.4);
  choose();
}
