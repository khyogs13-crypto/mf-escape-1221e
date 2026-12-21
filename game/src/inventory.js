// The seven tools of the tide-cellar. Each is found once, shown in the labelled
// inventory bar, and used by selecting it then clicking a hotspot (or the reverse).
export const ITEMS = [
  { id: 'screwdriver', name: 'Screwdriver', glyph: '🪛', found: 'under the rug', use: 'unscrews the desk drawer, pries the crate' },
  { id: 'fuse', name: 'Glass fuse', glyph: '🔌', found: 'in the desk drawer', use: 'restores power at the fuse box' },
  { id: 'oil', name: 'Oil can', glyph: '🛢', found: 'in the desk drawer', use: 'frees the rusted sluice valve' },
  { id: 'brass-key', name: 'Brass key', glyph: '🗝', found: 'behind the ordered books', use: 'opens door lock 1' },
  { id: 'crank', name: 'Crank handle', glyph: '⚙', found: 'in the dial safe', use: 'turns the sluice valve to drain the room' },
  { id: 'bucket', name: 'Bucket', glyph: '🪣', found: 'by the drain', use: 'bails water, a little at a time' },
  { id: 'sextant', name: 'Gold sextant', glyph: '🧭', found: 'in the pried crate', use: 'optional treasure: escape with it for the golden ending' },
];
export const itemById = (id) => ITEMS.find((i) => i.id === id);
export function addItem(state, id) {
  if (!state.inventory.includes(id)) state.inventory.push(id);
  state.selectedItem = id;
}
export function hasItem(state, id) { return state.inventory.includes(id); }
export function selectInventorySlot(state, index) {
  const id = state.inventory[index];
  if (id) state.selectedItem = state.selectedItem === id ? null : id;
  return state.selectedItem;
}
