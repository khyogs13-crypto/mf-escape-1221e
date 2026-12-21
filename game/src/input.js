// Mouse and keyboard. Clicks land in order: title/ending buttons, overlay buttons,
// HUD buttons, inventory slots, then room hotspots. Keys 1–7 select tools, B bails,
// H asks for a (stall-earned) hint, J opens the journal, Esc closes a close-up.
import { hotspotAt, interactHotspot, bailWater, openDoorLock } from './hotspots.js';
import { addItem, hasItem, selectInventorySlot } from './inventory.js';
import { pressBook, pressKeypadDigit, turnSafeDial, turnSymbolWheel } from './puzzles.js';
import { hudButtons, inventorySlots } from './render-hud.js';
import { overlayButtons } from './render-overlays.js';

const inside = (b, x, y) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h;

export function handleClick(state, x, y, api) {
  if (state.phase === 'title') { if (inside({ x: 490, y: 470, w: 300, h: 56 }, x, y)) api.startGame(); return; }
  if (state.phase === 'ending') { if (inside({ x: 500, y: 486, w: 280, h: 52 }, x, y)) api.restart(); return; }
  if (state.overlay) {
    const btn = overlayButtons(state).find((b) => inside(b, x, y));
    if (btn) overlayAction(state, btn.id, api);
    return;
  }
  const hud = hudButtons(state).find((b) => inside(b, x, y));
  if (hud) {
    if (hud.id === 'hint') api.askHint();
    if (hud.id === 'journal') api.openOverlay('journal');
    if (hud.id === 'bail') bailWater(state, api);
    if (hud.id === 'mute') { state.muted = !state.muted; api.say(state.muted ? 'Sound off.' : 'Sound on.'); }
    return;
  }
  const slot = inventorySlots().findIndex((s) => inside(s, x, y));
  if (slot >= 0) {
    const picked = selectInventorySlot(state, slot);
    if (picked) { api.sfx.click(state); api.say(`Selected: ${picked}. Now click where it belongs.`); }
    return;
  }
  const spot = hotspotAt(state, x, y);
  if (spot) interactHotspot(state, spot.id, api);
}
function overlayAction(state, id, api) {
  if (id === 'close') { api.closeOverlay(); api.sfx.click(state); return; }
  if (id === 'use-key') {
    if (state.locks.key) return;
    if (hasItem(state, 'brass-key')) openDoorLock(state, 'key', api);
    else { api.sfx.wrong(state); api.say('No brass key yet. Five books hide it — in stripe order.'); }
    return;
  }
  if (id.startsWith('keypad-')) {
    if (state.locks.keypad) return;
    if (!state.powerOn) { api.sfx.wrong(state); api.say('The keypad is dead. Restore power at the fuse box.'); return; }
    if (id === 'keypad-clear') { state.keypadEntry = state.keypadEntry.slice(0, -1); api.sfx.click(state); return; }
    const result = pressKeypadDigit(state, id.slice(7));
    api.sfx.click(state);
    if (result === 'solved') openDoorLock(state, 'keypad', api);
    if (result === 'wrong') { state.keypadEntry = ''; state.shake = 0.6; api.sfx.wrong(state); api.say('Buzz. Wrong code. The UV digits on the wall know it.'); }
    return;
  }
  if (id.startsWith('symbol-')) {
    if (state.locks.symbol) return;
    const [, index, dir] = id.split('-');
    const solved = turnSymbolWheel(state, Number(index), dir === 'up' ? 1 : -1);
    api.sfx.click(state);
    if (solved) openDoorLock(state, 'symbol', api);
    return;
  }
  if (id === 'pull-door') { api.escapeNow(); return; }
  if (id.startsWith('dial-')) {
    if (state.safeOpen) return;
    const [, index, dir] = id.split('-');
    const solved = turnSafeDial(state, Number(index), dir === 'up' ? 1 : -1);
    api.sfx.click(state);
    if (solved) {
      state.safeOpen = true; addItem(state, 'crank'); api.progress(); api.sfx.unlock(state);
      api.say('The safe clicks open: a crank handle! The valve has been waiting for it.');
    }
    return;
  }
  if (id.startsWith('book-')) {
    if (state.booksSolved) return;
    const result = pressBook(state, id.slice(5));
    if (result === 'right') { api.sfx.click(state); api.say(`A book sinks with a click… ${state.bookProgress}/5 in order.`); }
    if (result === 'wrong') { state.shake = 0.5; api.sfx.wrong(state); api.say('The row springs back. Stripe order: crimson, teal, gold, violet, moss.'); }
    if (result === 'solved') {
      state.booksSolved = true; addItem(state, 'brass-key'); api.progress(); api.sfx.unlock(state);
      api.say('A compartment springs open behind the books: the brass key!');
    }
  }
}
export function handleKey(state, key, api) {
  if (state.phase === 'title' && (key === 'Enter' || key === ' ')) { api.startGame(); return; }
  if (state.phase !== 'playing') return;
  if (key === 'Escape') { api.closeOverlay(); return; }
  if (key >= '1' && key <= '7') { selectInventorySlot(state, Number(key) - 1); api.sfx.click(state); return; }
  const k = key.toLowerCase();
  if (k === 'b') bailWater(state, api);
  if (k === 'h') api.askHint();
  if (k === 'j') api.openOverlay(state.overlay === 'journal' ? null : 'journal');
  if (k === 'm') state.muted = !state.muted;
}
export function updateHover(state, x, y) {
  state.hoverHotspot = state.overlay ? null : (hotspotAt(state, x, y)?.id ?? null);
}
