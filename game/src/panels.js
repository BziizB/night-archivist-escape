// Owns the visual and interactive rendering of puzzle and clue panels.
import { formatMoon } from './puzzles.js';
import { hintTierOf, hintTextOf } from './hints.js';
import { hasItem } from './inventory.js';

const BOOKS = [
  ['Three Moons', 'A field guide to lunar tides.'], ['One Lantern', 'A keeper’s journal from the north stair.'],
  ['Four Bells', 'A record of midnight tower chimes.'], ['Two Keys', 'A locksmith’s account of the old archive.'],
  ['The Salt Atlas', 'A coast map with a torn corner.'], ['Winter Glass', 'Reflections from a frozen observatory.']
];
const NUMBER_WORDS = { zero: '0', one: '1', two: '2', three: '3', four: '4', five: '5', six: '6', seven: '7', eight: '8', nine: '9' };
function bookDigit(title) {
  const first = title.split(/\s+/)[0].toLowerCase();
  return NUMBER_WORDS[first] || null;
}

function moonSvg(phase, size = 44) {
  const r = 19, c = 22;
  let inner = '';
  if (phase === 'full') inner = `<circle cx="${c}" cy="${c}" r="${r - 2}" fill="#f3e4be"/>`;
  else if (phase === 'half') inner = `<path d="M${c} ${c - r + 2}A${r - 2} ${r - 2} 0 0 1 ${c} ${c + r - 2}Z" fill="#e9d9ae"/>`;
  else if (phase === 'crescent') inner = `<circle cx="${c}" cy="${c}" r="${r - 2}" fill="#e9d9ae"/><circle cx="${c + 8}" cy="${c - 2}" r="${r - 5}" fill="#1b2a38"/>`;
  else inner = `<circle cx="${c}" cy="${c}" r="${r - 3}" fill="#131c26" stroke="#5a6a72"/>`;
  return `<svg class="moon-svg" width="${size}" height="${size}" viewBox="0 0 44 44" aria-hidden="true"><circle cx="${c}" cy="${c}" r="${r}" fill="#1b2a38" stroke="#c9a45c" stroke-width="2.2"/>${inner}</svg>`;
}

function keySvg(color, size = 54) {
  return `<svg class="key-svg" width="${size}" height="${Math.round(size * 0.42)}" viewBox="0 0 64 27" aria-hidden="true"><g stroke="${color}" stroke-width="4" fill="none" stroke-linecap="round"><circle cx="12" cy="13.5" r="8" fill="${color}" fill-opacity=".22"/><path d="M20 13.5H56M46 13.5v8M56 13.5v9"/></g></svg>`;
}

function metaRow(state, lock) {
  const tier = hintTierOf(state, lock);
  const dots = [1, 2, 3].map(i => `<i class="hint-dot${i <= tier ? ' on' : ''}"></i>`).join('');
  const hint = tier ? `<p class="panel-hint">HINT ${tier}/3 · ${hintTextOf(state, lock)}</p>` : '';
  return `<div class="panel-meta"><span>Attempts <b>${state.attempts[lock]}</b></span><span class="hint-dots" aria-label="Hint tier ${tier} of 3">${dots}</span><span>Hint ${tier}/3</span></div>${hint}`;
}

function lockBadge(label, open) {
  return `<span class="lock-state${open ? ' open' : ''}">${open ? `${label} OPEN ✓` : label}</span>`;
}

function clockPanel(state) {
  const ticks = Array.from({ length: 12 }, (_, i) => `<i class="tick" style="transform:rotate(${i * 30}deg)"></i>`).join('');
  const hourAngle = state.clock.hour * 30 + state.clock.minute / 2;
  const minuteAngle = state.clock.minute * 6;
  const drawer = state.drawerOpen
    ? `<div class="drawer-visual open"><div class="drawer-tray"><div class="drawer-item">${keySvg('#f0c96a')}<span>Brass key</span></div><div class="drawer-item"><span class="note-paper">✎</span><span>Archive note</span></div></div>
      <div class="pickup-row"><span>✦ The drawer springs open.</span>${hasItem(state, 'brass-key') ? '<span class="collected-tag">Brass key ✓</span>' : '<button id="collect-brass-key" data-action="collect" data-collect="brass-key">Collect brass key</button>'}${hasItem(state, 'note') ? '<span class="collected-tag">Note ✓</span>' : '<button id="collect-note" data-action="collect" data-collect="note">Collect note</button>'}</div></div>`
    : `<div class="drawer-visual"><div class="drawer-face"><span class="drawer-pull"></span><span>Hidden drawer — locked</span></div></div>`;
  return `<div class="panel-cols clock-cols">
    <div class="clock-display">
      <div class="clock-face">${ticks}<span class="roman top">XII</span><span class="roman right">III</span><span class="roman bottom">VI</span><span class="roman left">IX</span>
      <i class="ghost-hand ghost-hour" style="transform:rotate(353.5deg)"></i><i class="ghost-hand ghost-minute" style="transform:rotate(282deg)"></i>
      <i class="hour-hand" style="transform:rotate(${hourAngle}deg)"></i><i class="minute-hand" style="transform:rotate(${minuteAngle}deg)"></i><i class="clock-pin"></i></div>
      <span class="time-readout">${String(state.clock.hour).padStart(2, '0')}:${String(state.clock.minute).padStart(2, '0')}</span>
      <span class="target-chip">TARGET 11:47 · from the painting</span>
    </div>
    <div class="panel-side">
      <div class="clue-card">${moonSvg('crescent', 38)}<div><b>The painting reads 11:47</b><span>Match the tower clock, then try the drawer. Gold ghost hands mark the target.</span></div></div>
      <div class="steppers"><div><button data-action="hour-minus" id="clock-hour-minus" aria-label="Hour down">−</button><b>HOUR ${String(state.clock.hour).padStart(2, '0')}</b><button data-action="hour-plus" id="clock-hour-plus" aria-label="Hour up">+</button></div><div><button data-action="minute-minus" id="clock-minute-minus" aria-label="Minute down">−</button><b>MINUTE ${String(state.clock.minute).padStart(2, '0')}</b><button data-action="minute-plus" id="clock-minute-plus" aria-label="Minute up">+</button></div></div>
      ${metaRow(state, 'clock')}
      <button class="primary-button" id="clock-confirm" data-action="clock-confirm">Try the drawer</button>
    </div>
  </div>
  ${drawer}`;
}

function booksPanel(state) {
  const spines = BOOKS.map(([title], i) => {
    const digit = bookDigit(title);
    const read = state.readBooks.includes(title);
    const badge = digit ? `<span class="order-badge${read ? ' read' : ''}">${read ? digit : '?'}</span>` : '';
    return `<button class="book-spine spine-${i}${read ? ' read' : ''}" data-action="book" data-book="${title}">${badge}<span class="spine-title">${title}</span></button>`;
  }).join('');
  const ribbon = BOOKS.slice(0, 4).map(([title]) => {
    const read = state.readBooks.includes(title);
    return `<span class="code-slot${read ? ' filled' : ''}">${read ? bookDigit(title) : '?'}</span>`;
  }).join('<i class="code-dot">·</i>');
  return `<p class="clue-copy">The note: “Four books watch the moon. Read the first number-word in each title, in shelf order.”</p>
  <div class="book-grid">${spines}</div>
  <div class="code-ribbon"><span class="ribbon-label">SAFE CODE · shelf order</span><div class="ribbon-slots">${ribbon}</div></div>
  <div class="book-reveal" aria-live="polite">${state.bookTitle ? `<strong>${state.bookTitle}</strong><span>${BOOKS.find(b => b[0] === state.bookTitle)?.[1] || ''}</span>` : 'Select a spine to read its title.'}</div>
  ${metaRow(state, 'safe')}`;
}

function safePanel(state) {
  const chips = BOOKS.slice(0, 4).map(([title], i) => {
    const read = state.readBooks.includes(title);
    return `<div class="clue-chip${read ? ' read' : ''}"><span class="chip-order">${i + 1}</span><span class="chip-title">${title}</span><span class="chip-digit">${read ? bookDigit(title) : '?'}</span></div>`;
  }).join('');
  const slots = [0, 1, 2, 3].map(i => `<span class="safe-slot${state.safeInput[i] ? ' filled' : ''}">${state.safeInput[i] || '–'}</span>`).join('');
  const errored = state.lastError?.panel === 'safe' && Date.now() - state.lastError.at < 700;
  const pickups = state.safeOpen
    ? `<div class="pickup-row"><span>Safe unlocked.</span>${hasItem(state, 'iron-key') ? '<span class="collected-tag">Iron key ✓</span>' : '<button id="collect-iron-key" data-action="collect" data-collect="iron-key">Collect iron key</button>'}${hasItem(state, 'moon-card') ? '<span class="collected-tag">Moon card ✓</span>' : '<button id="collect-moon-card" data-action="collect" data-collect="moon-card">Collect moon card</button>'}</div>`
    : '';
  return `<div class="panel-cols safe-cols">
    <div class="panel-side clue-side">
      <div class="clue-side-title">THE MOON BOOKS · shelf order</div>
      ${chips}
      <p class="clue-side-note">First number-word of each title becomes one digit.</p>
    </div>
    <div class="panel-side safe-side">
      <svg class="safe-dial${state.safeOpen ? ' open' : ''}" width="96" height="96" viewBox="0 0 96 96" aria-hidden="true"><circle cx="48" cy="48" r="42" fill="#25353b" stroke="#d2b36d" stroke-width="4"/><g stroke="#d2b36d" stroke-width="2.6" stroke-linecap="round" transform="rotate(${state.safeInput.length * 40} 48 48)">${Array.from({ length: 12 }, (_, i) => `<path d="M48 10v7" transform="rotate(${i * 30} 48 48)"/>`).join('')}</g><circle cx="48" cy="48" r="17" fill="#121f28"/><circle cx="48" cy="48" r="5" fill="#d9c38e"/><path d="M48 48V34" stroke="#f0c96a" stroke-width="3.4" stroke-linecap="round" transform="rotate(${state.safeInput.length * 40} 48 48)"/></svg>
      <div class="safe-display${errored ? ' error-flash' : ''}" aria-live="polite">${slots}</div>
      <div class="keypad">${['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '↵'].map(key => key === 'C' ? '<button id="safe-clear" data-action="clear">C</button>' : key === '↵' ? '<button id="safe-enter" data-action="safe-enter">ENTER</button>' : `<button data-action="digit" data-key="${key}">${key}</button>`).join('')}</div>
      ${metaRow(state, 'safe')}
    </div>
  </div>
  ${pickups}`;
}

function doorPanel(state) {
  const keysTurned = (state.keysUsed.brass ? 1 : 0) + (state.keysUsed.iron ? 1 : 0);
  const card = hasItem(state, 'moon-card')
    ? `<div class="moon-card-strip"><span class="strip-label">MOON CARD</span>${['crescent', 'full', 'new', 'half'].map(p => `<span class="strip-phase">${moonSvg(p, 30)}<small>${formatMoon(p)}</small></span>`).join('<i class="strip-arrow">→</i>')}</div>`
    : `<div class="moon-card-strip locked-strip"><span class="strip-label">MOON CARD</span><span class="strip-locked">Still inside the safe — open Lock 2 first.</span></div>`;
  const hole = (n, turned, name, color) => `<button id="door-keyhole-${n}" data-action="keyhole" data-hole="${n}" class="${turned ? 'turned' : ''}"><span class="keyhole-visual">${turned ? keySvg(color, 58) : '<i class="keyhole-dot"></i>'}</span><small>${name}</small><span class="keyhole-state">${turned ? 'Turned ✓' : 'Select key, then turn'}</span></button>`;
  return `${card}
  <div class="door-controls">
    <div class="keyholes">${hole(1, state.keysUsed.brass, 'FIRST KEY · BRASS', '#f0c96a')}${hole(2, state.keysUsed.iron, 'SECOND KEY · IRON', '#c8d4dc')}</div>
    <div class="moon-dials">${state.moonDial.map((moon, i) => `<button data-action="dial" data-dial="${i}" aria-label="Moon dial ${i + 1}: ${formatMoon(moon)}">${moonSvg(moon, 52)}<small>${formatMoon(moon)}</small></button>`).join('')}</div>
    <div class="door-progress">Keys turned <b>${keysTurned}/2</b> · Set the dials to the card’s order</div>
  </div>
  ${metaRow(state, 'door')}
  <button class="primary-button" id="door-handle" data-action="door-handle">Turn the handle</button>`;
}

export function openPanel(state, panel, root, handlers) {
  state.panel = panel; renderPanel(state, root, handlers);
}
export function closePanel(state, root) { state.panel = null; root.innerHTML = ''; }
export function renderPanel(state, root, handlers) {
  if (!state.panel) { root.innerHTML = ''; return; }
  const close = '<button id="panel-close" class="close-button" data-action="close" aria-label="Close panel">× <span>Close</span></button>';
  let body = '';
  let badge = '';
  if (state.panel === 'painting') {
    body = `<div class="painting-large"><div class="painting-moon">◐</div><div class="tower-clock"><span>XI</span><b>11:47</b><span>VI</span></div><div class="paint-land">A sliver of moon hangs above the tower clock.</div></div><p class="clue-copy">At the moon’s height, the tower clock reads <strong>11:47</strong>.</p><p class="clue-sub">Set the grandfather clock to this time — Lock 1 listens for it.</p>`;
    badge = lockBadge('LOCK 1 · CLOCK', state.lock1);
  }
  if (state.panel === 'clock') { body = clockPanel(state); badge = lockBadge('LOCK 1 · CLOCK', state.lock1); }
  if (state.panel === 'books') { body = booksPanel(state); badge = lockBadge('LOCK 2 · SAFE', state.lock2); }
  if (state.panel === 'safe') { body = safePanel(state); badge = lockBadge('LOCK 2 · SAFE', state.lock2); }
  if (state.panel === 'door') { body = doorPanel(state); badge = lockBadge('LOCK 3 · DOOR', state.lock3); }
  const shake = state.lastError?.panel === state.panel && Date.now() - state.lastError.at < 700 ? ' panel-shake' : '';
  root.innerHTML = `<div class="panel-scrim"><section class="panel-card${shake}" role="dialog" aria-modal="true" aria-label="${state.panel} panel">${close}<div class="panel-kicker">THE NIGHT ARCHIVE</div><h2>${state.panel === 'painting' ? 'The tower’s witness' : state.panel === 'clock' ? 'Grandfather clock' : state.panel === 'books' ? 'The moon index' : state.panel === 'safe' ? 'Iron safe' : 'The three-lock door'}</h2><div class="panel-badge-row">${badge}</div>${body}</section></div>`;
  root.querySelector('#panel-close')?.addEventListener('click', handlers.close);
  root.querySelectorAll('[data-action]').forEach(el => { if (el.id !== 'panel-close') el.addEventListener('click', handlers.action); });
}
export { BOOKS };
