import { createGameState, beginTimer, elapsedSeconds, activeLock, resetGame } from './state.js';
import { checkClockTime, checkSafeCode, checkMoonOrder, moonNext } from './puzzles.js';
import { addItem, hasItem, renderInventory, selectItem, itemLabel } from './inventory.js';
import { renderRoom } from './room.js';
import { openPanel, closePanel, renderPanel, BOOKS } from './panels.js';
import { recordAttempt, markProgress, currentHint } from './hints.js';
import { playClick, playTick, playBeep, playClunk, playChime, playBuzz } from './audio.js';

const room = document.querySelector('#room');
const panel = document.querySelector('#panel');
const inventory = document.querySelector('#inventory');
const message = document.querySelector('#message');
const objective = document.querySelector('#objective');
const hintLine = document.querySelector('#hint');
const timer = document.querySelector('#timer');
let state = createGameState();
let hintTimer;

function say(text, kind = '') {
  message.textContent = text; message.className = kind;
  message.classList.remove('message-pop'); void message.offsetWidth; message.classList.add('message-pop');
}
function render() {
  renderRoom(state, room); renderInventory(state, inventory);
  renderPanel(state, panel, { close: closeCurrentPanel, action: handleAction });
  objective.textContent = state.lock3 ? 'Objective: The archive door is open.' : !state.lock1 ? 'Objective: Read the painting and set the clock.' : !state.lock2 ? 'Objective: Read the note, then open the safe.' : 'Objective: Use both keys and follow the moon card.';
  const secs = elapsedSeconds(state); timer.textContent = `${String(Math.floor(secs / 60)).padStart(2,'0')}:${String(secs % 60).padStart(2,'0')}`;
}
function closeCurrentPanel() { closePanel(state, panel); playClick(); }
function updateHint() {
  if (state.doorOpen) return;
  const hint = currentHint(state);
  if (hint) { hintLine.textContent = `HINT ${state.hintTier[hint.lock]}/3 · ${hint.text}`; hintLine.classList.add('visible'); }
}
function start() {
  beginTimer(state); render(); clearInterval(hintTimer); hintTimer = setInterval(() => { updateHint(); const secs = elapsedSeconds(state); timer.textContent = `${String(Math.floor(secs / 60)).padStart(2,'0')}:${String(secs % 60).padStart(2,'0')}`; }, 1000);
}
function finish() {
  closePanel(state, panel);
  state.doorOpen = true; state.endTime = Date.now(); state.lock3 = true; playChime();
  render();
  const seconds = elapsedSeconds(state);
  const rating = seconds < 240 && state.hintsUsed === 0 ? 'Keeper of the First Light' : seconds < 480 ? 'Archivist of the Night' : 'Patient of the Moonlit Stacks';
  document.body.insertAdjacentHTML('beforeend', `<div id="escaped-screen" class="escaped-screen"><div class="escaped-card"><span class="escape-star">✦</span><p>THE ARCHIVE RELEASES YOU</p><h1>ESCAPED</h1><div class="escape-time">${String(Math.floor(seconds / 60)).padStart(2,'0')}:${String(seconds % 60).padStart(2,'0')}</div><h2>${rating}</h2><p>You read the moon, turned the keys, and found the way out.</p><button id="play-again">Play Again</button></div></div>`);
  document.querySelector('#play-again').addEventListener('click', reset);
}
function reset() {
  document.querySelector('#escaped-screen')?.remove(); state = resetGame(); hintLine.textContent = ''; hintLine.classList.remove('visible'); say('The archive holds its breath. Find the first lock.'); render();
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
  if (['painting','clock','safe','books','door'].includes(action)) {
    playClick(); openPanel(state, action, panel, { close: closeCurrentPanel, action: handleAction }); return;
  }
  if (action === 'desk') { playClick(); say('A pool of amber light. The old archive note mentions books that watch the moon.'); return; }
  if (action === 'collect') return collect(el.dataset.collect);
  if (action === 'book') { state.bookTitle = el.dataset.book; playClick(); render(); say(`You read the spine: ${state.bookTitle}.`); return; }
  if (action.startsWith('hour-')) { const dir = action.endsWith('plus') ? 1 : -1; state.clock.hour = ((state.clock.hour - 1 + dir + 12) % 12) + 1; playTick(); render(); return; }
  if (action.startsWith('minute-')) { const dir = action.endsWith('plus') ? 1 : -1; state.clock.minute = (state.clock.minute + dir + 60) % 60; playTick(); render(); return; }
  if (action === 'clock-confirm') {
    if (state.lock1) { say('The clock drawer is already open.'); return; }
    if (checkClockTime(state.clock.hour, state.clock.minute)) { state.lock1 = true; state.drawerOpen = true; markProgress(state, 'clock'); playClunk(); say('The hands align. A hidden drawer springs open beneath the clock.'); }
    else { recordAttempt(state, 'clock'); playBuzz(); say('The clock resists. The painted tower shows 11:47. Try aligning both hands.', 'error'); }
    render(); return;
  }
  if (action === 'digit') { if (state.safeInput.length < 4) state.safeInput += el.dataset.key; playBeep(); render(); return; }
  if (action === 'clear') { state.safeInput = ''; playClick(); render(); return; }
  if (action === 'safe-enter') {
    if (state.lock2) { say('The safe is already open.'); return; }
    if (checkSafeCode(state.safeInput)) { state.lock2 = true; state.safeOpen = true; markProgress(state, 'safe'); playClunk(); say('The tumblers fall into place. The safe door swings open.'); }
    else { recordAttempt(state, 'safe'); playBuzz(); say('The safe rejects that sequence. Read the number-words in the four moon books, shelf order.', 'error'); }
    state.safeInput = ''; render(); return;
  }
  if (action === 'keyhole') {
    const hole = el.dataset.hole; const expected = hole === '1' ? 'brass-key' : 'iron-key';
    if (!state.lock2) { playBuzz(); say('The second keyhole waits. Open the safe first.', 'error'); return; }
    if (state.selectedItem !== expected || !hasItem(state, expected)) { playBuzz(); say(`Select the ${itemLabel(expected)} in your inventory, then turn this keyhole.`, 'error'); return; }
    if (hole === '1') state.keysUsed.brass = true; else state.keysUsed.iron = true;
    state.selectedItem = null; playClunk(); markProgress(state, 'door'); say(`The ${itemLabel(expected).toLowerCase()} turns with a deep click.`); render(); return;
  }
  if (action === 'dial') {
    if (!state.keysUsed.brass || !state.keysUsed.iron) { playBuzz(); say('The moon dials are held fast. Turn both keys first.', 'error'); return; }
    const i = Number(el.dataset.dial); state.moonDial[i] = moonNext(state.moonDial[i]); playTick(); markProgress(state, 'door'); render(); say(`Moon dial ${i + 1}: ${state.moonDial[i]}.`); return;
  }
  if (action === 'door-handle') {
    if (!state.keysUsed.brass || !state.keysUsed.iron) { recordAttempt(state, 'door'); playBuzz(); say('The handle will not move. Both keys must be turned first.', 'error'); return; }
    if (checkMoonOrder(state.moonDial)) { state.lock3 = true; markProgress(state, 'door'); finish(); }
    else { recordAttempt(state, 'door'); state.moonDial = ['new','new','new','new']; playBuzz(); say('The moon order is wrong. The dials reset to New; follow the card: Crescent, Full, New, Half.', 'error'); render(); }
  }
}

function handleGlobalKeys(event) {
  if (event.key === 'Escape' && state.panel) { closeCurrentPanel(); return; }
  if (state.panel === 'clock' && ['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(event.key)) {
    event.preventDefault(); if (event.key === 'ArrowUp' || event.key === 'ArrowDown') state.clock.hour = ((state.clock.hour - 1 + (event.key === 'ArrowUp' ? 1 : 11)) % 12) + 1; else state.clock.minute = (state.clock.minute + (event.key === 'ArrowRight' ? 1 : 59)) % 60; playTick(); render();
  } else if (state.panel === 'door' && ['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(event.key)) {
    event.preventDefault(); const i = event.key === 'ArrowLeft' ? 0 : event.key === 'ArrowUp' ? 1 : event.key === 'ArrowRight' ? 2 : 3; state.moonDial[i] = moonNext(state.moonDial[i]); playTick(); render();
  } else if (state.panel === 'safe' && /^\d$/.test(event.key)) {
    if (state.safeInput.length < 4) state.safeInput += event.key; playBeep(); render();
  } else if (state.panel === 'safe' && event.key === 'Enter') document.querySelector('#safe-enter')?.click();
  else if (state.panel === 'safe' && event.key === 'Backspace') { state.safeInput = state.safeInput.slice(0,-1); render(); }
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
render();
