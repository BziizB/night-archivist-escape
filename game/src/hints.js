import { activeLock } from './state.js';
const HINTS = {
  clock: [
    'The painting is a quiet witness. Read the tiny tower clock.',
    'The clock face in the painting reads 11:47.',
    'Set the hour hand to 11 and the minute hand to 47, then try the drawer.'
  ],
  safe: [
    'The note points to books that “watch the moon.” Look at their titles.',
    'Four moon-watching books begin with Three, One, Four, and Two.',
    'Enter 3142 on the safe keypad.'
  ],
  door: [
    'The two keys belong in the two keyholes. The card gives the dial order.',
    'Turn both keys, then set the dials to Crescent, Full, New, Half.',
    'Cycle each moon dial from New until the row reads Crescent · Full · New · Half.'
  ]
};
export function recordAttempt(state, lock) {
  state.attempts[lock] += 1;
  state.progressAt[lock] = Date.now();
}
export function markProgress(state, lock) {
  state.progressAt[lock] = Date.now(); state.hintTier[lock] = 0; state.attempts[lock] = 0;
}
export function currentHint(state) {
  const lock = activeLock(state);
  if (lock === 'done') return null;
  const elapsedStall = state.startTime ? Date.now() - (state.progressAt[lock] || state.startTime) : 0;
  const timeTier = Math.min(3, Math.floor(elapsedStall / 60000));
  const attemptTier = state.attempts[lock] >= 3 ? Math.min(3, 1 + Math.floor((state.attempts[lock] - 3) / 3)) : 0;
  const tier = Math.max(timeTier, attemptTier);
  if (!tier) return null;
  if (state.hintTier[lock] < tier) { state.hintsUsed += tier - state.hintTier[lock]; state.hintTier[lock] = tier; }
  return { lock, text: HINTS[lock][state.hintTier[lock] - 1] };
}
