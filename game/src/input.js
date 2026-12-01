// Mouse and keyboard input. One click does the right thing for the bed
// under the cursor: pull a weed, shoo a pest, harvest a ready crop, water
// a thirsty one, or plant the selected seed in empty soil.

import { bedRect, slotRect, buyBadgeRect, WELL, UPGRADES, END_DAY, inside } from './layout.js';
import { CROP_ORDER } from './crops.js';
import { BED_COUNT, bedReady, plantSeed, waterBed, harvestBed, pullWeed, shooPest } from './garden.js';
import { buySeed, buyUpgrade, useFertilizer, refillCan, UPGRADE_ORDER } from './shop.js';
import { burst, floatText } from './particles.js';

export function toDesign(canvas, clientX, clientY) {
  const r = canvas.getBoundingClientRect();
  const scale = Math.min(r.width / 1280, r.height / 480);
  const ox = (r.width - 1280 * scale) / 2;
  const oy = (r.height - 480 * scale) / 2;
  return {
    x: (clientX - r.left - ox) / scale,
    y: (clientY - r.top - oy) / scale,
  };
}

function toast(state, text) {
  state.toast = { text, t: 2.2 };
}

function sendGardener(state, x, y) {
  state.gardener.tx = x;
  state.gardener.ty = y;
}

export function clickAt(state, x, y) {
  if (state.screen === 'title') {
    state.screen = 'playing';
    return;
  }
  if (state.screen === 'dayEnd') {
    state.screen = 'playing';
    return;
  }
  if (state.screen === 'festival') {
    // Click anywhere to plant a new year.
    state.reset();
    state.screen = 'playing';
    return;
  }
  if (state.screen !== 'playing' || state.paused) return;

  // Seed slots and their buy badges.
  for (let i = 0; i < CROP_ORDER.length; i++) {
    if (inside(buyBadgeRect(i), x, y)) {
      const id = CROP_ORDER[i];
      if (buySeed(state, id)) {
        state.selected = id;
        toast(state, `Bought 1 ${id} seed`);
      } else {
        toast(state, 'Not enough coins for that seed');
      }
      return;
    }
    if (inside(slotRect(i), x, y)) {
      state.selected = CROP_ORDER[i];
      return;
    }
  }

  // Well: refill the can.
  if (inside(WELL, x, y)) {
    if (refillCan(state)) {
      toast(state, 'Can refilled');
      burst(state.particles, x, y, 'drop', 10, state.rng);
    } else if (state.water >= state.waterMax) {
      toast(state, 'The can is already full');
    } else {
      toast(state, 'No time left today');
    }
    return;
  }

  // Upgrades: buy, or use fertilizer when owned.
  for (let i = 0; i < UPGRADE_ORDER.length; i++) {
    const row = {
      x: UPGRADES.x,
      y: UPGRADES.y + i * 35,
      w: UPGRADES.w,
      h: 31,
    };
    if (inside(row, x, y)) {
      const id = UPGRADE_ORDER[i];
      if (state.upgrades[id]) {
        if (id === 'fertilizer') {
          if (useFertilizer(state)) toast(state, 'Fertilizer spread — every plant grows faster tonight');
          else toast(state, state.fertilizerUsedToday ? 'Fertilizer already used today' : 'No plants to fertilize');
        }
        return;
      }
      if (buyUpgrade(state, id)) toast(state, `Bought ${id === 'bigCan' ? 'Big Can' : id === 'fertilizer' ? 'Fertilizer' : 'Sprinkler'}!`);
      else toast(state, 'Not enough coins for that upgrade');
      return;
    }
  }

  // End Day button.
  if (inside(END_DAY, x, y)) {
    state.wantEndDay = true;
    return;
  }

  // Beds: the context action.
  for (let i = 0; i < BED_COUNT; i++) {
    const r = bedRect(i);
    if (!inside(r, x, y)) continue;
    const bed = state.beds[i];
    const cx = r.x + r.w / 2;
    const cy = r.y + r.h / 2;
    sendGardener(state, cx, cy + 34);
    if (bed.weed) {
      if (pullWeed(state, bed)) {
        toast(state, 'Weed pulled');
        burst(state.particles, cx, cy, 'leaf', 6, state.rng);
      } else toast(state, 'No time left today');
      return;
    }
    if (bed.pest) {
      if (shooPest(state, bed)) {
        toast(state, 'Aphids shooed away');
        burst(state.particles, cx, cy, 'spark', 6, state.rng);
      } else toast(state, 'No time left today');
      return;
    }
    if (bed.crop && bedReady(bed)) {
      const earned = harvestBed(state, bed);
      if (earned > 0) {
        floatText(state.particles, cx, cy - 20, `+${earned}`, '#ffd94d');
        burst(state.particles, cx, cy, 'spark', 12, state.rng);
      } else toast(state, 'No time left today');
      return;
    }
    if (bed.crop) {
      if (bed.moisture >= 2) {
        toast(state, 'This bed is soaked already');
        return;
      }
      if (state.water <= 0) {
        toast(state, 'The can is empty — refill at the well');
        return;
      }
      if (waterBed(state, bed)) {
        burst(state.particles, cx, cy - 6, 'drop', 14, state.rng);
      } else toast(state, 'No time left today');
      return;
    }
    // Empty soil: plant the selected seed.
    if ((state.seeds[state.selected] || 0) <= 0) {
      toast(state, `No ${state.selected} seeds — buy more below`);
      return;
    }
    if (plantSeed(state, bed, state.selected)) {
      burst(state.particles, cx, cy, 'leaf', 6, state.rng);
    } else toast(state, 'No time left today');
    return;
  }
}

export function keyDown(state, code) {
  if (state.screen === 'title' && (code === 'Enter' || code === 'Space')) {
    state.screen = 'playing';
    return;
  }
  if (state.screen === 'dayEnd' && (code === 'Enter' || code === 'Space')) {
    state.screen = 'playing';
    return;
  }
  if (state.screen === 'festival' && (code === 'KeyR' || code === 'Enter' || code === 'Space')) {
    state.reset();
    state.screen = 'playing';
    return;
  }
  if (state.screen !== 'playing') return;
  if (code === 'KeyP') {
    state.paused = !state.paused;
    return;
  }
  if (state.paused) return;
  if (code === 'Space') {
    state.wantEndDay = true;
    return;
  }
  if (code === 'Escape') {
    state.screen = 'title';
    return;
  }
  if (code.startsWith('Digit')) {
    const n = Number(code.slice(5));
    if (n >= 1 && n <= CROP_ORDER.length) state.selected = CROP_ORDER[n - 1];
  }
}
