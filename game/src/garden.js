// The garden: beds, soil moisture, plants, weeds and pests. Water and
// soil carry between days: a bed watered today is still moist tomorrow,
// and a dry bed grows nothing overnight.

import { CROPS, overnightGrowth, stageFor } from './crops.js';

export const BED_COUNT = 12;

export function newBed() {
  return {
    crop: null, // crop id or null
    points: 0, // overnight growth points
    moisture: 0, // 0 dry, 1 moist, 2 wet
    weed: false,
    pest: false,
    fertilized: false,
    flash: 0, // highlight timer after an action
  };
}

export function newGarden() {
  const beds = [];
  for (let i = 0; i < BED_COUNT; i++) beds.push(newBed());
  return beds;
}

export function bedReady(bed) {
  return bed.crop !== null && stageFor(bed.crop, bed.points) === 4 && !bed.pest;
}

export function bedStage(bed) {
  return bed.crop === null ? -1 : stageFor(bed.crop, bed.points);
}

// Plant a seed in an empty, weed-free bed. Returns true when planted.
export function plantSeed(state, bed, cropId) {
  if (bed.crop !== null || bed.weed) return false;
  if ((state.seeds[cropId] || 0) <= 0) return false;
  if (state.time < 5) return false;
  state.seeds[cropId] -= 1;
  bed.crop = cropId;
  bed.points = 0;
  bed.fertilized = false;
  bed.flash = 1;
  state.time -= 5;
  return true;
}

// Water a bed: +1 moisture (max 2), costs 1 can unit and 4 time.
export function waterBed(state, bed) {
  if (bed.moisture >= 2) return false;
  if (state.water <= 0) return false;
  if (state.time < 4) return false;
  state.water -= 1;
  bed.moisture = Math.min(2, bed.moisture + 1);
  bed.flash = 1;
  state.time -= 4;
  return true;
}

// Harvest a ready crop. Coins scale with the day's combo.
export function harvestBed(state, bed) {
  if (!bedReady(bed)) return 0;
  if (state.time < 4) return 0;
  const crop = CROPS[bed.crop];
  state.combo += 1;
  if (state.combo > state.bestCombo) state.bestCombo = state.combo;
  const mult = state.combo >= 6 ? 3 : state.combo >= 3 ? 2 : 1;
  const earned = crop.sell * mult;
  state.coins += earned;
  state.earned += earned;
  state.harvests += 1;
  state.todayHarvests += 1;
  state.todayEarned += earned;
  state.harvestInv[bed.crop] = (state.harvestInv[bed.crop] || 0) + 1;
  state.lastHarvest = { crop: bed.crop, coins: earned, mult };
  bed.crop = null;
  bed.points = 0;
  bed.fertilized = false;
  bed.flash = 1;
  state.time -= 4;
  return earned;
}

export function pullWeed(state, bed) {
  if (!bed.weed) return false;
  if (state.time < 4) return false;
  bed.weed = false;
  bed.flash = 1;
  state.time -= 4;
  return true;
}

export function shooPest(state, bed) {
  if (!bed.pest) return false;
  if (state.time < 4) return false;
  bed.pest = false;
  bed.flash = 1;
  state.time -= 4;
  return true;
}

// Run one night: plants grow (or stall), soil dries one step, weeds and
// pests appear. Returns a summary of what happened overnight.
export function advanceNight(state, rng) {
  const seasonId = state.season.id;
  const grown = [];
  let weeds = 0;
  let pests = 0;
  for (const bed of state.beds) {
    if (bed.crop) {
      const before = bed.points;
      bed.points += overnightGrowth(bed, seasonId);
      if (bed.pest) bed.points = Math.max(0, bed.points - 1);
      if (bed.points > before) grown.push(bed.crop);
      if (bed.pest && bed.points < before) pests += 0; // pest already counted
    }
    bed.fertilized = false;
    bed.moisture = Math.max(0, bed.moisture - 1);
    // Weeds: empty beds invite them, planted beds less so.
    if (!bed.weed) {
      const p = bed.crop ? 0.10 : 0.25;
      if (rng.chance(p)) { bed.weed = true; weeds += 1; }
    }
    // Aphids: only on mature or ready plants.
    if (bed.crop && !bed.pest && stageFor(bed.crop, bed.points) >= 3) {
      if (rng.chance(0.12)) { bed.pest = true; pests += 1; }
    }
  }
  // Morning dew: the can gains a little water back.
  state.water = Math.min(state.waterMax, state.water + 2);
  // The sprinkler, once bought, wets three random beds every morning.
  if (state.upgrades.sprinkler) {
    const dry = state.beds.filter((b) => b.moisture < 2);
    for (let i = 0; i < 3 && dry.length > 0; i++) {
      const pick = dry.splice(Math.floor(rng.next() * dry.length), 1)[0];
      pick.moisture = Math.min(2, pick.moisture + 1);
    }
  }
  state.fertilizerUsedToday = false;
  return { grown: grown.length, weeds, pests };
}
