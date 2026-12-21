// The single room, drawn in one frame so every screenshot shows the whole escape:
// porthole, chalkboard, clock, painting over the safe, bookshelf, desk, rug, crate,
// sluice valve, fuse box, and the three-lock door — with the tide rising over it all.
import { ROOM, PALETTE as P } from './config.js';
import { HOTSPOTS } from './hotspots.js';
import { BOOKS } from './puzzles.js';

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
}
function panel(ctx, x, y, w, h, fill, edge) {
  rr(ctx, x, y, w, h, 8); ctx.fillStyle = fill; ctx.fill();
  if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = 2; ctx.stroke(); }
}
function text(ctx, str, x, y, size, color, align = 'left', weight = '600') {
  ctx.font = `${weight} ${size}px system-ui, sans-serif`;
  ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}
export { panel, text };

function drawWalls(ctx, time) {
  const g = ctx.createLinearGradient(0, ROOM.y, 0, ROOM.y + ROOM.h);
  g.addColorStop(0, '#3d5c66'); g.addColorStop(0.72, P.stone); g.addColorStop(1, P.stoneDark);
  ctx.fillStyle = g; ctx.fillRect(ROOM.x, ROOM.y, ROOM.w, ROOM.h);
  ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = 2;
  for (let row = 0; row < 9; row++) {
    const y = ROOM.y + 34 + row * 48;
    ctx.beginPath(); ctx.moveTo(ROOM.x, y); ctx.lineTo(ROOM.x + ROOM.w, y); ctx.stroke();
    for (let x = ROOM.x + (row % 2) * 60; x < ROOM.x + ROOM.w; x += 120) {
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 48); ctx.stroke();
    }
  }
  // floor boards
  ctx.fillStyle = '#2c2620'; ctx.fillRect(ROOM.x, 500, ROOM.w, 98);
  ctx.strokeStyle = 'rgba(255,255,255,0.06)';
  for (let x = ROOM.x; x < ROOM.x + ROOM.w; x += 72) {
    ctx.beginPath(); ctx.moveTo(x, 500); ctx.lineTo(x - 18, 598); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(232,179,75,0.07)';
  ctx.beginPath(); ctx.ellipse(640, 300, 560, 260, 0, 0, Math.PI * 2); ctx.fill();
  void time;
}
function drawPorthole(ctx, time) {
  const cx = 150, cy = 170;
  ctx.fillStyle = P.brassDim; ctx.beginPath(); ctx.arc(cx, cy, 66, 0, Math.PI * 2); ctx.fill();
  const sea = ctx.createLinearGradient(0, cy - 56, 0, cy + 56);
  sea.addColorStop(0, '#7fb6c4'); sea.addColorStop(0.45, P.sea); sea.addColorStop(1, P.seaDeep);
  ctx.fillStyle = sea; ctx.beginPath(); ctx.arc(cx, cy, 56, 0, Math.PI * 2); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, 56, 0, Math.PI * 2); ctx.clip();
  ctx.strokeStyle = 'rgba(217,242,238,0.85)'; ctx.lineWidth = 3;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    for (let x = cx - 56; x <= cx + 56; x += 8) {
      const y = cy + 6 + i * 18 + Math.sin(x / 16 + time * 2 + i) * 4;
      x === cx - 56 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.fillStyle = '#e8f4f0'; ctx.beginPath(); ctx.arc(cx + 28, cy - 32, 11, 0, Math.PI * 2); ctx.fill(); // moon
  ctx.restore();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ctx.fillStyle = P.ink; ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * 61, cy + Math.sin(a) * 61, 4, 0, Math.PI * 2); ctx.fill();
  }
  panel(ctx, 96, 244, 108, 34, 'rgba(238,230,205,0.95)', P.brassDim);
  text(ctx, 'TIDE  ·  HIGH 9', 150, 261, 14, '#3a2c14', 'center', '800');
}
function drawChalkboard(ctx) {
  panel(ctx, 248, 116, 176, 112, '#1d332e', P.wood);
  text(ctx, 'gull, then wave,', 336, 146, 17, '#d9f2ee', 'center');
  text(ctx, 'then moon —', 336, 172, 17, '#d9f2ee', 'center');
  text(ctx, '🕊  🌊  ☾', 336, 202, 20, P.brass, 'center');
}
function drawClock(ctx) {
  ctx.fillStyle = '#e9e2cf'; ctx.beginPath(); ctx.arc(500, 148, 46, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = P.woodDark; ctx.lineWidth = 6; ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.fillStyle = '#3a2c14'; ctx.beginPath();
    ctx.arc(500 + Math.sin(a) * 36, 148 - Math.cos(a) * 36, i % 3 ? 2 : 3.5, 0, Math.PI * 2); ctx.fill();
  }
  const hand = (angle, len, w) => {
    ctx.strokeStyle = '#222'; ctx.lineWidth = w; ctx.beginPath();
    ctx.moveTo(500, 148); ctx.lineTo(500 + Math.sin(angle) * len, 148 - Math.cos(angle) * len); ctx.stroke();
  };
  hand(((7 + 25 / 60) / 12) * Math.PI * 2, 24, 6); // hour: 7
  hand((25 / 60) * Math.PI * 2, 36, 4);            // minute: 25
  text(ctx, '7:25', 500, 210, 15, P.muted, 'center', '800');
}
function drawPaintingAndSafe(ctx, state) {
  if (state.paintingMoved) {
    panel(ctx, 596, 118, 152, 112, '#39424a', '#141a1e');
    ctx.fillStyle = '#2b333a'; ctx.beginPath(); ctx.arc(672, 166, 36, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = P.brass; ctx.lineWidth = 4; ctx.stroke();
    for (let i = 0; i < 3; i++) text(ctx, String(state.safeDials[i]), 644 + i * 28, 166, 24, P.foam, 'center', '800');
    text(ctx, state.safeOpen ? 'SAFE · OPEN ✓' : 'DIAL SAFE', 672, 216, 13, state.safeOpen ? P.good : P.brass, 'center', '800');
  }
  const px = 572, py = state.paintingMoved ? 248 : 112; // slid down its rails, safe revealed
  panel(ctx, px, py, 176, 124, '#7fb6c4', P.brassDim);
  ctx.save(); rr(ctx, px + 8, py + 8, 160, 92, 4); ctx.clip();
  const sky = ctx.createLinearGradient(0, py + 8, 0, py + 100);
  sky.addColorStop(0, '#f2c063'); sky.addColorStop(0.55, '#c96f4a'); sky.addColorStop(1, P.sea);
  ctx.fillStyle = sky; ctx.fillRect(px + 8, py + 8, 160, 92);
  ctx.fillStyle = '#fff3c4'; ctx.beginPath(); ctx.arc(px + 122, py + 40, 17, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#26343c'; // lighthouse silhouette
  ctx.fillRect(px + 34, py + 26, 16, 62); ctx.fillRect(px + 29, py + 16, 26, 12);
  ctx.fillStyle = 'rgba(255,243,196,0.5)';
  ctx.beginPath(); ctx.moveTo(px + 50, py + 22); ctx.lineTo(px + 150, py); ctx.lineTo(px + 150, py + 38); ctx.closePath(); ctx.fill();
  ctx.restore();
  const stripes = ['#b03a3a', '#2a8a8f', '#e8b34b', '#7a5aa8', '#5d8a4a'];
  stripes.forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(px + 14 + i * 31, py + 106, 25, 10); });
}
function drawBookshelf(ctx, state) {
  panel(ctx, 772, 106, 196, 218, P.woodDark, '#2e1f12');
  ctx.fillStyle = P.wood; ctx.fillRect(782, 196, 176, 8); ctx.fillRect(782, 282, 176, 8);
  BOOKS.forEach((b, i) => {
    const x = 792 + i * 34, lifted = state.bookProgress > 0 && !state.booksSolved && i === state.bookProgress - 1;
    panel(ctx, x, 128 - (lifted ? 8 : 0), 28, 68, b.color, 'rgba(0,0,0,0.4)');
    text(ctx, b.label[0], x + 14, 150 - (lifted ? 8 : 0), 16, '#fff', 'center', '800');
  });
  const spines = ['#5a6e7a', '#7a5a3a', '#4a6e5a', '#6e4a5a', '#3a5a7a', '#8a7a3a'];
  spines.forEach((c, i) => panel(ctx, 790 + i * 29, 212, 23, 70, c, 'rgba(0,0,0,0.35)'));
  if (state.booksSolved) {
    panel(ctx, 822, 292, 96, 24, '#141a1e', P.brass);
    text(ctx, '🗝 compartment', 870, 304, 13, P.brass, 'center', '700');
  } else text(ctx, '5 books · stripe order?', 870, 304, 13, P.muted, 'center');
}
function drawDeskLampDrawer(ctx, state, time) {
  panel(ctx, 84, 388, 272, 14, P.wood, P.woodDark);
  panel(ctx, 96, 402, 20, 98, P.woodDark); panel(ctx, 324, 402, 20, 98, P.woodDark);
  panel(ctx, 196, 402, 140, 58, state.drawerOpen ? '#3a2a1a' : P.wood, P.woodDark);
  ctx.fillStyle = P.brass; ctx.beginPath(); ctx.arc(266, 431, 6, 0, Math.PI * 2); ctx.fill();
  if (!state.drawerOpen) text(ctx, '✚ screwed shut', 266, 450, 12, '#e8d9b0', 'center');
  else text(ctx, 'drawer · open', 266, 450, 12, P.good, 'center');
  // lamp
  ctx.strokeStyle = '#222'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(141, 388); ctx.lineTo(141, 330); ctx.stroke();
  const lit = state.powerOn;
  ctx.fillStyle = lit ? (state.uvOn ? P.uv : '#ffd97a') : '#5a646a';
  ctx.beginPath(); ctx.moveTo(116, 330); ctx.lineTo(166, 330); ctx.lineTo(154, 300); ctx.lineTo(128, 300); ctx.closePath(); ctx.fill();
  if (lit) {
    const glow = ctx.createRadialGradient(141, 330, 8, 141, 330, 210);
    glow.addColorStop(0, state.uvOn ? 'rgba(183,140,255,0.34)' : 'rgba(255,217,122,0.30)');
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(141, 330, 210, 0, Math.PI * 2); ctx.fill();
  }
  text(ctx, state.uvOn ? 'UV LAMP' : 'LAMP', 141, 282, 12, state.uvOn ? P.uv : P.muted, 'center', '800');
  if (state.uvOn) { // the clue hidden in plain sight
    ctx.save();
    ctx.shadowColor = P.uv; ctx.shadowBlur = 18 + Math.sin(time * 3) * 5;
    text(ctx, '4 · 8 · 1 · 6', 330, 300, 44, '#d9c2ff', 'center', '800');
    ctx.restore();
    text(ctx, 'hidden in plain sight', 330, 334, 13, P.uv, 'center');
  }
}
function drawFloorProps(ctx, state) {
  // rug (folded back once searched)
  if (!state.rugMoved) {
    panel(ctx, 424, 502, 336, 72, '#7a3a3a', '#4a2222');
    panel(ctx, 442, 514, 300, 48, '#8a4a3a', P.brassDim);
    text(ctx, 'rug · corner curled', 592, 538, 14, '#f0d9b0', 'center');
  } else {
    panel(ctx, 424, 502, 150, 72, '#7a3a3a', '#4a2222');
    text(ctx, 'rug searched ✓', 592, 538, 14, P.muted, 'center');
  }
  // crate
  panel(ctx, 788, 414, 112, 90, state.crateOpen ? '#5a4630' : P.wood, P.woodDark);
  ctx.strokeStyle = P.woodDark; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(788, 414); ctx.lineTo(900, 504); ctx.moveTo(900, 414); ctx.lineTo(788, 504); ctx.stroke();
  text(ctx, state.crateOpen ? '🧭 sextant taken' : 'crate · nailed', 844, 524, 13, state.crateOpen ? P.good : '#e8d9b0', 'center');
  // sluice valve on its pipe
  ctx.fillStyle = '#3f5a52'; ctx.fillRect(954, 470, 26, 90);
  ctx.strokeStyle = state.valveOiled ? '#c96f4a' : '#8a5a44'; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.arc(966, 436, 38, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.4;
    ctx.beginPath(); ctx.moveTo(966, 436);
    ctx.lineTo(966 + Math.cos(a) * 38, 436 + Math.sin(a) * 38); ctx.stroke();
  }
  ctx.fillStyle = P.brass; ctx.beginPath(); ctx.arc(966, 436, 9, 0, Math.PI * 2); ctx.fill();
  text(ctx, state.crankFitted ? 'VALVE · crank fitted' : state.valveOiled ? 'VALVE · oiled' : 'VALVE · rusted',
    966, 384, 12, state.crankFitted ? P.good : '#e8d9b0', 'center', '800');
  // bucket
  if (!state.bucketTaken) {
    ctx.fillStyle = '#7a8a92';
    ctx.beginPath(); ctx.moveTo(916, 508); ctx.lineTo(972, 508); ctx.lineTo(964, 556); ctx.lineTo(924, 556); ctx.closePath(); ctx.fill();
    text(ctx, 'bucket', 944, 572, 12, P.muted, 'center');
  }
}
function drawFuseBoxAndDoor(ctx, state) {
  panel(ctx, 982, 176, 50, 74, '#39424a', '#141a1e');
  text(ctx, '⚡', 1007, 200, 22, state.powerOn ? P.brass : '#5a646a', 'center');
  text(ctx, state.powerOn ? 'ON' : 'DEAD', 1007, 230, 12, state.powerOn ? P.good : P.danger, 'center', '800');
  // the three-lock door
  const open = state.locks.key && state.locks.keypad && state.locks.symbol;
  panel(ctx, 1046, 100, 192, 402, open ? '#f7e3ae' : '#4a3a28', P.brassDim);
  if (!open) {
    for (let i = 0; i < 4; i++) { ctx.fillStyle = 'rgba(0,0,0,0.16)'; ctx.fillRect(1062 + i * 44, 112, 34, 378); }
    ctx.strokeStyle = '#2e2114'; ctx.lineWidth = 4; ctx.strokeRect(1066, 124, 152, 150); ctx.strokeRect(1066, 300, 152, 170);
  } else {
    const g = ctx.createLinearGradient(1046, 100, 1238, 502);
    g.addColorStop(0, '#fff7d9'); g.addColorStop(1, '#f2c063');
    ctx.fillStyle = g; ctx.fillRect(1054, 108, 176, 386);
    text(ctx, '☀ ESCAPE', 1142, 280, 30, '#6b4a14', 'center', '800');
  }
  const lockRow = (y, label, isOpen, glyph) => {
    panel(ctx, 1078, y, 128, 40, isOpen ? 'rgba(20,60,40,0.92)' : 'rgba(10,16,20,0.92)', isOpen ? P.good : P.brass);
    text(ctx, `${glyph} ${label}`, 1142, y + 13, 14, isOpen ? P.good : P.foam, 'center', '800');
    text(ctx, isOpen ? 'OPEN ✓' : 'LOCKED', 1142, y + 30, 11, isOpen ? P.good : P.danger, 'center', '800');
  };
  lockRow(140, '1 · BRASS KEY', state.locks.key, '🗝');
  lockRow(196, '2 · KEYPAD', state.locks.keypad, '⌨');
  lockRow(252, '3 · SYMBOLS', state.locks.symbol, '☾');
  ctx.fillStyle = P.brass; ctx.beginPath(); ctx.arc(1206, 330, 11, 0, Math.PI * 2); ctx.fill();
  text(ctx, 'THE DOOR', 1142, 86, 15, P.brass, 'center', '800');
}
function drawWater(ctx, state, time) {
  const floorY = 598, topY = 92;
  const surface = floorY - (state.water / 100) * (floorY - topY);
  if (state.water <= 0.5) return;
  const g = ctx.createLinearGradient(0, surface, 0, floorY);
  g.addColorStop(0, 'rgba(38,140,158,0.55)'); g.addColorStop(1, 'rgba(8,52,66,0.82)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.moveTo(ROOM.x, floorY);
  for (let x = ROOM.x; x <= ROOM.x + ROOM.w; x += 16) {
    ctx.lineTo(x, surface + Math.sin(x / 42 + time * 2.4) * 4);
  }
  ctx.lineTo(ROOM.x + ROOM.w, floorY); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(217,242,238,0.9)'; ctx.lineWidth = 3;
  ctx.beginPath();
  for (let x = ROOM.x; x <= ROOM.x + ROOM.w; x += 16) {
    const y = surface + Math.sin(x / 42 + time * 2.4) * 4;
    x === ROOM.x ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  }
  ctx.stroke();
  for (let i = 0; i < 26; i++) { // foam flecks, deterministic
    const x = ROOM.x + ((i * 173 + Math.sin(time + i) * 9) % ROOM.w);
    const y = surface + 8 + ((i * 37) % 60);
    if (y < floorY - 4) { ctx.fillStyle = 'rgba(217,242,238,0.5)'; ctx.beginPath(); ctx.arc(x, y, 2.4, 0, Math.PI * 2); ctx.fill(); }
  }
}
export function drawRoom(ctx, state, time) {
  ctx.save();
  if (state.shake > 0) ctx.translate(Math.sin(time * 60) * 5 * state.shake, Math.cos(time * 53) * 3 * state.shake);
  drawWalls(ctx, time);
  drawPorthole(ctx, time);
  drawChalkboard(ctx);
  drawClock(ctx);
  drawPaintingAndSafe(ctx, state);
  drawBookshelf(ctx, state);
  drawDeskLampDrawer(ctx, state, time);
  drawFloorProps(ctx, state);
  drawFuseBoxAndDoor(ctx, state);
  drawWater(ctx, state, time);
  ctx.restore();
  ctx.strokeStyle = P.panelEdge; ctx.lineWidth = 3; ctx.strokeRect(ROOM.x, ROOM.y, ROOM.w, ROOM.h);
  // hover tag names the hotspot under the cursor
  const hover = HOTSPOTS.find((h) => h.id === state.hoverHotspot);
  if (hover && state.phase === 'playing' && !state.overlay) {
    ctx.strokeStyle = P.brass; ctx.lineWidth = 3;
    rr(ctx, hover.x, hover.y, hover.w, hover.h, 8); ctx.stroke();
    const w = ctx.measureText(hover.label).width + 90;
    panel(ctx, Math.min(hover.x, 1280 - w - 8), Math.max(66, hover.y - 34), w, 28, P.panel, P.brass);
    text(ctx, `🔍 ${hover.label}`, Math.min(hover.x, 1280 - w - 8) + 10, Math.max(66, hover.y - 34) + 14, 15, P.foam);
  }
}
