// Owns the game state shape, timer helpers, and lock progression order.
export const CLOCK_ANSWER = { hour: 11, minute: 47 };
export const SAFE_ANSWER = '3142';
export const MOON_ANSWER = ['crescent', 'full', 'new', 'half'];

export function createGameState() {
  return {
    clock: { hour: 12, minute: 0 },
    safeInput: '',
    moonDial: ['new', 'new', 'new', 'new'],
    inventory: [],
    selectedItem: null,
    lock1: false,
    lock2: false,
    lock3: false,
    drawerOpen: false,
    safeOpen: false,
    doorOpen: false,
    keysUsed: { brass: false, iron: false },
    panel: null,
    startTime: null,
    endTime: null,
    hintsUsed: 0,
    attempts: { clock: 0, safe: 0, door: 0 },
    progressAt: { clock: 0, safe: 0, door: 0 },
    hintTier: { clock: 0, safe: 0, door: 0 },
    hintRevealed: { clock: 0, safe: 0, door: 0 },
    bookTitle: '',
    readBooks: [],
    soundOn: true,
    lastError: null
  };
}

export function resetGame() { return createGameState(); }

export function beginTimer(state) {
  if (!state.startTime) state.startTime = Date.now();
}

export function elapsedSeconds(state) {
  if (!state.startTime) return 0;
  return Math.max(0, Math.floor(((state.endTime || Date.now()) - state.startTime) / 1000));
}

export function activeLock(state) {
  if (!state.lock1) return 'clock';
  if (!state.lock2) return 'safe';
  if (!state.lock3) return 'door';
  return 'done';
}

export function totalAttempts(state) {
  return state.attempts.clock + state.attempts.safe + state.attempts.door;
}

export function formatClock(totalSeconds) {
  const s = Math.max(0, Math.floor(totalSeconds));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}
