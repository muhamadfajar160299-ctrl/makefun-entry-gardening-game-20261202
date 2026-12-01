// Bloom Rush: boot, game loop, day cycle and state. The loop runs the
// garden; the day ends when the sun meter runs out or the player ends it,
// and the night grows what the day watered.

import { SEASONS, seasonFor, TOTAL_DAYS } from './crops.js';
import { newGarden, advanceNight } from './garden.js';
import { newShopState } from './shop.js';
import { newParticles, updateParticles, spawnAmbient } from './particles.js';
import { makeRng } from './random.js';
import { draw } from './render.js';
import { clickAt, keyDown, toDesign } from './input.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

function newState(seed) {
  const shop = newShopState();
  const state = {
    screen: 'title',
    paused: false,
    day: 1,
    season: SEASONS.spring,
    prevSeason: 'spring',
    time: 100,
    coins: 25,
    earned: 0,
    harvests: 0,
    combo: 0,
    bestCombo: 0,
    water: 6,
    waterMax: 6,
    selected: 'radish',
    seeds: shop.seeds,
    harvestInv: shop.harvestInv,
    beds: newGarden(),
    upgrades: { bigCan: false, fertilizer: false, sprinkler: false },
    fertilizerUsedToday: false,
    gardener: { x: 640, y: 300, tx: 640, ty: 300, moving: false, watering: 0 },
    particles: newParticles(),
    rng: makeRng(seed),
    toast: null,
    todayHarvests: 0,
    todayEarned: 0,
    night: { grown: 0, weeds: 0, pests: 0, harvests: 0, earned: 0 },
    wantEndDay: false,
    lastHarvest: null,
    best: 0,
  };
  state.reset = () => {
    const keepBest = state.best;
    const fresh = newState(seed);
    for (const key of Object.keys(fresh)) {
      if (key === 'reset') continue;
      state[key] = fresh[key];
    }
    state.best = keepBest;
  };
  return state;
}

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || '1') || 1;
const state = newState(seed);
const shot = params.get('shot');
if (shot) {
  state.screen = 'playing';
  applyShot(state, shot);
}

// The canvas keeps its 1280x480 design size and scales to the window.
function fit() {
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 480);
  canvas.style.width = `${Math.floor(1280 * scale)}px`;
  canvas.style.height = `${Math.floor(480 * scale)}px`;
}
window.addEventListener('resize', fit);
fit();

canvas.addEventListener('click', (ev) => {
  const p = toDesign(canvas, ev.clientX, ev.clientY);
  clickAt(state, p.x, p.y);
});
window.addEventListener('keydown', (ev) => {
  if (ev.code === 'Space') ev.preventDefault();
  keyDown(state, ev.code);
});

function endDay() {
  const summary = advanceNight(state, state.rng);
  state.night = {
    grown: summary.grown,
    weeds: summary.weeds,
    pests: summary.pests,
    harvests: state.todayHarvests,
    earned: state.todayEarned,
  };
  state.prevSeason = state.season.id;
  state.day += 1;
  state.combo = 0;
  state.todayHarvests = 0;
  state.todayEarned = 0;
  state.time = 100;
  state.wantEndDay = false;
  if (state.day > TOTAL_DAYS) {
    state.best = Math.max(state.best, state.earned);
    state.screen = 'festival';
    return;
  }
  state.season = seasonFor(state.day);
  state.screen = 'dayEnd';
}

let last = performance.now();
let ambientTimer = 0;

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const t = now / 1000;

  if (state.screen === 'playing' && !state.paused) {
    // Gardener glides to the bed just worked.
    const g = state.gardener;
    const dx = g.tx - g.x;
    const dy = g.ty - g.y;
    const d = Math.hypot(dx, dy);
    if (d > 4) {
      const step = Math.min(d, 620 * dt);
      g.x += (dx / d) * step;
      g.y += (dy / d) * step;
      g.moving = true;
    } else {
      g.moving = false;
    }
    if (g.watering > 0) g.watering -= dt;
    for (const bed of state.beds) {
      if (bed.flash > 0) bed.flash = Math.max(0, bed.flash - dt * 2);
    }
    if (state.toast) {
      state.toast.t -= dt;
      if (state.toast.t <= 0) state.toast = null;
    }
    ambientTimer -= dt;
    if (ambientTimer <= 0) {
      spawnAmbient(state.particles, state.season.id, state.rng);
      ambientTimer = 0.5;
    }
    updateParticles(state.particles, dt);
    if (state.wantEndDay || state.time <= 0) endDay();
  }

  draw(ctx, state, t);
  requestAnimationFrame(frame);
}

// A handle for the playtest driver: real play through the same state the
// player sees, plus the screen and the numbers that matter.
window.__bloomRush = { state, version: 1 };
requestAnimationFrame(frame);
