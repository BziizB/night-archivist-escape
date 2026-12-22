// Owns game orchestration, user input, HUD updates, and escape completion.
import { createGameState, beginTimer, elapsedSeconds, activeLock, resetGame, totalAttempts, formatClock } from './state.js';
import { checkClockTime, checkSafeCode, checkMoonOrder, moonNext } from './puzzles.js';
import { addItem, hasItem, renderInventory, selectItem, itemLabel, slotItemId } from './inventory.js';
import { renderRoom } from './room.js';
import { openPanel, closePanel, renderPanel, BOOKS } from './panels.js';
import { recordAttempt, markProgress, currentHint, requestHint, hintTierOf } from './hints.js';
import { playClick, playTick, playBeep, playClunk, playChime, playBuzz, setMuted } from './audio.js';

const room = document.querySelector('#room');
const panel = document.querySelector('#panel');
const inventory = document.querySelector('#inventory');
const message = document.querySelector('#message');
const objective = document.querySelector('#objective');
const hintLine = document.querySelector('#hint');
const timer = document.querySelector('#timer');
const lockProgress = document.querySelector('#lock-progress');
const counters = document.querySelector('#counters');
const soundButton = document.querySelector('#sound-button');
let state = createGameState();
let hintTimer;

function say(text, kind = '') {
  message.textContent = text; message.className = kind;
  message.classList.remove('message-pop'); void message.offsetWidth; message.classList.add('message-pop');
}
function renderHud() {
  const capsule = (n, label, open, active) => `<span class="lock-capsule${open ? ' open' : ''}${active ? ' active' : ''}">LOCK ${n} · ${label} <b>${open ? '✓' : '🔒'}</b></span>`;
  const active = activeLock(state);
  lockProgress.innerHTML = capsule(1, 'CLOCK', state.lock1, active === 'clock') + capsule(2, 'SAFE', state.lock2, active === 'safe') + capsule(3, 'DOOR', state.lock3, active === 'door');
  counters.innerHTML = `<span>ATTEMPTS <b>${totalAttempts(state)}</b></span><span>HINTS <b>${state.hintsUsed}</b></span><span>BOOKS READ <b>${state.readBooks.length}/4</b></span>`;
  soundButton.textContent = state.soundOn ? 'SOUND ON' : 'SOUND OFF';
  objective.textContent = state.lock3 ? 'Objective: The archive door is open.' : !state.lock1 ? 'Objective: Read the painting and set the clock.' : !state.lock2 ? 'Objective: Read the note, then open the safe.' : 'Objective: Use both keys and follow the moon card.';
  timer.textContent = formatClock(elapsedSeconds(state));
}
function render() {
  renderRoom(state, room); renderInventory(state, inventory);
  renderPanel(state, panel, { close: closeCurrentPanel, action: handleAction });
  renderHud();
}
function closeCurrentPanel() { closePanel(state, panel); playClick(); }
function showHint(hint) {
  if (!hint) return;
  hintLine.textContent = `HINT ${hint.tier}/3 · ${hint.text}`;
  hintLine.classList.add('visible');
}
function updateHint() {
  if (state.doorOpen) return;
  const hint = currentHint(state);
  if (hint) showHint({ tier: hintTierOf(state, hint.lock), text: hint.text });
}
function start() {
  beginTimer(state); render(); clearInterval(hintTimer); hintTimer = setInterval(() => { updateHint(); timer.textContent = formatClock(elapsedSeconds(state)); }, 1000);
}
function failWith(lock, text) {
  recordAttempt(state, lock);
  state.lastError = { panel: state.panel, at: Date.now() };
  playBuzz(); say(text, 'error');
}
function finish() {
  closePanel(state, panel);
  state.doorOpen = true; state.endTime = Date.now(); state.lock3 = true; playChime();
  render();
  const seconds = elapsedSeconds(state);
  const rating = seconds < 240 && state.hintsUsed === 0 ? 'Keeper of the First Light' : seconds < 480 ? 'Archivist of the Night' : 'Patient of the Moonlit Stacks';
  document.body.insertAdjacentHTML('beforeend', `<div id="escaped-screen" class="escaped-screen"><div class="escaped-card"><span class="escape-star">✦</span><p>THE ARCHIVE RELEASES YOU</p><h1>ESCAPED</h1><h2>${rating}</h2>
  <div class="escape-stats">
    <div class="escape-stat"><span>TIME</span><b>${formatClock(seconds)}</b></div>
    <div class="escape-stat"><span>HINTS</span><b>${state.hintsUsed}</b></div>
    <div class="escape-stat"><span>ATTEMPTS</span><b>${totalAttempts(state)}</b></div>
    <div class="escape-stat"><span>LOCKS</span><b>3/3</b></div>
  </div>
  <div class="escape-recap"><span>CLOCK 11:47 ✓</span><span>SAFE 3142 ✓</span><span>MOON Crescent→Full→New→Half ✓</span></div>
  <p>You read the moon, turned the keys, and found the way out.</p><button id="play-again">Play Again</button></div></div>`);
  document.querySelector('#play-again').addEventListener('click', reset);
}
function reset() {
  document.querySelector('#escaped-screen')?.remove();
  const soundOn = state.soundOn;
  state = resetGame(); state.soundOn = soundOn;
  hintLine.textContent = ''; hintLine.classList.remove('visible');
  say('The archive holds its breath. Find the first lock.'); render();
}
function collect(id) {
  addItem(state, id); state.selectedItem = id; playChime();
  if (id === 'brass-key') say('The drawer clicks open. A brass key catches the lamplight.');
  if (id === 'note') say('A folded note: “Four books watch the moon. Read the first number-word in each title, in shelf order.”');
  if (id === 'iron-key') say('The safe yields a heavy iron key.');
  if (id === 'moon-card') say('The card reads: Crescent → Full → New → Half.');
  render();
}
function handleAction(event) {
  const el = event.currentTarget; const action = el.dataset.action;
  start();
  if (action === 'close') return closeCurrentPanel();
  if (['painting', 'clock', 'safe', 'books', 'door'].includes(action)) {
    playClick(); openPanel(state, action, panel, { close: closeCurrentPanel, action: handleAction }); return;
  }
  if (action === 'desk') { playClick(); say('A pool of amber light. The old archive note mentions books that watch the moon.'); return; }
  const flavor = {
    'inspect-globe': 'The globe has a small note: “The world is mostly water, and the archive mostly dust.”',
    'inspect-cat': 'The cat has claimed the warmest page in the room. Its tail keeps better time than the clock.',
    'inspect-teacup': 'The tea is cold. Someone has been waiting for the moon to turn.',
    'inspect-catalog': 'Every drawer is alphabetized. The “Escape” card is conspicuously misfiled under M.',
    'inspect-certificate': 'A certificate for “Excellence in Quiet Filing.” The ink is still faintly proud.'
  };
  if (flavor[action]) { playClick(); say(flavor[action]); return; }
  if (action === 'collect') return collect(el.dataset.collect);
  if (action === 'book') {
    state.bookTitle = el.dataset.book;
    if (!state.readBooks.includes(state.bookTitle)) state.readBooks.push(state.bookTitle);
    playClick(); render(); say(`You read the spine: ${state.bookTitle}.`); return;
  }
  if (action.startsWith('hour-')) { const dir = action.endsWith('plus') ? 1 : -1; state.clock.hour = ((state.clock.hour - 1 + dir + 12) % 12) + 1; playTick(); render(); return; }
  if (action.startsWith('minute-')) { const dir = action.endsWith('plus') ? 1 : -1; state.clock.minute = (state.clock.minute + dir + 60) % 60; playTick(); render(); return; }
  if (action === 'clock-confirm') {
    if (state.lock1) { say('The clock drawer is already open.'); return; }
    if (checkClockTime(state.clock.hour, state.clock.minute)) { state.lock1 = true; state.drawerOpen = true; markProgress(state, 'clock'); playClunk(); say('The hands align. A hidden drawer springs open beneath the clock.'); }
    else failWith('clock', 'The clock resists. The painted tower shows 11:47. Try aligning both hands.');
    render(); return;
  }
  if (action === 'digit') { if (state.safeInput.length < 4) state.safeInput += el.dataset.key; playBeep(); render(); return; }
  if (action === 'clear') { state.safeInput = ''; playClick(); render(); return; }
  if (action === 'safe-enter') {
    if (state.lock2) { say('The safe is already open.'); return; }
    if (checkSafeCode(state.safeInput)) { state.lock2 = true; state.safeOpen = true; markProgress(state, 'safe'); playClunk(); say('The tumblers fall into place. The safe door swings open.'); }
    else failWith('safe', 'The safe rejects that sequence. Read the number-words in the four moon books, shelf order.');
    state.safeInput = ''; render(); return;
  }
  if (action === 'keyhole') {
    const hole = el.dataset.hole; const expected = hole === '1' ? 'brass-key' : 'iron-key';
    if (!state.lock2) { state.lastError = { panel: state.panel, at: Date.now() }; playBuzz(); say('The second keyhole waits. Open the safe first.', 'error'); render(); return; }
    if (state.selectedItem !== expected || !hasItem(state, expected)) { state.lastError = { panel: state.panel, at: Date.now() }; playBuzz(); say(`Select the ${itemLabel(expected)} in your inventory, then turn this keyhole.`, 'error'); render(); return; }
    if (hole === '1') state.keysUsed.brass = true; else state.keysUsed.iron = true;
    state.selectedItem = null; playClunk(); markProgress(state, 'door'); say(`The ${itemLabel(expected).toLowerCase()} turns with a deep click.`); render(); return;
  }
  if (action === 'dial') {
    if (!state.keysUsed.brass || !state.keysUsed.iron) { state.lastError = { panel: state.panel, at: Date.now() }; playBuzz(); say('The moon dials are held fast. Turn both keys first.', 'error'); render(); return; }
    const i = Number(el.dataset.dial); state.moonDial[i] = moonNext(state.moonDial[i]); playTick(); markProgress(state, 'door'); render(); say(`Moon dial ${i + 1}: ${state.moonDial[i]}.`); return;
  }
  if (action === 'door-handle') {
    if (!state.keysUsed.brass || !state.keysUsed.iron) { failWith('door', 'The handle will not move. Both keys must be turned first.'); render(); return; }
    if (checkMoonOrder(state.moonDial)) { state.lock3 = true; markProgress(state, 'door'); finish(); }
    else { state.moonDial = ['new', 'new', 'new', 'new']; failWith('door', 'The moon order is wrong. The dials reset to New; follow the card: Crescent, Full, New, Half.'); render(); }
  }
}

function askHint() {
  start();
  const hint = requestHint(state);
  if (!hint) { say('The archive is quiet. No lock remains.'); return; }
  playClick(); showHint(hint); render();
}
function toggleSound() {
  state.soundOn = !state.soundOn;
  setMuted(!state.soundOn);
  renderHud();
  if (state.soundOn) playClick();
  say(state.soundOn ? 'Sound on. The archive ticks and hums.' : 'Sound off. Only lamplight now.');
}

function handleGlobalKeys(event) {
  if (event.key === 'Escape' && state.panel) { closeCurrentPanel(); return; }
  const key = event.key.toLowerCase();
  if (key === 'h') { askHint(); return; }
  if (key === 'm') { toggleSound(); return; }
  if (key === 'r') { reset(); return; }
  if (state.panel === 'clock' && ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.key)) {
    event.preventDefault(); if (event.key === 'ArrowUp' || event.key === 'ArrowDown') state.clock.hour = ((state.clock.hour - 1 + (event.key === 'ArrowUp' ? 1 : 11)) % 12) + 1; else state.clock.minute = (state.clock.minute + (event.key === 'ArrowRight' ? 1 : 59)) % 60; playTick(); render();
  } else if (state.panel === 'door' && ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.key)) {
    event.preventDefault(); const i = event.key === 'ArrowLeft' ? 0 : event.key === 'ArrowUp' ? 1 : event.key === 'ArrowRight' ? 2 : 3; state.moonDial[i] = moonNext(state.moonDial[i]); playTick(); render();
  } else if (state.panel === 'safe' && /^\d$/.test(event.key)) {
    if (state.safeInput.length < 4) state.safeInput += event.key; playBeep(); render();
  } else if (state.panel === 'safe' && event.key === 'Enter') document.querySelector('#safe-enter')?.click();
  else if (state.panel === 'safe' && event.key === 'Backspace') { state.safeInput = state.safeInput.slice(0, -1); render(); }
  else if (/^[1-4]$/.test(event.key)) {
    const id = slotItemId(Number(event.key) - 1);
    if (id && hasItem(state, id)) { start(); selectItem(state, id); playClick(); say(`${itemLabel(id)}${state.selectedItem === id ? ' selected.' : ' put away.'}`); render(); }
  }
}

inventory.addEventListener('click', event => {
  const button = event.target.closest('[data-item]'); if (!button) return;
  start(); selectItem(state, button.dataset.item); playClick();
  const id = button.dataset.item;
  if (id === 'note') say('Note: “Four books watch the moon. Read the first number-word in each title, in shelf order.”');
  if (id === 'moon-card') say('Moon card: Crescent → Full → New → Half.');
  render();
});
room.addEventListener('click', event => { const button = event.target.closest('[data-action]'); if (button) handleAction({ currentTarget: button }); });
document.addEventListener('keydown', handleGlobalKeys);
document.querySelector('#hint-button').addEventListener('click', askHint);
soundButton.addEventListener('click', toggleSound);
document.querySelector('#reset-button').addEventListener('click', () => { playClick(); reset(); });
render();
