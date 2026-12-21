// Every code in TIDELATCH is deducible from a clue in the room, never brute-forced:
// the keypad digits glow under UV light, the safe dial reads off clock + tide chart,
// the book order is painted in stripes, the symbol wheels follow the chalk rhyme.
export const KEYPAD_CODE = '4816';            // UV digits hidden on the wall
export const SAFE_DIAL_CODE = [7, 2, 9];      // clock hour 7, minute tens 2, high tide 9
export const BOOK_ORDER = ['crimson', 'teal', 'gold', 'violet', 'moss']; // painting stripes
export const BOOKS = [
  { id: 'gold', label: 'Gold', color: '#e8b34b' },
  { id: 'moss', label: 'Moss', color: '#5d8a4a' },
  { id: 'crimson', label: 'Crimson', color: '#b03a3a' },
  { id: 'violet', label: 'Violet', color: '#7a5aa8' },
  { id: 'teal', label: 'Teal', color: '#2a8a8f' },
];
export const SYMBOLS = ['gull', 'wave', 'moon', 'anchor', 'shell', 'star'];
export const SYMBOL_GLYPHS = { gull: '🕊', wave: '🌊', moon: '☾', anchor: '⚓', shell: '🐚', star: '★' };
export const SYMBOL_CODE = ['gull', 'wave', 'moon']; // chalk rhyme: "gull, then wave, then moon"
export const CLUES = [
  { id: 'tide-chart', name: 'Tide chart', text: 'High tide mark: 9. The sea is already past 6.' },
  { id: 'clock', name: 'Stopped clock', text: 'The keeper clock stopped at 7:25.' },
  { id: 'chalk', name: 'Chalk rhyme', text: '“Gull, then wave, then moon — the door remembers the sea.”' },
  { id: 'stripes', name: 'Painting stripes', text: 'Stripes under the painting: crimson, teal, gold, violet, moss.' },
  { id: 'drawer-note', name: 'Drawer note', text: '“Fuse first. The lamp sees what eyes miss.”' },
  { id: 'uv-digits', name: 'UV digits', text: 'Glowing on the wall: 4 · 8 · 1 · 6.' },
  { id: 'dial-rule', name: 'Dial rule', text: 'Safe dial: hour, minute’s first digit, high tide.' },
  { id: 'valve-tag', name: 'Valve tag', text: '“Oil her, crank her, she drains — once a minute.”' },
  { id: 'keeper-log', name: 'Keeper’s log', text: '“Every lock I open lets the sea in. Order matters.”' },
];
export const clueById = (id) => CLUES.find((c) => c.id === id);
export function pressBook(state, bookId) {
  const expected = BOOK_ORDER[state.bookProgress];
  if (bookId === expected) {
    state.bookProgress += 1;
    return state.bookProgress >= BOOK_ORDER.length ? 'solved' : 'right';
  }
  state.bookProgress = bookId === BOOK_ORDER[0] ? 1 : 0;
  return 'wrong';
}
export function turnSafeDial(state, index, delta) {
  state.safeDials[index] = (state.safeDials[index] + delta + 10) % 10;
  return state.safeDials.every((d, i) => d === SAFE_DIAL_CODE[i]);
}
export function turnSymbolWheel(state, index, delta) {
  const cur = SYMBOLS.indexOf(state.symbolWheels[index]);
  state.symbolWheels[index] = SYMBOLS[(cur + delta + SYMBOLS.length) % SYMBOLS.length];
  return state.symbolWheels.every((s, i) => s === SYMBOL_CODE[i]);
}
export function pressKeypadDigit(state, digit) {
  if (state.keypadEntry.length >= 4) state.keypadEntry = '';
  state.keypadEntry += digit;
  if (state.keypadEntry.length < 4) return 'typing';
  return state.keypadEntry === KEYPAD_CODE ? 'solved' : 'wrong';
}
