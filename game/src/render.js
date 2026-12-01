// All drawing for Bloom Rush: sky and hills per season, beds with soil
// that shows its moisture, plants recognisable at every stage, the
// gardener with the watering can, the HUD, the shop and the screens.

import { CROPS, CROP_ORDER, SEASONS, seasonFor, stageFor } from './crops.js';
import { bedRect, slotRect, buyBadgeRect, WELL, BONUS, UPGRADES, END_DAY, CAN, COMBO, W, H } from './layout.js';
import { bedReady, bedStage, BED_COUNT } from './garden.js';
import { UPGRADE_ORDER, UPGRADES as UP_DEFS } from './shop.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, size, color, align = 'left', weight = 'bold') {
  ctx.font = `${weight} ${size}px "Trebuchet MS", "Segoe UI", sans-serif`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

function leaf(ctx, x, y, len, ang, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -len / 2, len * 0.32, len / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// One plant, drawn for its crop and growth stage. Stages stay readable:
// seed mound, sprout, leafy bush, budding plant, fruiting plant.
export function drawPlant(ctx, cropId, stage, x, y, s, t) {
  const c = CROPS[cropId];
  const sway = Math.sin(t * 1.6 + x * 0.05) * 0.06;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(sway);
  ctx.lineWidth = Math.max(1.5, 2 * s);
  ctx.strokeStyle = '#2d5a26';
  if (stage === 0) {
    ctx.fillStyle = '#6b4a2f';
    ctx.beginPath();
    ctx.ellipse(0, 0, 10 * s, 4 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    leaf(ctx, -3 * s, -2 * s, 7 * s, -0.7, c.leaf);
    leaf(ctx, 3 * s, -2 * s, 7 * s, 0.7, c.leaf);
  } else if (stage === 1) {
    ctx.strokeStyle = c.leaf;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(0, -12 * s, 0, -16 * s);
    ctx.stroke();
    leaf(ctx, 0, -8 * s, 11 * s, -0.9, c.leaf);
    leaf(ctx, 0, -8 * s, 11 * s, 0.9, c.leaf);
    leaf(ctx, 0, -14 * s, 9 * s, 0, c.leaf);
  } else if (stage === 2) {
    for (const a of [-1.1, -0.4, 0.4, 1.1]) leaf(ctx, 0, -6 * s, 16 * s, a, c.leaf);
    leaf(ctx, 0, -14 * s, 13 * s, 0, c.leaf);
    ctx.fillStyle = c.leaf;
    ctx.beginPath();
    ctx.arc(0, -4 * s, 7 * s, 0, Math.PI * 2);
    ctx.fill();
  } else if (stage === 3) {
    for (const a of [-1.2, -0.6, 0, 0.6, 1.2]) leaf(ctx, 0, -8 * s, 18 * s, a, c.leaf);
    ctx.fillStyle = c.leaf;
    ctx.beginPath();
    ctx.arc(0, -8 * s, 10 * s, 0, Math.PI * 2);
    ctx.fill();
    // Buds: the fruit colour showing through.
    ctx.fillStyle = c.fruit;
    ctx.beginPath();
    ctx.arc(-6 * s, -16 * s, 3.5 * s, 0, Math.PI * 2);
    ctx.arc(6 * s, -16 * s, 3.5 * s, 0, Math.PI * 2);
    ctx.arc(0, -22 * s, 3.5 * s, 0, Math.PI * 2);
    ctx.fill();
  } else {
    drawReadyPlant(ctx, c, s, t);
  }
  ctx.restore();
}

function drawReadyPlant(ctx, c, s, t) {
  // Full plant with the crop's fruit on show, plus a bob.
  const bob = Math.sin(t * 3) * 1.5 * s;
  ctx.save();
  ctx.translate(0, bob);
  for (const a of [-1.2, -0.6, 0, 0.6, 1.2]) leaf(ctx, 0, -10 * s, 20 * s, a, c.leaf);
  ctx.fillStyle = c.leaf;
  ctx.beginPath();
  ctx.arc(0, -10 * s, 11 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = c.fruit;
  ctx.strokeStyle = c.dark;
  ctx.lineWidth = Math.max(1, 1.5 * s);
  if (c.id === 'sunflower') {
    ctx.beginPath();
    ctx.arc(0, -26 * s, 10 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#8a5a1d';
    ctx.beginPath();
    ctx.arc(0, -26 * s, 5 * s, 0, Math.PI * 2);
    ctx.fill();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.fillStyle = c.fruit;
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * 12 * s, -26 * s + Math.sin(a) * 12 * s, 4 * s, 2.5 * s, a, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (c.id === 'pumpkin') {
    ctx.beginPath();
    ctx.ellipse(0, -14 * s, 13 * s, 10 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = c.dark;
    ctx.beginPath();
    ctx.moveTo(0, -24 * s);
    ctx.quadraticCurveTo(2 * s, -30 * s, 6 * s, -28 * s);
    ctx.stroke();
  } else if (c.id === 'lettuce') {
    ctx.fillStyle = c.fruit;
    for (const a of [-0.9, -0.3, 0.3, 0.9]) leaf(ctx, 0, -12 * s, 15 * s, a, c.fruit);
    ctx.beginPath();
    ctx.arc(0, -12 * s, 9 * s, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Radish, carrot, tomato: round fruit in a little cluster.
    for (const [dx, dy, r] of [[-7, -18, 5], [7, -18, 5], [0, -24, 5.5]]) {
      ctx.beginPath();
      ctx.arc(dx * s, dy * s, r * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawBed(ctx, state, i, t) {
  const r = bedRect(i);
  const bed = state.beds[i];
  const stage = bedStage(bed);
  // Soil: darker and richer the wetter it is.
  const soil = bed.moisture === 2 ? '#4a3220' : bed.moisture === 1 ? '#5d4128' : '#7a5a38';
  ctx.fillStyle = '#3d2b1a';
  rr(ctx, r.x + 2, r.y + 4, r.w, r.h, 12);
  ctx.fill();
  ctx.fillStyle = soil;
  rr(ctx, r.x, r.y, r.w, r.h, 12);
  ctx.fill();
  // Soil ridges.
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 2;
  for (let k = 1; k < 4; k++) {
    ctx.beginPath();
    ctx.moveTo(r.x + 10, r.y + (r.h / 4) * k);
    ctx.lineTo(r.x + r.w - 10, r.y + (r.h / 4) * k);
    ctx.stroke();
  }
  // Dry soil cracks.
  if (bed.moisture === 0 && !bed.crop) {
    ctx.strokeStyle = 'rgba(60,40,20,0.5)';
    ctx.beginPath();
    ctx.moveTo(r.x + 60, r.y + 20);
    ctx.lineTo(r.x + 80, r.y + 34);
    ctx.lineTo(r.x + 70, r.y + 52);
    ctx.moveTo(r.x + 150, r.y + 30);
    ctx.lineTo(r.x + 135, r.y + 48);
    ctx.stroke();
  }
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h - 16;
  if (bed.crop) {
    drawPlant(ctx, bed.crop, stage, cx, cy, 1.15, t);
    if (stage === 4) {
      // Ready: bounce a golden "!" above the plant.
      const bounce = Math.abs(Math.sin(t * 4 + i)) * 6;
      text(ctx, '!', cx, cy - 52 - bounce, 26, '#ffd94d', 'center');
      ctx.fillStyle = 'rgba(255,217,77,0.35)';
      ctx.beginPath();
      ctx.ellipse(cx, cy + 2, 34, 8, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    if (bed.fertilized) {
      text(ctx, '✦', r.x + r.w - 16, r.y + 16, 16, '#b8ff7a', 'center');
    }
  }
  if (bed.weed) {
    // Spiky weed tuft.
    ctx.strokeStyle = '#2f7a1e';
    ctx.lineWidth = 3;
    for (const a of [-0.9, -0.45, 0, 0.45, 0.9]) {
      ctx.beginPath();
      ctx.moveTo(cx - 14, cy + 4);
      ctx.quadraticCurveTo(cx - 14 + Math.sin(a) * 16, cy - 18, cx - 14 + Math.sin(a) * 22, cy - 30);
      ctx.stroke();
    }
    text(ctx, 'weed!', cx + 44, r.y + 18, 13, '#ff8a7a', 'center');
  }
  if (bed.pest) {
    // Aphid cluster.
    ctx.fillStyle = '#222';
    for (const [dx, dy] of [[-8, -8], [4, -14], [10, -4], [-2, -20]]) {
      ctx.beginPath();
      ctx.arc(cx + dx, cy + dy, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
    text(ctx, 'aphids!', cx + 46, r.y + 18, 13, '#ff8a7a', 'center');
  }
  if (bed.moisture > 0) {
    // Water sheen.
    ctx.fillStyle = bed.moisture === 2 ? 'rgba(120,180,255,0.25)' : 'rgba(120,180,255,0.12)';
    rr(ctx, r.x + 6, r.y + r.h - 16, r.w - 12, 10, 5);
    ctx.fill();
  }
  if (bed.flash > 0) {
    ctx.strokeStyle = `rgba(255,255,255,${0.7 * bed.flash})`;
    ctx.lineWidth = 3;
    rr(ctx, r.x, r.y, r.w, r.h, 12);
    ctx.stroke();
  }
}

function drawGardener(ctx, state, t) {
  const g = state.gardener;
  const x = g.x;
  const y = g.y;
  const bob = Math.sin(t * 6) * (g.moving ? 2 : 0.6);
  ctx.save();
  ctx.translate(x, y - bob);
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.beginPath();
  ctx.ellipse(0, 26, 20, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // Body: blue overalls.
  ctx.fillStyle = '#3a6fd8';
  rr(ctx, -11, -2, 22, 26, 6);
  ctx.fill();
  // Head + straw hat.
  ctx.fillStyle = '#f2c79b';
  ctx.beginPath();
  ctx.arc(0, -12, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f5c542';
  ctx.beginPath();
  ctx.ellipse(0, -18, 15, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -19, 8, Math.PI, 0);
  ctx.fill();
  // Watering can in hand, tilted while watering.
  const tilt = g.watering > 0 ? -0.7 : -0.25;
  ctx.save();
  ctx.translate(14, 2);
  ctx.rotate(tilt);
  ctx.fillStyle = '#7fa8c9';
  rr(ctx, -4, -8, 16, 12, 3);
  ctx.fill();
  ctx.strokeStyle = '#5a7f9e';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(12, -4);
  ctx.lineTo(24, -10);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-6, -2, 5, Math.PI * 0.5, Math.PI * 1.5);
  ctx.stroke();
  ctx.restore();
  ctx.restore();
}

function drawSky(ctx, state, t) {
  const s = state.season;
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, s.skyTop);
  grad.addColorStop(1, s.skyBot);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);
  // Sun: crosses the sky as the day's time runs out.
  const sunX = 90 + (1 - state.time / 100) * 1100;
  const sunY = 34 + Math.sin((1 - state.time / 100) * Math.PI) * 0;
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath();
  ctx.arc(sunX, 30, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,217,77,0.35)';
  ctx.beginPath();
  ctx.arc(sunX, 30, 30, 0, Math.PI * 2);
  ctx.fill();
  // Clouds.
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (let i = 0; i < 3; i++) {
    const cx = ((t * 6 + i * 420) % 1400) - 60;
    const cy = 26 + i * 14;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 34, 10, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 22, cy + 3, 24, 8, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Hills.
  ctx.fillStyle = s.hillFar;
  ctx.beginPath();
  ctx.moveTo(0, 120);
  ctx.quadraticCurveTo(320, 60, 640, 110);
  ctx.quadraticCurveTo(960, 150, 1280, 90);
  ctx.lineTo(1280, 360);
  ctx.lineTo(0, 360);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = s.hill;
  ctx.beginPath();
  ctx.moveTo(0, 200);
  ctx.quadraticCurveTo(400, 150, 800, 190);
  ctx.quadraticCurveTo(1080, 220, 1280, 180);
  ctx.lineTo(1280, 360);
  ctx.lineTo(0, 360);
  ctx.closePath();
  ctx.fill();
  // Garden ground.
  ctx.fillStyle = state.season.id === 'winter' ? '#e8eef5' : '#7fb35a';
  ctx.fillRect(0, 348, W, 12);
  ctx.fillStyle = state.season.id === 'winter' ? '#dde6f0' : '#6da34e';
  ctx.fillRect(0, 360, W, 120);
  // Fence along the garden top.
  ctx.fillStyle = '#8a6a42';
  for (let x = 8; x < 1280; x += 42) ctx.fillRect(x, 44, 6, 10);
  ctx.fillRect(0, 50, 1280, 4);
}

function drawHud(ctx, state) {
  ctx.fillStyle = 'rgba(24,42,20,0.92)';
  ctx.fillRect(0, 0, W, 44);
  // Title.
  text(ctx, 'BLOOM RUSH', 16, 23, 24, '#ffd94d');
  text(ctx, '🌱', 168, 23, 20, '#fff', 'left');
  // Coins.
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath();
  ctx.arc(216, 22, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8a5a1d';
  text(ctx, '¢', 216, 23, 14, '#8a5a1d', 'center');
  text(ctx, `${state.coins}`, 234, 23, 20, '#fff');
  text(ctx, `earned ${state.earned} · harvest ${state.harvests}`, 268, 23, 13, '#bcd8ae');
  // Season calendar: four chips + day count.
  const seasons = ['spring', 'summer', 'autumn', 'winter'];
  const labels = ['SPR', 'SUM', 'AUT', 'WIN'];
  let cx = 640;
  for (let i = 0; i < 4; i++) {
    const cur = state.season.id === seasons[i];
    ctx.fillStyle = cur ? '#ffd94d' : 'rgba(255,255,255,0.14)';
    rr(ctx, cx, 9, 52, 26, 8);
    ctx.fill();
    text(ctx, labels[i], cx + 26, 23, 13, cur ? '#3a2c00' : '#dfe9d8', 'center');
    cx += 58;
  }
  text(ctx, `Day ${state.day} / 20`, cx + 8, 23, 16, '#fff');
  // Day progress inside the season.
  const s = state.season;
  const inSeason = state.day - s.days[0] + 1;
  const total = s.days[1] - s.days[0] + 1;
  ctx.fillStyle = 'rgba(255,255,255,0.2)';
  rr(ctx, cx + 96, 16, 70, 12, 6);
  ctx.fill();
  ctx.fillStyle = '#7cc24a';
  rr(ctx, cx + 96, 16, 70 * (inSeason / total), 12, 6);
  ctx.fill();
  // Time left: a sun bar.
  text(ctx, '☀', 1150, 23, 16, '#ffd94d', 'center');
  ctx.fillStyle = 'rgba(255,255,255,0.2)';
  rr(ctx, 1168, 15, 96, 14, 7);
  ctx.fill();
  ctx.fillStyle = state.time <= 20 ? '#ff7a5c' : '#ffd94d';
  rr(ctx, 1168, 15, 96 * (state.time / 100), 14, 7);
  ctx.fill();
}

function drawPanel(ctx, state) {
  // Well.
  ctx.fillStyle = '#2c4a63';
  rr(ctx, WELL.x, WELL.y, WELL.w, WELL.h, 10);
  ctx.fill();
  ctx.fillStyle = '#4a90c2';
  rr(ctx, WELL.x + 12, WELL.y + 12, 62, 62, 8);
  ctx.fill();
  ctx.fillStyle = '#9fd4ff';
  ctx.beginPath();
  ctx.ellipse(WELL.x + 43, WELL.y + 43, 24, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  text(ctx, 'THE WELL', WELL.x + 88, WELL.y + 26, 16, '#fff');
  text(ctx, state.water >= state.waterMax ? 'Can is full' : 'Click to refill the can (5 time)', WELL.x + 88, WELL.y + 50, 12, '#bcd8ee');
  text(ctx, `💧 ${state.water}/${state.waterMax}`, WELL.x + 88, WELL.y + 70, 13, '#9fd4ff');
  // Season bonus card: drawn 6px shorter than its layout box so the
  // UPGRADES label below it clears both the card and the first row.
  ctx.fillStyle = 'rgba(24,42,20,0.92)';
  rr(ctx, BONUS.x, BONUS.y, BONUS.w, 44, 10);
  ctx.fill();
  const fav = state.season.fav.map((id) => CROPS[id].name).join(' & ') || 'nothing grows fast';
  text(ctx, `${state.season.name} bonus: ${fav}`, BONUS.x + 14, BONUS.y + 18, 14, '#ffd94d');
  text(ctx, state.season.note, BONUS.x + 14, BONUS.y + 36, 11, '#cfe3c2');
  // Upgrades.
  text(ctx, 'UPGRADES', UPGRADES.x + 2, 198, 11, '#e8f2e0');
  for (let i = 0; i < UPGRADE_ORDER.length; i++) {
    const id = UPGRADE_ORDER[i];
    const up = UP_DEFS[id];
    const y = UPGRADES.y + i * 35;
    const owned = state.upgrades[id];
    ctx.fillStyle = owned ? 'rgba(124,194,74,0.25)' : 'rgba(255,255,255,0.10)';
    rr(ctx, UPGRADES.x, y, UPGRADES.w, 31, 8);
    ctx.fill();
    text(ctx, up.name, UPGRADES.x + 12, y + 10, 13, '#fff');
    text(ctx, up.blurb, UPGRADES.x + 12, y + 23, 10, '#bcd8ae');
    text(ctx, owned ? (id === 'fertilizer' ? (state.fertilizerUsedToday ? 'USED' : 'USE') : 'OWNED') : `${up.cost}¢`, UPGRADES.x + UPGRADES.w - 12, y + 16, 13, owned ? '#b8ff7a' : '#ffd94d', 'right');
  }
  // End Day button.
  ctx.fillStyle = '#e2543e';
  rr(ctx, END_DAY.x, END_DAY.y, END_DAY.w, END_DAY.h, 9);
  ctx.fill();
  text(ctx, '🌙  End Day  (Space)', END_DAY.x + END_DAY.w / 2, END_DAY.y + 19, 16, '#fff', 'center');
}

function drawBar(ctx, state, t) {
  ctx.fillStyle = 'rgba(24,42,20,0.94)';
  ctx.fillRect(0, 360, W, 120);
  // Seed slots.
  for (let i = 0; i < CROP_ORDER.length; i++) {
    const id = CROP_ORDER[i];
    const c = CROPS[id];
    const r = slotRect(i);
    const selected = state.selected === id;
    // Selected slot: dark gold fill + thick yellow border, so the white
    // and green text stays readable (a bright yellow fill washed it out).
    ctx.fillStyle = selected ? '#4a3a10' : 'rgba(255,255,255,0.10)';
    rr(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.fill();
    if (selected) {
      ctx.strokeStyle = '#ffd94d';
      ctx.lineWidth = 3;
      rr(ctx, r.x, r.y, r.w, r.h, 10);
      ctx.stroke();
    }
    drawPlant(ctx, id, 4, r.x + 26, r.y + 78, 0.8, t);
    text(ctx, c.name, r.x + 52, r.y + 20, 14, '#fff');
    text(ctx, `x${state.seeds[id]}`, r.x + 52, r.y + 42, 14, state.seeds[id] > 0 ? '#b8ff7a' : '#ff8a7a');
    text(ctx, `${c.cost}¢/${c.sell}¢ · 🌾${state.harvestInv[id] || 0}`, r.x + 52, r.y + 62, 11, '#cfe3c2');
    text(ctx, `${c.days}d · ${c.seasons.join('/')}`, r.x + 52, r.y + 82, 10, '#9db892');
    // Buy badge.
    const b = buyBadgeRect(i);
    ctx.fillStyle = state.coins >= c.cost ? '#7cc24a' : 'rgba(255,255,255,0.25)';
    rr(ctx, b.x, b.y, b.w, b.h, 6);
    ctx.fill();
    text(ctx, '+', b.x + 13, b.y + 13, 16, '#fff', 'center');
  }
  // Watering can gauge.
  ctx.fillStyle = 'rgba(255,255,255,0.10)';
  rr(ctx, CAN.x, CAN.y, CAN.w, CAN.h, 10);
  ctx.fill();
  text(ctx, 'WATERING CAN', CAN.x + 12, CAN.y + 18, 12, '#cfe3c2');
  ctx.fillStyle = '#2c4a63';
  rr(ctx, CAN.x + 12, CAN.y + 34, CAN.w - 24, 18, 6);
  ctx.fill();
  ctx.fillStyle = '#4a90c2';
  rr(ctx, CAN.x + 12, CAN.y + 34, (CAN.w - 24) * (state.water / state.waterMax), 18, 6);
  ctx.fill();
  text(ctx, `${state.water}/${state.waterMax} water`, CAN.x + 12, CAN.y + 68, 13, '#fff');
  text(ctx, 'Keys 1–6 pick a seed', CAN.x + 12, CAN.y + 88, 10, '#9db892');
  // Combo + sun.
  ctx.fillStyle = 'rgba(255,255,255,0.10)';
  rr(ctx, COMBO.x, COMBO.y, COMBO.w, COMBO.h, 10);
  ctx.fill();
  const mult = state.combo >= 6 ? 'x3' : state.combo >= 3 ? 'x2' : 'x1';
  text(ctx, `COMBO ${mult}`, COMBO.x + 12, COMBO.y + 24, 16, state.combo >= 3 ? '#ffd94d' : '#fff');
  text(ctx, `${state.combo} harvests today`, COMBO.x + 12, COMBO.y + 48, 11, '#cfe3c2');
  text(ctx, `Best combo x${state.bestCombo}`, COMBO.x + 12, COMBO.y + 68, 11, '#9db892');
  text(ctx, state.time <= 0 ? 'Day over!' : `${Math.ceil(state.time)} time left`, COMBO.x + 12, COMBO.y + 88, 11, state.time <= 20 ? '#ff8a7a' : '#cfe3c2');
}

function drawParticles(ctx, state) {
  const p = state.particles;
  for (const q of p.list) {
    const a = Math.max(0, q.life / q.max);
    if (q.kind === 'drop') {
      ctx.fillStyle = `rgba(120,190,255,${a})`;
      ctx.beginPath();
      ctx.ellipse(q.x, q.y, q.size * 0.7, q.size, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (q.kind === 'spark') {
      ctx.fillStyle = `rgba(255,217,77,${a})`;
      ctx.save();
      ctx.translate(q.x, q.y);
      ctx.rotate(q.rot);
      ctx.fillRect(-q.size / 2, -q.size / 2, q.size, q.size);
      ctx.restore();
    } else {
      ctx.fillStyle = `rgba(124,194,74,${a})`;
      ctx.beginPath();
      ctx.ellipse(q.x, q.y, q.size, q.size * 0.5, q.rot, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  for (const f of p.floats) {
    const a = Math.max(0, f.life / f.max);
    ctx.globalAlpha = a;
    text(ctx, f.text, f.x, f.y, 20, f.color, 'center');
    ctx.globalAlpha = 1;
  }
  for (const a of p.ambient) {
    if (a.kind === 'butterfly') {
      ctx.fillStyle = 'rgba(255,150,200,0.9)';
      ctx.save();
      ctx.translate(a.x, a.y);
      ctx.rotate(Math.sin(a.rot * 3) * 0.4);
      ctx.beginPath();
      ctx.ellipse(-3, 0, 4, 6, 0.4, 0, Math.PI * 2);
      ctx.ellipse(3, 0, 4, 6, -0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (a.kind === 'leaf') {
      ctx.fillStyle = 'rgba(220,120,40,0.85)';
      ctx.save();
      ctx.translate(a.x, a.y);
      ctx.rotate(a.rot);
      ctx.beginPath();
      ctx.ellipse(0, 0, 5, 3, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else {
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.beginPath();
      ctx.arc(a.x, a.y, a.size * 0.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawToast(ctx, state) {
  if (!state.toast) return;
  const a = Math.min(1, state.toast.t);
  ctx.globalAlpha = a;
  ctx.fillStyle = 'rgba(24,42,20,0.9)';
  const w = ctx.measureText(state.toast.text).width + 28;
  rr(ctx, (W - w) / 2, 52, w, 30, 8);
  ctx.fill();
  text(ctx, state.toast.text, W / 2, 68, 14, '#fff', 'center');
  ctx.globalAlpha = 1;
}

function drawTitle(ctx, state, t) {
  drawSky(ctx, state, t);
  // A few show beds behind the title.
  for (let i = 0; i < 4; i++) {
    const r = bedRect(i + 4);
    ctx.fillStyle = '#5d4128';
    rr(ctx, r.x, r.y + 30, r.w, r.h - 20, 12);
    ctx.fill();
    drawPlant(ctx, ['sunflower', 'pumpkin', 'tomato', 'carrot'][i], 4, r.x + r.w / 2, r.y + r.h - 6, 1.3, t);
  }
  ctx.fillStyle = 'rgba(20,36,16,0.55)';
  ctx.fillRect(0, 0, W, H);
  text(ctx, 'BLOOM RUSH', W / 2, 120, 72, '#ffd94d', 'center');
  text(ctx, 'a tiny garden with big seasons', W / 2, 168, 20, '#fff', 'center');
  text(ctx, 'Plant seeds · Water the beds · Harvest at the right moment', W / 2, 210, 16, '#cfe3c2', 'center');
  text(ctx, 'Click a bed to plant, water or harvest · 1–6 pick a seed · Space ends the day', W / 2, 238, 14, '#cfe3c2', 'center');
  const pulse = 0.75 + Math.sin(t * 3) * 0.25;
  ctx.globalAlpha = pulse;
  text(ctx, 'CLICK TO START', W / 2, 310, 26, '#fff', 'center');
  ctx.globalAlpha = 1;
  text(ctx, '20 days · 4 seasons · 6 crops · weeds, aphids and one very thirsty garden', W / 2, 360, 13, '#9db892', 'center');
  if (state.best > 0) text(ctx, `Best harvest: ${state.best} coins`, W / 2, 396, 14, '#ffd94d', 'center');
}

function drawDayEnd(ctx, state) {
  drawPlaying(ctx, state, 0);
  ctx.fillStyle = 'rgba(20,36,16,0.6)';
  ctx.fillRect(0, 0, W, H);
  const s = state.night;
  ctx.fillStyle = '#f6efdc';
  rr(ctx, 390, 90, 500, 280, 16);
  ctx.fill();
  text(ctx, `Night ${state.day - 1} falls…`, 640, 130, 24, '#3a2c00', 'center');
  text(ctx, `${s.grown} plants grew · ${s.weeds} new weeds · ${s.pests} aphid attacks`, 640, 168, 15, '#5a4a28', 'center');
  text(ctx, `Harvested today: ${s.harvests} crops · earned ${s.earned} coins`, 640, 198, 15, '#5a4a28', 'center');
  if (state.day > 1 && state.season.id !== state.prevSeason) {
    text(ctx, `A new season begins: ${state.season.name}!`, 640, 228, 16, '#e2543e', 'center');
    text(ctx, state.season.note, 640, 252, 13, '#5a4a28', 'center');
  }
  text(ctx, `Day ${state.day} of 20 — ${state.season.name}`, 640, 282, 16, '#3a2c00', 'center');
  text(ctx, 'Click or press Space to keep gardening', 640, 330, 14, '#7a6a48', 'center');
}

function drawFestival(ctx, state) {
  drawSky(ctx, state, 0);
  ctx.fillStyle = 'rgba(20,36,16,0.55)';
  ctx.fillRect(0, 0, W, H);
  text(ctx, '🌻  HARVEST FESTIVAL  🌻', W / 2, 90, 40, '#ffd94d', 'center');
  text(ctx, 'Twenty days of sun, rain and very muddy boots.', W / 2, 132, 16, '#fff', 'center');
  const grade = state.earned >= 500 ? 'S' : state.earned >= 350 ? 'A' : state.earned >= 200 ? 'B' : 'C';
  text(ctx, grade, W / 2, 220, 90, '#ffd94d', 'center');
  text(ctx, `Coins earned: ${state.earned}   ·   Harvests: ${state.harvests}   ·   Best combo: x${state.bestCombo}`, W / 2, 300, 18, '#fff', 'center');
  const best = Math.max(state.best, state.earned);
  text(ctx, `Best garden yet: ${best} coins`, W / 2, 336, 14, '#cfe3c2', 'center');
  text(ctx, 'Click or press R to plant a new year', W / 2, 392, 16, '#fff', 'center');
}

function drawPlaying(ctx, state, t) {
  drawSky(ctx, state, t);
  for (let i = 0; i < BED_COUNT; i++) drawBed(ctx, state, i, t);
  drawGardener(ctx, state, t);
  drawParticles(ctx, state);
  drawPanel(ctx, state);
  drawBar(ctx, state, t);
  drawHud(ctx, state);
  drawToast(ctx, state);
  if (state.paused) {
    ctx.fillStyle = 'rgba(20,36,16,0.6)';
    ctx.fillRect(0, 0, W, H);
    text(ctx, 'PAUSED', W / 2, 220, 44, '#fff', 'center');
    text(ctx, 'Press P to keep gardening', W / 2, 262, 16, '#cfe3c2', 'center');
  }
}

export function draw(ctx, state, t) {
  ctx.clearRect(0, 0, W, H);
  if (state.screen === 'title') drawTitle(ctx, state, t);
  else if (state.screen === 'dayEnd') drawDayEnd(ctx, state);
  else if (state.screen === 'festival') drawFestival(ctx, state);
  else drawPlaying(ctx, state, t);
}
