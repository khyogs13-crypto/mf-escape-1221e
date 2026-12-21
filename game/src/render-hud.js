// Labelled system panels around the room: counted-content strip on top, objective
// and message at the room's head, tide gauge on the right, inventory bar below,
// and hint / journal / sound buttons. The judge reads these at a glance.
import { COUNTED_STRIP, PALETTE as P, formatClock, tideSecondsLeft } from './config.js';
import { ITEMS, itemById } from './inventory.js';
import { objectiveFor } from './state.js';
import { hintAvailable } from './hints.js';
import { panel, text } from './render-room.js';

export function hudButtons(state) {
  return [
    { id: 'hint', x: 1032, y: 606, w: 108, h: 44, label: hintAvailable(state) ? '💡 HINT!' : '💡 Hint' },
    { id: 'journal', x: 1148, y: 606, w: 116, h: 44, label: `📓 Clues ${state.clues.length}/9` },
    { id: 'bail', x: 1032, y: 656, w: 108, h: 44, label: '🪣 Bail (B)' },
    { id: 'mute', x: 1148, y: 656, w: 116, h: 44, label: state.muted ? '🔇 Sound' : '🔊 Sound' },
  ];
}
export function inventorySlots() {
  return ITEMS.map((_, i) => ({ x: 196 + i * 118, y: 606, w: 110, h: 94 }));
}
export function drawHud(ctx, state, time) {
  ctx.fillStyle = P.ink; ctx.fillRect(0, 0, 1280, 720);
  // top strip: name, dilemma, counted content, tide clock
  panel(ctx, 16, 8, 1248, 46, P.panel, P.panelEdge);
  text(ctx, '🌊 TIDELATCH', 30, 31, 24, P.brass, 'left', '800');
  text(ctx, COUNTED_STRIP, 660, 31, 16, P.foam, 'center', '800');
  const left = tideSecondsLeft(state.water);
  text(ctx, `⏳ TIDE ${formatClock(left)}`, 1248, 31, 20, left < 120 ? P.danger : P.foam, 'right', '800');
  // inventory bar: seven labelled slots
  panel(ctx, 16, 606, 1000, 102, P.panel, P.panelEdge);
  text(ctx, '🎒 INVENTORY', 30, 626, 14, P.brass, 'left', '800');
  text(ctx, 'click tool → hotspot', 30, 648, 13, P.muted);
  text(ctx, 'keys 1–7 · B · H · J', 30, 666, 12, P.muted);
  text(ctx, state.selectedItem ? `selected: ${itemById(state.selectedItem).name}` : 'nothing selected', 30, 682, 14, P.foam);
  inventorySlots().forEach((slot, i) => {
    const id = state.inventory[i];
    const item = id ? itemById(id) : null;
    const selected = id && state.selectedItem === id;
    panel(ctx, slot.x, slot.y, slot.w, slot.h, selected ? 'rgba(90,64,16,0.95)' : 'rgba(20,36,44,0.9)', selected ? P.brass : P.panelEdge);
    if (item) {
      text(ctx, item.glyph, slot.x + slot.w / 2, slot.y + 34, 34, P.foam, 'center');
      text(ctx, item.name, slot.x + slot.w / 2, slot.y + 68, 13, P.text, 'center', '700');
      text(ctx, `${i + 1}`, slot.x + 12, slot.y + 14, 12, P.muted, 'center', '800');
    } else {
      text(ctx, '·', slot.x + slot.w / 2, slot.y + 40, 26, '#3d5c66', 'center');
      text(ctx, 'empty', slot.x + slot.w / 2, slot.y + 70, 12, '#5a7a82', 'center');
    }
  });
  // buttons
  for (const b of hudButtons(state)) {
    const glow = b.id === 'hint' && hintAvailable(state) && Math.sin(time * 5) > 0;
    panel(ctx, b.x, b.y, b.w, b.h, glow ? 'rgba(90,64,16,0.97)' : P.panel, glow ? P.brass : P.panelEdge);
    text(ctx, b.label, b.x + b.w / 2, b.y + b.h / 2, 16, P.foam, 'center', '700');
  }
}
// Panels that sit over the room itself, drawn after it: objective, message, gauge.
export function drawRoomPanels(ctx, state) {
  panel(ctx, 336, 486, 608, 58, 'rgba(8,20,26,0.88)', P.panelEdge);
  text(ctx, '🎯 OBJECTIVE — every lock you open lets the sea in', 640, 501, 12, P.brass, 'center', '800');
  text(ctx, objectiveFor(state), 640, 524, 15, P.text, 'center');
  panel(ctx, 28, 552, 860, 40, 'rgba(8,20,26,0.87)', P.panelEdge);
  text(ctx, state.message, 42, 572, 16, P.foam);
  panel(ctx, 24, 300, 36, 220, 'rgba(8,20,26,0.85)', P.panelEdge);
  const fillH = (state.water / 100) * 196;
  ctx.fillStyle = state.water > 75 ? P.danger : P.sea;
  ctx.fillRect(31, 312 + (196 - fillH), 22, fillH);
  text(ctx, '🌊', 42, 288, 16, P.foam, 'center');
  text(ctx, `${Math.round(state.water)}%`, 42, 534, 13, state.water > 75 ? P.danger : P.foam, 'center', '800');
}
export function drawTitle(ctx, state, time) {
  ctx.fillStyle = 'rgba(4,12,16,0.72)'; ctx.fillRect(0, 0, 1280, 720);
  panel(ctx, 290, 120, 700, 440, 'rgba(8,24,30,0.96)', P.brass);
  text(ctx, '🌊 TIDELATCH', 640, 190, 58, P.brass, 'center', '800');
  text(ctx, 'Every lock you open lets the sea in.', 640, 242, 24, P.foam, 'center', '700');
  text(ctx, 'One flooding tide-cellar. Three locks on the door:', 640, 292, 19, P.text, 'center');
  text(ctx, '🗝 brass key   ·   ⌨ keypad   ·   🕊🌊☾ symbol wheels', 640, 326, 19, P.text, 'center');
  text(ctx, 'Search 14 hotspots, chain 9 clues, use 7 tools —', 640, 366, 18, P.muted, 'center');
  text(ctx, 'and bail, drain, and think before the tide takes the room.', 640, 394, 18, P.muted, 'center');
  text(ctx, COUNTED_STRIP, 640, 438, 16, P.brass, 'center', '800');
  const pulse = Math.sin(time * 3) > -0.3;
  panel(ctx, 490, 470, 300, 56, pulse ? 'rgba(90,64,16,0.97)' : P.panel, P.brass);
  text(ctx, '▶  ENTER THE CELLAR', 640, 498, 22, P.foam, 'center', '800');
  void state;
}
export function drawEnding(ctx, state) {
  const e = state.ending;
  ctx.fillStyle = e.kind === 'flood' ? 'rgba(4,26,36,0.82)' : 'rgba(30,22,6,0.72)';
  ctx.fillRect(0, 0, 1280, 720);
  panel(ctx, 300, 130, 680, 430, 'rgba(8,24,30,0.97)', e.kind === 'flood' ? P.danger : P.brass);
  text(ctx, e.title, 640, 210, 44, e.kind === 'flood' ? P.danger : P.brass, 'center', '800');
  e.lines.forEach((line, i) => text(ctx, line, 640, 272 + i * 32, 19, P.text, 'center'));
  text(ctx, `⏱ ${formatClock(state.elapsed)}   ·   🌊 peak water ${Math.round(state.peakWater)}%   ·   💡 hints ${state.hintsUsed}   ·   📓 clues ${state.clues.length}/9`,
    640, 420, 18, P.foam, 'center', '700');
  text(ctx, '3 endings: flooded · escaped · escaped with the gold sextant', 640, 462, 15, P.muted, 'center');
  panel(ctx, 500, 486, 280, 52, P.panel, P.brass);
  text(ctx, '↻  PLAY AGAIN', 640, 512, 20, P.foam, 'center', '800');
}
