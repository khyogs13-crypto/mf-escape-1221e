// Hints appear only after the room has stalled (TIDE.hintStallSeconds without
// progress), three tiers per stage: a nudge, a pointer, then the plain answer.
import { TIDE } from './config.js';
import { stageFor } from './state.js';
export const HINTS = {
  rug: ['Keepers hide things low.', 'The rug’s corner is curled up.', 'Click the rug: a screwdriver is under it.'],
  drawer: ['The drawer is screwed, not locked.', 'Select the screwdriver, click the drawer.', 'Screwdriver on drawer: fuse and oil can inside.'],
  fuse: ['The keypad and lamp need power.', 'The fuse box is beside the door.', 'Select the glass fuse, click the fuse box.'],
  lamp: ['The note said the lamp sees more.', 'Click the lamp for its violet light.', 'UV light reveals 4·8·1·6 on the wall — the keypad code.'],
  books: ['The painting’s stripes are an order.', 'Crimson first. Check the journal (J).', 'Press crimson, teal, gold, violet, moss for the brass key.'],
  safe: ['Slide the painting; read clock and tide chart.', 'Hour, minute’s first digit, high tide.', 'Clock 7:25 and tide 9 make the dial code 7-2-9.'],
  valve: ['The valve tag explains her temper.', 'Oil first, then the crank from the safe.', 'Oil the valve, fit the crank, turn it to drain 20%.'],
  locks: ['Three locks, three clues already found.', 'Key, keypad 4816, symbols from the chalk rhyme.', 'Brass key, code 4816, wheels gull-wave-moon. Each lock surges the tide +12%.'],
  door: ['Nothing left but the door itself.', 'Click the door, then pull it open.', 'Open the door now — with the sextant for the golden ending.'],
};
export function hintAvailable(state) {
  return state.phase === 'playing' && state.elapsed - state.lastProgressAt >= TIDE.hintStallSeconds;
}
export function nextHint(state) {
  const tiers = HINTS[stageFor(state)];
  const tier = Math.min(state.hintTier?.[stageFor(state)] ?? 0, tiers.length - 1);
  state.hintTier = state.hintTier ?? {};
  state.hintTier[stageFor(state)] = tier + 1;
  state.hintsUsed += 1;
  state.lastProgressAt = state.elapsed; // next hint needs a fresh stall
  return tiers[tier];
}
