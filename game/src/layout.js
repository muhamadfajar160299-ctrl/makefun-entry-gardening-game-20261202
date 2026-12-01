// One layout for the whole game, in design coordinates (1280 x 480).
// render.js draws it, input.js hit-tests it, so both import this module.

export const W = 1280;
export const H = 480;

export const HUD = { x: 0, y: 0, w: 1280, h: 44 };

// Garden beds: 4 columns x 3 rows.
export const BED_W = 215;
export const BED_H = 92;
export const BED_GAP_X = 11;
export const BED_GAP_Y = 12;
export const BEDS_X = 16;
export const BEDS_Y = 52;

export function bedRect(i) {
  const col = i % 4;
  const row = Math.floor(i / 4);
  return {
    x: BEDS_X + col * (BED_W + BED_GAP_X),
    y: BEDS_Y + row * (BED_H + BED_GAP_Y),
    w: BED_W,
    h: BED_H,
  };
}

// Right panel: well, season bonus, upgrades, end-day button.
export const PANEL = { x: 924, y: 52, w: 340, h: 300 };
export const WELL = { x: 924, y: 52, w: 340, h: 86 };
export const BONUS = { x: 924, y: 146, w: 340, h: 50 };
export const UPGRADES = { x: 924, y: 204, w: 340, h: 104 };
export const END_DAY = { x: 924, y: 316, w: 340, h: 36 };

// Bottom bar: seed slots, watering-can gauge, combo + sun meter.
export const BAR = { x: 0, y: 360, w: 1280, h: 120 };
export const SLOT_W = 148;
export const SLOT_GAP = 8;
export const SLOTS_X = 16;
export const SLOTS_Y = 368;

export function slotRect(i) {
  return {
    x: SLOTS_X + i * (SLOT_W + SLOT_GAP),
    y: SLOTS_Y,
    w: SLOT_W,
    h: 104,
  };
}

// The little "+" buy badge at a slot's top-right corner.
export function buyBadgeRect(i) {
  const s = slotRect(i);
  return { x: s.x + s.w - 30, y: s.y + 4, w: 26, h: 24 };
}

export const CAN = { x: 956, y: 368, w: 140, h: 104 };
export const COMBO = { x: 1108, y: 368, w: 156, h: 104 };

export function inside(r, x, y) {
  return x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;
}
