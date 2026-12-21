// Close-ups over the dimmed room: the three-lock door (brass key, keypad, symbol
// wheels), the dial safe, the five-book shelf, and the clue journal. Buttons are
// exported as rects so input.js and the renderer can never disagree.
import { PALETTE as P } from './config.js';
import { BOOKS, SYMBOL_GLYPHS, clueById } from './puzzles.js';
import { hasItem } from './inventory.js';
import { locksOpen } from './state.js';
import { panel, text } from './render-room.js';

export function overlayButtons(state) {
  const btns = [{ id: 'close', x: 946, y: 96, w: 44, h: 44, label: '✕' }];
  if (state.overlay === 'door') {
    btns.push({ id: 'use-key', x: 360, y: 300, w: 220, h: 52, label: state.locks.key ? '🗝 KEY LOCK OPEN ✓' : '🗝 Turn brass key' });
    '1234567890'.split('').forEach((d, i) => {
      btns.push({ id: `keypad-${d}`, x: 640 + (i % 3) * 72, y: 236 + Math.floor(i / 3) * 62, w: 62, h: 52, label: d });
    });
    btns.push({ id: 'keypad-clear', x: 784, y: 422, w: 62, h: 52, label: '⌫' });
    for (let i = 0; i < 3; i++) {
      btns.push({ id: `symbol-${i}-up`, x: 360 + i * 86, y: 430, w: 74, h: 40, label: '▲' });
      btns.push({ id: `symbol-${i}-down`, x: 360 + i * 86, y: 540, w: 74, h: 40, label: '▼' });
    }
    if (locksOpen(state) === 3) btns.push({ id: 'pull-door', x: 640, y: 510, w: 206, h: 64, label: '☀ PULL THE DOOR' });
  }
  if (state.overlay === 'safe') {
    for (let i = 0; i < 3; i++) {
      btns.push({ id: `dial-${i}-up`, x: 470 + i * 130, y: 250, w: 100, h: 48, label: '▲' });
      btns.push({ id: `dial-${i}-down`, x: 470 + i * 130, y: 420, w: 100, h: 48, label: '▼' });
    }
  }
  if (state.overlay === 'books') {
    BOOKS.forEach((b, i) => btns.push({ id: `book-${b.id}`, x: 360 + i * 116, y: 250, w: 100, h: 220, label: b.label }));
  }
  return btns;
}
function frame(ctx, title, subtitle) {
  ctx.fillStyle = 'rgba(4,12,16,0.66)'; ctx.fillRect(0, 0, 1280, 720);
  panel(ctx, 300, 84, 680, 540, 'rgba(10,26,32,0.98)', P.brass);
  text(ctx, title, 640, 124, 30, P.brass, 'center', '800');
  text(ctx, subtitle, 640, 158, 16, P.muted, 'center');
}
function drawButtons(ctx, state, skip = []) {
  for (const b of overlayButtons(state)) {
    if (skip.includes(b.id) || b.id.startsWith('book-')) continue;
    const hot = b.id === 'pull-door';
    panel(ctx, b.x, b.y, b.w, b.h, hot ? 'rgba(90,64,16,0.97)' : 'rgba(20,36,44,0.95)', hot ? P.brass : P.panelEdge);
    text(ctx, b.label, b.x + b.w / 2, b.y + b.h / 2, b.w < 70 ? 20 : 16, P.foam, 'center', '700');
  }
}
export function drawOverlay(ctx, state) {
  if (!state.overlay) return;
  if (state.overlay === 'door') {
    frame(ctx, '🚪 THE DOOR — 3 LOCKS', 'Each lock you open surges the tide +12%. Choose your moment.');
    text(ctx, 'LOCK 1 · BRASS KEY', 470, 220, 17, P.brass, 'center', '800');
    text(ctx, hasItem(state, 'brass-key') ? 'The brass key is in your hand.' : 'No brass key yet — the books hide it.', 470, 252, 15, P.text, 'center');
    text(ctx, 'LOCK 2 · KEYPAD', 743, 196, 17, P.brass, 'center', '800');
    panel(ctx, 640, 208, 206, 22, '#0a1216', P.panelEdge);
    text(ctx, state.locks.keypad ? 'OPEN ✓' : (state.keypadEntry.padEnd(4, '·').split('').join(' ')),
      743, 219, 16, state.locks.keypad ? P.good : P.foam, 'center', '800');
    if (!state.powerOn) text(ctx, 'keypad dead — no power', 743, 492, 14, P.danger, 'center');
    text(ctx, 'LOCK 3 · SYMBOL WHEELS', 470, 404, 17, P.brass, 'center', '800');
    state.symbolWheels.forEach((s, i) => {
      panel(ctx, 360 + i * 86, 478, 74, 54, state.locks.symbol ? 'rgba(20,60,40,0.95)' : '#0a1216', state.locks.symbol ? P.good : P.panelEdge);
      text(ctx, SYMBOL_GLYPHS[s], 397 + i * 86, 498, 26, P.foam, 'center');
      text(ctx, s, 397 + i * 86, 522, 12, P.muted, 'center');
    });
    text(ctx, '“gull, then wave, then moon”', 470, 600, 14, P.muted, 'center');
    if (locksOpen(state) < 3) text(ctx, `${locksOpen(state)}/3 locks open · water ${Math.round(state.water)}% and rising`, 743, 540, 15, P.foam, 'center', '700');
    drawButtons(ctx, state);
  }
  if (state.overlay === 'safe') {
    frame(ctx, '🔐 DIAL SAFE', state.safeOpen ? 'Open. The crank handle was inside.' : 'Hour · minute’s first digit · high tide. Clock 7:25, tide chart 9…');
    state.safeDials.forEach((d, i) => {
      panel(ctx, 470 + i * 130, 312, 100, 96, state.safeOpen ? 'rgba(20,60,40,0.95)' : '#0a1216', state.safeOpen ? P.good : P.brass);
      text(ctx, String(d), 520 + i * 130, 360, 52, P.foam, 'center', '800');
    });
    text(ctx, state.safeOpen ? '⚙ crank handle taken ✓' : 'Turn each dial with ▲ ▼ — the safe clicks when it agrees.',
      640, 510, 17, state.safeOpen ? P.good : P.text, 'center');
    drawButtons(ctx, state);
  }
  if (state.overlay === 'books') {
    frame(ctx, '📚 FIVE BOOKS', state.booksSolved ? 'The compartment is open — brass key taken.' : 'Press them in the painting’s stripe order. A wrong press resets the row.');
    BOOKS.forEach((b, i) => {
      const x = 360 + i * 116;
      panel(ctx, x, 250, 100, 220, b.color, 'rgba(0,0,0,0.45)');
      text(ctx, b.label, x + 50, 300, 18, '#fff', 'center', '800');
      text(ctx, '📖', x + 50, 360, 40, '#fff', 'center');
    });
    const pips = '●'.repeat(state.bookProgress) + '○'.repeat(5 - state.bookProgress);
    text(ctx, state.booksSolved ? '🗝 brass key ✓' : `order progress  ${pips}`, 640, 520, 20, P.brass, 'center', '800');
    drawButtons(ctx, state);
  }
  if (state.overlay === 'journal') {
    frame(ctx, `📓 CLUE JOURNAL — ${state.clues.length}/9`, 'Everything the room has told you, in the order you found it.');
    if (!state.clues.length) text(ctx, 'No clues yet. Click the porthole, chalkboard, clock…', 640, 300, 18, P.text, 'center');
    state.clues.forEach((id, i) => {
      const clue = clueById(id);
      text(ctx, `${i + 1}. ${clue.name}:`, 340, 210 + i * 42, 16, P.brass, 'left', '800');
      text(ctx, clue.text, 340, 232 + i * 42, 15, P.text, 'left');
    });
    drawButtons(ctx, state);
  }
}
