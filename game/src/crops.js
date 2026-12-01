// Crop and season data for Bloom Rush. Every crop pays off on its own
// schedule, and every season rewards a different set of crops, so the
// player always chooses between what is fast now and what the season pays.

export const CROPS = {
  radish: {
    id: 'radish', name: 'Radish', days: 2, cost: 3, sell: 9,
    seasons: ['spring'], fruit: '#e2543e', leaf: '#3f9e4d', dark: '#b93a2c',
    blurb: 'Fast cash, loves spring',
  },
  lettuce: {
    id: 'lettuce', name: 'Lettuce', days: 2, cost: 4, sell: 11,
    seasons: ['spring'], fruit: '#7cc24a', leaf: '#5da83c', dark: '#4d8a2e',
    blurb: 'Quick leaves, spring best',
  },
  carrot: {
    id: 'carrot', name: 'Carrot', days: 3, cost: 5, sell: 15,
    seasons: ['summer'], fruit: '#f08a1d', leaf: '#3f9e4d', dark: '#c96a0e',
    blurb: 'Sweet roots, summer star',
  },
  sunflower: {
    id: 'sunflower', name: 'Sunflower', days: 3, cost: 6, sell: 17,
    seasons: ['summer'], fruit: '#f5c542', leaf: '#3f9e4d', dark: '#d9a41f',
    blurb: 'Tall gold, summer sun',
  },
  tomato: {
    id: 'tomato', name: 'Tomato', days: 4, cost: 8, sell: 24,
    seasons: ['summer', 'autumn'], fruit: '#d9382b', leaf: '#3f9e4d', dark: '#a82618',
    blurb: 'Slow and rich, two seasons',
  },
  pumpkin: {
    id: 'pumpkin', name: 'Pumpkin', days: 5, cost: 10, sell: 32,
    seasons: ['autumn'], fruit: '#ef7d1a', leaf: '#3f9e4d', dark: '#c65f08',
    blurb: 'The autumn jackpot',
  },
};

export const CROP_ORDER = ['radish', 'lettuce', 'carrot', 'sunflower', 'tomato', 'pumpkin'];

export const SEASONS = {
  spring: {
    id: 'spring', name: 'Spring', days: [1, 5],
    skyTop: '#ffd9e8', skyBot: '#cdeec8', hill: '#8fce7e', hillFar: '#a8d89a',
    fav: ['radish', 'lettuce'], note: 'Radish & lettuce grow twice as fast',
  },
  summer: {
    id: 'summer', name: 'Summer', days: [6, 10],
    skyTop: '#a8dcff', skyBot: '#a9e6a0', hill: '#6fbf5e', hillFar: '#8fd07e',
    fav: ['carrot', 'sunflower', 'tomato'], note: 'Carrot, sunflower & tomato grow twice as fast',
  },
  autumn: {
    id: 'autumn', name: 'Autumn', days: [11, 15],
    skyTop: '#ffd9a0', skyBot: '#f2b27c', hill: '#c98f4e', hillFar: '#d9a860',
    fav: ['pumpkin', 'tomato'], note: 'Pumpkin & tomato grow twice as fast',
  },
  winter: {
    id: 'winter', name: 'Winter', days: [16, 20],
    skyTop: '#dfe9f5', skyBot: '#f4f8ff', hill: '#b9c8d8', hillFar: '#ccd8e6',
    fav: [], note: 'Cold soil: only wet beds grow',
  },
};

export const SEASON_ORDER = ['spring', 'summer', 'autumn', 'winter'];
export const TOTAL_DAYS = 20;

export function seasonFor(day) {
  for (const id of SEASON_ORDER) {
    const s = SEASONS[id];
    if (day >= s.days[0] && day <= s.days[1]) return s;
  }
  return SEASONS.winter;
}

export function isInSeason(cropId, seasonId) {
  return CROPS[cropId].seasons.includes(seasonId);
}

// Growth stage of a crop from its overnight points: 0 seed, 1 sprout,
// 2 growing, 3 mature, 4 ready to harvest.
export function stageFor(cropId, points) {
  const days = CROPS[cropId].days;
  if (points <= 0) return 0;
  if (points >= days) return 4;
  return Math.min(3, Math.round((points / days) * 4));
}

// Overnight growth points for one planted bed.
export function overnightGrowth(bed, seasonId) {
  if (!bed.crop) return 0;
  if (bed.weed) return 0;
  let g = 0;
  if (seasonId === 'winter') {
    g = bed.moisture === 2 ? 1 : 0;
  } else {
    g = bed.moisture >= 1 ? 1 : 0;
    if (isInSeason(bed.crop, seasonId)) g += 1;
  }
  if (bed.fertilized) g += 1;
  return g;
}
