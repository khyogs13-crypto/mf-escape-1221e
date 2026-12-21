// Screenshot presets (?shot=cover|door|safe|end): real game states, reached by
// setting the same flags play sets, frozen so the tide cannot move mid-shot.
import { collectClue } from './state.js';

export function applyShotPreset(state, shot) {
  if (!shot) return false;
  state.phase = 'playing';
  state.rugMoved = true; state.drawerOpen = true; state.fuseIn = true; state.powerOn = true;
  state.uvOn = true; state.paintingMoved = true; state.bucketTaken = true;
  state.inventory = ['screwdriver', 'fuse', 'oil', 'bucket'];
  state.selectedItem = 'screwdriver';
  ['tide-chart', 'clock', 'chalk', 'stripes', 'drawer-note', 'uv-digits'].forEach((c) => collectClue(state, c));
  state.elapsed = 214; state.lastProgressAt = 214;
  if (shot === 'cover') {
    // best moment: UV clue glowing, one lock open, tide at the knees, tools in hand
    state.booksSolved = true; state.bookProgress = 5;
    state.safeOpen = true; state.safeDials = [7, 2, 9];
    state.inventory = ['screwdriver', 'fuse', 'oil', 'brass-key', 'crank'];
    state.selectedItem = 'brass-key';
    state.locks.key = true; state.water = 26; state.peakWater = 26;
    state.message = 'Lock 1 open — and the sea surged in. Keypad and symbol wheels remain.';
  }
  if (shot === 'door') {
    state.booksSolved = true; state.bookProgress = 5; state.safeOpen = true;
    state.safeDials = [7, 2, 9]; state.valveOiled = true; state.crankFitted = true;
    state.inventory = ['screwdriver', 'fuse', 'oil', 'brass-key', 'crank', 'bucket'];
    state.selectedItem = 'brass-key';
    state.locks.key = true; state.keypadEntry = '48'; state.water = 34; state.peakWater = 34;
    state.overlay = 'door';
    state.message = 'Two locks to go. Every one lets the sea surge in +12%.';
  }
  if (shot === 'safe') {
    state.safeDials = [7, 2, 8]; state.water = 26; state.peakWater = 26;
    state.overlay = 'safe';
    state.message = 'Hour 7, minute’s first digit 2, high tide 9 — one turn from the crank.';
  }
  if (shot === 'end') {
    state.booksSolved = true; state.safeOpen = true; state.crateOpen = true;
    state.valveOiled = true; state.crankFitted = true;
    state.locks = { key: true, keypad: true, symbol: true };
    state.inventory = ['screwdriver', 'fuse', 'oil', 'brass-key', 'crank', 'bucket', 'sextant'];
    state.water = 57; state.peakWater = 63; state.elapsed = 486;
    state.clues = ['tide-chart', 'clock', 'chalk', 'stripes', 'drawer-note', 'uv-digits', 'dial-rule', 'valve-tag', 'keeper-log'];
    state.phase = 'ending';
    state.ending = {
      kind: 'golden', title: '☀ GOLDEN ESCAPE',
      lines: ['You climb into dawn light, gold sextant under one arm,',
        'while the tide takes the cellar behind you.',
        'Three locks opened. The sea was paid in full.'],
    };
  }
  return true;
}
