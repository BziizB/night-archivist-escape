const ITEMS = {
  'brass-key': { icon: '🗝', label: 'Brass key', hint: 'A warm brass key for the first door lock.' },
  note: { icon: '✎', label: 'Archive note', hint: 'A riddle about the books that watch the moon.' },
  'iron-key': { icon: '⚿', label: 'Iron key', hint: 'A heavy key for the second door lock.' },
  'moon-card': { icon: '☾', label: 'Moon-phase card', hint: 'Crescent → Full → New → Half.' }
};

export function addItem(state, id) {
  if (!state.inventory.includes(id)) state.inventory.push(id);
}
export function hasItem(state, id) { return state.inventory.includes(id); }
export function selectItem(state, id) { state.selectedItem = state.selectedItem === id ? null : id; }
export function itemLabel(id) { return ITEMS[id]?.label || id; }
export function renderInventory(state, root) {
  const slots = state.inventory.map(id => {
    const item = ITEMS[id];
    const selected = state.selectedItem === id ? ' selected' : '';
    return `<button class="inventory-slot${selected}" data-item="${id}" title="${item.hint}" aria-label="${item.label}${selected ? ', selected' : ''}"><span class="item-icon">${item.icon}</span><span>${item.label}</span></button>`;
  }).join('');
  root.innerHTML = `<div class="inventory-title">INVENTORY</div><div class="inventory-slots">${slots || '<span class="empty-inventory">Nothing collected yet</span>'}</div>`;
}
