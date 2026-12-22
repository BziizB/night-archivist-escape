// Owns synthesized WebAudio effects and sound mute state.
let context;
let muted = false;
export function setMuted(v) { muted = !!v; }
export function isMuted() { return muted; }
function getContext() {
  if (!context) context = new (window.AudioContext || window.webkitAudioContext)();
  if (context.state === 'suspended') context.resume();
  return context;
}
function tone(freq, duration, type = 'sine', gain = 0.04, endFreq = freq) {
  if (muted) return;
  try {
    const ctx = getContext();
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type; osc.frequency.setValueAtTime(freq, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), ctx.currentTime + duration);
    amp.gain.setValueAtTime(gain, ctx.currentTime);
    amp.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.connect(amp).connect(ctx.destination); osc.start(); osc.stop(ctx.currentTime + duration);
  } catch { /* audio is an enhancement */ }
}
export function playClick() { tone(420, 0.07, 'triangle', 0.035, 300); }
export function playTick() { tone(540, 0.045, 'square', 0.025, 470); }
export function playBeep() { tone(620, 0.09, 'sine', 0.045, 500); }
export function playClunk() { tone(120, 0.18, 'sawtooth', 0.06, 70); }
export function playChime() { tone(520, 0.22, 'sine', 0.05, 760); setTimeout(() => tone(780, 0.3, 'sine', 0.04, 1040), 100); }
export function playBuzz() { tone(170, 0.22, 'square', 0.05, 90); }
