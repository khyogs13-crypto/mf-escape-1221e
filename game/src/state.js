// Game state and the objective chain. The objective always names the next link in
// the clue chain, so the room teaches its own order: rug, drawer, fuse, lamp, books,
// painting, safe, valve, then the three door locks — each lock surging the tide.
export function newGame() {
  return {
    phase: 'title', // title | playing | ending
    elapsed: 0, water: 8, peakWater: 8, lastProgressAt: 0, hintsUsed: 0,
    inventory: [], selectedItem: null, clues: [],
    rugMoved: false, drawerOpen: false, fuseIn: false, powerOn: false, uvOn: false,
    paintingMoved: false, bookProgress: 0, booksSolved: false,
    safeDials: [0, 0, 0], safeOpen: false,
    valveOiled: false, crankFitted: false, valveReadyAt: 0, bailReadyAt: 0,
    crateOpen: false, bucketTaken: false,
    locks: { key: false, keypad: false, symbol: false },
    keypadEntry: '', symbolWheels: ['anchor', 'shell', 'star'],
    overlay: null, // null | 'door' | 'safe' | 'books' | 'journal'
    message: 'Locked in the keeper’s tide-cellar. The sea is coming in.',
    messageAt: 0, shake: 0, flash: 0, ending: null, muted: false,
    hoverHotspot: null, particles: [],
  };
}
export function locksOpen(state) {
  return [state.locks.key, state.locks.keypad, state.locks.symbol].filter(Boolean).length;
}
export function objectiveFor(state) {
  if (state.phase === 'ending') return 'The tide decides.';
  if (!state.rugMoved) return 'Search the room. Start low — what is under the rug?';
  if (!state.drawerOpen) return 'The desk drawer is screwed shut. Use what you found.';
  if (!state.powerOn) return 'Restore power: the fuse box by the door is dead.';
  if (!state.uvOn) return 'The lamp has a second light. Switch it and look at the wall.';
  if (!state.booksSolved) return 'Five books, one painted order. Press them in stripe order.';
  if (!state.paintingMoved) return 'Slide the painting aside. Something is behind it.';
  if (!state.safeOpen) return 'Crack the dial safe: hour, minute’s first digit, high tide.';
  if (!state.valveOiled) return 'Oil the rusted sluice valve before the water climbs.';
  if (!state.crankFitted) return 'Fit the crank to the valve — draining buys you time.';
  const open = locksOpen(state);
  if (open < 3) return `Open the door’s 3 locks (${open}/3 open). Each one lets the sea surge in.`;
  return 'All 3 locks open — pull the door before the tide takes the room!';
}
export function stageFor(state) {
  if (!state.rugMoved) return 'rug';
  if (!state.drawerOpen) return 'drawer';
  if (!state.powerOn) return 'fuse';
  if (!state.uvOn) return 'lamp';
  if (!state.booksSolved) return 'books';
  if (!state.safeOpen) return 'safe';
  if (!state.crankFitted) return 'valve';
  if (locksOpen(state) < 3) return 'locks';
  return 'door';
}
export function collectClue(state, id) {
  if (!state.clues.includes(id)) state.clues.push(id);
}
