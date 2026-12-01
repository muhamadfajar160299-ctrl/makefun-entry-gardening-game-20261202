// Coins, seeds, harvest inventory and the upgrade shop.

import { CROPS, CROP_ORDER } from './crops.js';

export const UPGRADES = {
  bigCan: {
    id: 'bigCan', name: 'Big Can', cost: 40,
    blurb: 'Water tank 6 → 10',
  },
  fertilizer: {
    id: 'fertilizer', name: 'Fertilizer', cost: 30,
    blurb: '+1 growth to every plant, once a day',
  },
  sprinkler: {
    id: 'sprinkler', name: 'Sprinkler', cost: 55,
    blurb: 'Wets 3 beds every morning',
  },
};

export const UPGRADE_ORDER = ['bigCan', 'fertilizer', 'sprinkler'];

export function newShopState() {
  const seeds = {};
  const harvestInv = {};
  for (const id of CROP_ORDER) {
    seeds[id] = 0;
    harvestInv[id] = 0;
  }
  seeds.radish = 2;
  seeds.lettuce = 2;
  seeds.carrot = 1;
  return { seeds, harvestInv };
}

// Buy one seed of a crop. Returns true when bought.
export function buySeed(state, cropId) {
  const crop = CROPS[cropId];
  if (state.coins < crop.cost) return false;
  state.coins -= crop.cost;
  state.seeds[cropId] += 1;
  return true;
}

// Buy an upgrade. Returns true when bought.
export function buyUpgrade(state, upgradeId) {
  const up = UPGRADES[upgradeId];
  if (!up || state.upgrades[upgradeId]) return false;
  if (state.coins < up.cost) return false;
  state.coins -= up.cost;
  state.upgrades[upgradeId] = true;
  if (upgradeId === 'bigCan') {
    state.waterMax = 10;
    state.water = Math.min(state.waterMax, state.water + 4);
  }
  return true;
}

// Spread fertilizer on every planted bed (once a day).
export function useFertilizer(state) {
  if (!state.upgrades.fertilizer) return false;
  if (state.fertilizerUsedToday) return false;
  let any = false;
  for (const bed of state.beds) {
    if (bed.crop) { bed.fertilized = true; any = true; }
  }
  if (!any) return false;
  state.fertilizerUsedToday = true;
  return true;
}

// Refill the watering can at the well.
export function refillCan(state) {
  if (state.water >= state.waterMax) return false;
  if (state.time < 5) return false;
  state.water = state.waterMax;
  state.time -= 5;
  return true;
}
