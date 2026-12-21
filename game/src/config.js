// TIDELATCH tuning: one flooding tide-cellar, three door locks, and a sea that
// rises every time a lock opens. Counts here are the counts the HUD strip shows.
export const VIEW_W = 1280;
export const VIEW_H = 720;
export const ROOM = { x: 16, y: 62, w: 1248, h: 536 };
export const COUNTED_CONTENT = {
  rooms: 1, doorLocks: 3, hotspots: 14, tools: 7, clues: 9, endings: 3,
};
export const COUNTED_STRIP =
  '1 ROOM  ·  3 DOOR LOCKS  ·  14 HOTSPOTS  ·  7 TOOLS  ·  9 CLUES  ·  3 ENDINGS';
export const TIDE = {
  risePerSecond: 0.17,      // percent of the room per second, before any lock
  lockSurge: 12,            // each opened door lock lets the sea jump this much
  bailAmount: 6, bailCooldown: 8,
  valveAmount: 20, valveCooldown: 60,
  hintStallSeconds: 40,     // a hint is offered only once the room has stalled
};
export const PALETTE = {
  ink: '#0a1216', panel: 'rgba(8,20,26,0.88)', panelEdge: '#2e5a63',
  brass: '#e8b34b', brassDim: '#9a742f', foam: '#d9f2ee', text: '#eef6f2',
  muted: '#9fc3bd', danger: '#ff7a5c', good: '#7fe0a8', uv: '#b78cff',
  stone: '#33505a', stoneDark: '#223a42', wood: '#6b4a2f', woodDark: '#4a3220',
  sea: '#14606e', seaDeep: '#0b3d4a',
};
export function formatClock(totalSeconds) {
  const s = Math.max(0, Math.ceil(totalSeconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
export function tideSecondsLeft(waterPercent) {
  return Math.max(0, (100 - waterPercent) / TIDE.risePerSecond);
}
