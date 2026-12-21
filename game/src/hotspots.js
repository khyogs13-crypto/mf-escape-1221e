// The fourteen hotspots of the single room, and what each one does. Items answer
// at once: select a tool, click its hotspot — or click the hotspot and the game
// names the tool it wants. Every solve is progress; every lock surges the tide.
import { TIDE } from './config.js';
import { addItem, hasItem } from './inventory.js';
import { collectClue, locksOpen } from './state.js';

export const HOTSPOTS = [
  { id: 'porthole', label: 'Porthole & tide chart', x: 84, y: 104, w: 132, h: 132 },
  { id: 'chalkboard', label: 'Chalkboard', x: 248, y: 116, w: 176, h: 112 },
  { id: 'clock', label: 'Stopped clock', x: 452, y: 100, w: 96, h: 96 },
  { id: 'painting', label: 'Painting', x: 572, y: 112, w: 176, h: 124 },
  { id: 'safe', label: 'Dial safe', x: 648, y: 126, w: 138, h: 108 },
  { id: 'bookshelf', label: 'Bookshelf', x: 772, y: 106, w: 196, h: 218 },
  { id: 'fusebox', label: 'Fuse box', x: 982, y: 176, w: 50, h: 74 },
  { id: 'door', label: 'Door — 3 locks', x: 1046, y: 100, w: 192, h: 402 },
  { id: 'lamp', label: 'Keeper lamp', x: 108, y: 296, w: 66, h: 92 },
  { id: 'drawer', label: 'Desk drawer', x: 196, y: 402, w: 140, h: 58 },
  { id: 'rug', label: 'Rug', x: 424, y: 502, w: 336, h: 72 },
  { id: 'crate', label: 'Crate', x: 788, y: 414, w: 112, h: 90 },
  { id: 'valve', label: 'Sluice valve', x: 922, y: 392, w: 88, h: 88 },
  { id: 'bucket', label: 'Bucket', x: 912, y: 502, w: 64, h: 58 },
];
export const hotspotAt = (state, x, y) => {
  const rects = HOTSPOTS.map((h) => (h.id === 'painting' && state.paintingMoved ? { ...h, y: 248 } : h));
  const hits = rects.filter((h) => x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h);
  if (state.paintingMoved && hits.some((h) => h.id === 'safe')) return hits.find((h) => h.id === 'safe');
  return hits.find((h) => h.id !== 'safe') ?? null;
};

export function interactHotspot(state, id, api) {
  const say = api.say, progress = api.progress;
  switch (id) {
    case 'rug':
      if (!state.rugMoved) {
        state.rugMoved = true; addItem(state, 'screwdriver'); progress();
        say('Under the rug: a screwdriver, still dry. First tool found!'); api.sfx.pickup(state);
      } else say('The rug is soaked through now. Nothing else under it.');
      break;
    case 'drawer':
      if (state.drawerOpen) { say('Empty but for the note: “Fuse first. The lamp sees what eyes miss.”'); break; }
      if (hasItem(state, 'screwdriver')) {
        state.drawerOpen = true; addItem(state, 'fuse'); addItem(state, 'oil');
        collectClue(state, 'drawer-note'); progress(); api.sfx.unlock(state);
        say('Four screws out. Inside: a glass fuse, an oil can, and a note.');
      } else say('The drawer is screwed shut. You need a screwdriver.');
      break;
    case 'fusebox':
      if (state.powerOn) { say('Power hums. The keypad and lamp are alive.'); break; }
      if (hasItem(state, 'fuse')) {
        state.fuseIn = true; state.powerOn = true; progress(); api.sfx.unlock(state);
        say('Fuse seated — the room buzzes awake. The lamp and keypad have power.');
      } else say('A dead fuse box, one glass fuse missing.');
      break;
    case 'lamp':
      if (!state.powerOn) { say('The keeper lamp is dead. It needs power first.'); break; }
      state.uvOn = !state.uvOn;
      if (state.uvOn) {
        collectClue(state, 'uv-digits'); progress(); api.sfx.click(state);
        say('Violet light! Digits glow on the wall, hidden in plain sight: 4 · 8 · 1 · 6.');
      } else say('Lamp back to warm white. The wall looks blank again.');
      break;
    case 'bookshelf':
      api.openOverlay('books'); api.sfx.click(state);
      say(state.booksSolved ? 'The compartment behind the books stands open.' : 'Five books. The painting’s stripes gave an order…');
      break;
    case 'painting':
      collectClue(state, 'stripes');
      if (!state.paintingMoved) {
        state.paintingMoved = true; collectClue(state, 'dial-rule'); progress(); api.sfx.click(state);
        say('Stripes: crimson, teal, gold, violet, moss. The painting slides — a dial safe behind it!');
      } else say('The painting hangs crooked, stripes showing: crimson, teal, gold, violet, moss.');
      break;
    case 'safe':
      if (!state.paintingMoved) { say('Just wall and painting here.'); break; }
      api.openOverlay('safe'); api.sfx.click(state);
      say(state.safeOpen ? 'The safe stands open, crank taken.' : 'A three-dial safe. Hour, minute’s first digit, high tide.');
      break;
    case 'clock':
      collectClue(state, 'clock'); api.sfx.click(state);
      say('The keeper clock stopped at 7:25 — the hour the sea last took this room.');
      break;
    case 'chalkboard':
      collectClue(state, 'chalk'); api.sfx.click(state);
      say('Chalk rhyme: “Gull, then wave, then moon — the door remembers the sea.”');
      break;
    case 'porthole':
      collectClue(state, 'tide-chart'); collectClue(state, 'keeper-log'); api.sfx.click(state);
      say('Tide chart by the porthole: high tide mark 9. Scratched below: “Every lock I open lets the sea in.”');
      break;
    case 'crate':
      if (state.crateOpen) { say('The crate is empty. The sextant is yours to carry out.'); break; }
      if (hasItem(state, 'screwdriver')) {
        state.crateOpen = true; addItem(state, 'sextant'); progress(); api.sfx.pickup(state);
        say('Pried open: the keeper’s gold sextant! Escape with it for the golden ending.');
      } else say('A nailed crate. Something flat and strong could pry it.');
      break;
    case 'valve':
      collectClue(state, 'valve-tag');
      if (!state.valveOiled) {
        if (hasItem(state, 'oil')) {
          state.valveOiled = true; progress(); api.sfx.click(state);
          say('Oil worked into the rust. The valve will turn — once a crank is fitted.');
        } else say('The sluice valve is rusted solid. Tag: “Oil her, crank her, she drains.”');
        break;
      }
      if (!state.crankFitted) {
        if (hasItem(state, 'crank')) {
          state.crankFitted = true; progress(); api.sfx.unlock(state);
          say('Crank fitted! Click the valve again to drain the room.');
        } else say('Oiled and ready, but the crank handle is missing.');
        break;
      }
      if (state.elapsed >= state.valveReadyAt) {
        state.valveReadyAt = state.elapsed + TIDE.valveCooldown;
        state.water = Math.max(0, state.water - TIDE.valveAmount); progress(); api.sfx.drain(state);
        say(`The sluice gulps — water drops ${TIDE.valveAmount}%. She needs a minute to reset.`);
      } else say(`The valve is resetting (${Math.ceil(state.valveReadyAt - state.elapsed)}s). Bail with the bucket meanwhile.`);
      break;
    case 'bucket':
      if (!state.bucketTaken) {
        state.bucketTaken = true; addItem(state, 'bucket'); progress(); api.sfx.pickup(state);
        say('Bucket taken. Click it in your inventory (or press B) to bail.');
      } else bailWater(state, api);
      break;
    case 'door':
      api.openOverlay('door'); api.sfx.click(state);
      say(locksOpen(state) === 3 ? 'All three locks are open. Pull!' : `Three locks: brass key, keypad, symbol wheels. ${locksOpen(state)}/3 open — each surges the tide.`);
      break;
  }
}
export function bailWater(state, api) {
  if (!hasItem(state, 'bucket')) { api.say('You have no bucket yet — there is one by the drain.'); return; }
  if (state.elapsed < state.bailReadyAt) { api.say('Arms burning — a breath, then bail again.'); return; }
  state.bailReadyAt = state.elapsed + TIDE.bailCooldown;
  state.water = Math.max(0, state.water - TIDE.bailAmount);
  api.sfx.splash(state); api.say(`Bailed! Water down ${TIDE.bailAmount}%. The sea keeps its own pace, though.`);
}
export function openDoorLock(state, which, api) {
  if (state.locks[which]) return;
  state.locks[which] = true;
  state.water = Math.min(100, state.water + TIDE.lockSurge);
  state.peakWater = Math.max(state.peakWater, state.water);
  state.shake = 1; api.progress(); api.sfx.unlock(state); api.sfx.splash(state);
  api.say(`Lock open (${locksOpen(state)}/3) — and the sea surges in +${TIDE.lockSurge}%! That is the Tidelatch bargain.`);
}
