// TIDELATCH entry point: fixed-timestep loop (the tide rises in simulation time,
// never frame time), canvas scaling to the window, and the api every module uses
// to speak, make progress, open close-ups, and end the game one of three ways.
import { VIEW_W, VIEW_H, TIDE } from './config.js';
import { newGame, locksOpen } from './state.js';
import { hasItem } from './inventory.js';
import { hintAvailable, nextHint } from './hints.js';
import { sfx } from './audio.js';
import { drawRoom } from './render-room.js';
import { drawHud, drawRoomPanels, drawTitle, drawEnding } from './render-hud.js';
import { drawOverlay } from './render-overlays.js';
import { handleClick, handleKey, updateHover } from './input.js';
import { applyShotPreset } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
let state = newGame();
const shotMode = applyShotPreset(state, new URLSearchParams(location.search).get('shot'));

const api = {
  sfx,
  say(message) { state.message = message; state.messageAt = state.elapsed; status.textContent = message; },
  progress() {
    state.lastProgressAt = state.elapsed;
    for (let i = 0; i < 18; i++) state.particles.push({
      x: 120 + Math.random() * 1040, y: 560 - state.water * 4, vx: (Math.random() - 0.5) * 60,
      vy: -40 - Math.random() * 90, life: 0.9,
    });
  },
  openOverlay(name) { state.overlay = name; },
  closeOverlay() { state.overlay = null; },
  startGame() {
    state.phase = 'playing'; state.lastProgressAt = 0;
    api.say('Locked in. Search the room — start low, the tide is already coming.');
    sfx.splash(state);
  },
  restart() { const muted = state.muted; state = newGame(); state.muted = muted; api.startGame(); },
  askHint() {
    if (!hintAvailable(state)) {
      const wait = Math.ceil(TIDE.hintStallSeconds - (state.elapsed - state.lastProgressAt));
      api.say(`No hint yet — the room helps only once you have truly stalled (${wait}s). Keep searching.`);
      sfx.click(state); return;
    }
    api.say(`💡 ${nextHint(state)}`); sfx.click(state);
  },
  escapeNow() {
    if (locksOpen(state) < 3) return;
    const golden = hasItem(state, 'sextant');
    state.phase = 'ending'; state.overlay = null;
    state.ending = golden
      ? { kind: 'golden', title: '☀ GOLDEN ESCAPE', lines: ['You climb into dawn light, gold sextant under one arm,', 'while the tide takes the cellar behind you.', 'Three locks opened. The sea was paid in full.'] }
      : { kind: 'escaped', title: '☀ ESCAPED', lines: ['You slip out as the water takes the room,', 'alive, empty-handed, and wiser about bargains.', 'The gold sextant is still in its crate…'] };
    sfx.win(state);
  },
};
function floodEnding() {
  state.phase = 'ending'; state.overlay = null;
  state.ending = { kind: 'flood', title: '🌊 THE TIDE TAKES THE ROOM', lines: ['The last lock surged once too often,', 'or the bailing arm rested too long.', 'The keeper’s cellar keeps its keeper now.'] };
  sfx.lose(state);
}
function step(dt) {
  if (state.phase !== 'playing' || shotMode) return;
  state.elapsed += dt;
  state.water = Math.min(100, state.water + TIDE.risePerSecond * dt);
  state.peakWater = Math.max(state.peakWater, state.water);
  state.shake = Math.max(0, state.shake - dt * 2.2);
  for (const p of state.particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt; p.life -= dt; }
  state.particles = state.particles.filter((p) => p.life > 0);
  if (state.water >= 100) floodEnding();
}
function draw(time) {
  const scale = Math.min(canvas.width / VIEW_W, canvas.height / VIEW_H);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#0a1216'; ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale, 0, 0, scale, (canvas.width - VIEW_W * scale) / 2, (canvas.height - VIEW_H * scale) / 2);
  drawHud(ctx, state, time);
  drawRoom(ctx, state, time);
  drawRoomPanels(ctx, state);
  for (const p of state.particles) {
    ctx.fillStyle = 'rgba(217,242,238,0.8)';
    ctx.beginPath(); ctx.arc(p.x, p.y, 3, 0, Math.PI * 2); ctx.fill();
  }
  drawOverlay(ctx, state);
  if (state.phase === 'title') drawTitle(ctx, state, time);
  if (state.phase === 'ending') drawEnding(ctx, state);
}
function resize() {
  canvas.width = Math.round(innerWidth * devicePixelRatio);
  canvas.height = Math.round(innerHeight * devicePixelRatio);
}
addEventListener('resize', resize); resize();
function toGame(event) {
  const rect = canvas.getBoundingClientRect();
  const scale = Math.min(rect.width / VIEW_W, rect.height / VIEW_H);
  return {
    x: (event.clientX - rect.left - (rect.width - VIEW_W * scale) / 2) / scale,
    y: (event.clientY - rect.top - (rect.height - VIEW_H * scale) / 2) / scale,
  };
}
canvas.addEventListener('pointerdown', (event) => { const p = toGame(event); handleClick(state, p.x, p.y, api); });
canvas.addEventListener('pointermove', (event) => { const p = toGame(event); updateHover(state, p.x, p.y); });
addEventListener('keydown', (event) => handleKey(state, event.key, api));

const STEP = 1 / 60;
let last = performance.now(), accumulator = 0;
function frame(now) {
  accumulator += Math.min(0.25, (now - last) / 1000); last = now;
  while (accumulator >= STEP) { step(STEP); accumulator -= STEP; }
  draw(now / 1000);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
window.__tidelatch = { get state() { return state; }, api };
