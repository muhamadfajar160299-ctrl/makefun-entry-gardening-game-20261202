// Deterministic screenshot scenes: ?shot=cover|play|harvest|festival
// sets up a rich, fixed garden state so the screenshots are real renders
// of the game code, never staged in an editor.

import { newGarden } from './garden.js';
import { newShopState } from './shop.js';
import { CROPS, seasonFor } from './crops.js';

function setBed(beds, i, crop, points, moisture, weed = false, pest = false) {
  const b = beds[i];
  b.crop = crop;
  b.points = points;
  b.moisture = moisture;
  b.weed = weed;
  b.pest = pest;
}

export function applyShot(state, shot) {
  const rng = state.rng;
  if (shot === 'cover') {
    // Peak moment: late summer, twelve beds at every stage, the gardener
    // mid-watering, a full seed bag and a x3 combo on the board.
    state.day = 8;
    state.coins = 87;
    state.earned = 132;
    state.harvests = 12;
    state.combo = 4;
    state.bestCombo = 4;
    state.water = 4;
    state.time = 62;
    state.selected = 'tomato';
    state.seeds = { radish: 4, lettuce: 3, carrot: 5, sunflower: 2, tomato: 1, pumpkin: 2 };
    state.harvestInv = { radish: 3, lettuce: 2, carrot: 4, sunflower: 1, tomato: 1, pumpkin: 1 };
    const b = state.beds;
    setBed(b, 0, 'radish', 0, 1);
    setBed(b, 1, 'lettuce', 1, 2);
    setBed(b, 2, 'carrot', 2, 1);
    setBed(b, 3, 'sunflower', 3, 2);
    setBed(b, 4, 'tomato', 2, 1);
    setBed(b, 5, 'pumpkin', 3, 2);
    setBed(b, 6, 'radish', 2, 1);
    setBed(b, 7, 'carrot', 3, 2);
    setBed(b, 8, 'tomato', 4, 1);
    setBed(b, 9, 'sunflower', 4, 2);
    setBed(b, 10, 'lettuce', 2, 0, true);
    setBed(b, 11, 'pumpkin', 1, 1, false, true);
    state.gardener.x = 560;
    state.gardener.y = 300;
    state.gardener.tx = 560;
    state.gardener.ty = 300;
    state.gardener.watering = 0.6;
    state.particles.list.push(
      { kind: 'drop', x: 590, y: 250, vx: 20, vy: 60, life: 0.7, max: 0.9, size: 4, rot: 0, vr: 0 },
      { kind: 'drop', x: 610, y: 265, vx: -10, vy: 90, life: 0.6, max: 0.9, size: 3, rot: 0, vr: 0 },
      { kind: 'drop', x: 575, y: 275, vx: 30, vy: 70, life: 0.8, max: 0.9, size: 4, rot: 0, vr: 0 },
    );
    state.particles.floats.push({ x: 700, y: 200, text: '+24', color: '#ffd94d', life: 1.0, max: 1.1 });
    state.toast = null;
  } else if (shot === 'play') {
    // Early spring: the first seeds are in, the can is full, the year
    // ahead is all possibility.
    state.day = 2;
    state.coins = 18;
    state.earned = 6;
    state.harvests = 0;
    state.water = 6;
    state.time = 88;
    state.selected = 'radish';
    state.seeds = { radish: 1, lettuce: 2, carrot: 1, sunflower: 0, tomato: 0, pumpkin: 0 };
    const b = state.beds;
    setBed(b, 0, 'radish', 1, 2);
    setBed(b, 1, 'lettuce', 1, 1);
    setBed(b, 4, 'carrot', 0, 1);
    setBed(b, 5, 'radish', 0, 2);
    state.gardener.x = 300;
    state.gardener.y = 300;
    state.gardener.tx = 300;
    state.gardener.ty = 300;
  } else if (shot === 'harvest') {
    // Autumn harvest: pumpkins and tomatoes ready, the combo is hot.
    state.day = 13;
    state.coins = 142;
    state.earned = 268;
    state.harvests = 24;
    state.combo = 5;
    state.bestCombo = 6;
    state.water = 3;
    state.time = 45;
    state.selected = 'pumpkin';
    state.seeds = { radish: 2, lettuce: 1, carrot: 2, sunflower: 0, tomato: 1, pumpkin: 3 };
    state.harvestInv = { radish: 5, lettuce: 4, carrot: 6, sunflower: 3, tomato: 4, pumpkin: 2 };
    const b = state.beds;
    setBed(b, 0, 'pumpkin', 5, 1);
    setBed(b, 1, 'tomato', 4, 2);
    setBed(b, 2, 'pumpkin', 5, 1);
    setBed(b, 3, 'tomato', 4, 1);
    setBed(b, 4, 'carrot', 3, 2);
    setBed(b, 5, 'pumpkin', 4, 1);
    setBed(b, 6, 'lettuce', 2, 2);
    setBed(b, 7, 'sunflower', 3, 1);
    setBed(b, 8, 'pumpkin', 5, 2);
    setBed(b, 9, 'tomato', 3, 1);
    setBed(b, 10, 'carrot', 3, 0, true);
    setBed(b, 11, 'pumpkin', 2, 1);
    state.gardener.x = 400;
    state.gardener.y = 300;
    state.gardener.tx = 400;
    state.gardener.ty = 300;
    state.particles.floats.push({ x: 500, y: 190, text: '+32', color: '#ffd94d', life: 1.0, max: 1.1 });
  } else if (shot === 'festival') {
    // The harvest festival: the year is over, the score is in.
    state.day = 20;
    state.coins = 210;
    state.earned = 486;
    state.harvests = 41;
    state.bestCombo = 7;
    state.screen = 'festival';
  }
  // Keep the scene still: no toast, no drifting gardener.
  state.toast = null;
  // The scene's day fixes its season: day 8 is summer, day 13 autumn,
  // day 20 winter — the sky, hills, bonus card and HUD chips must agree
  // with the day counter, or the scene looks wrong.
  state.season = seasonFor(state.day);
  void rng;
  void CROPS;
}
