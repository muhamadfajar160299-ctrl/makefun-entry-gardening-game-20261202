// Particles and floating texts: water droplets, harvest sparkles,
// coin bursts and the ambient life of the garden (butterflies in
// spring and summer, falling leaves in autumn, snow in winter).

export function newParticles() {
  return { list: [], floats: [], ambient: [] };
}

export function burst(p, x, y, kind, n, rng) {
  for (let i = 0; i < n; i++) {
    p.list.push({
      kind,
      x, y,
      vx: rng.range(-70, 70),
      vy: kind === 'drop' ? rng.range(40, 140) : rng.range(-120, -30),
      life: rng.range(0.4, 0.9),
      max: 0.9,
      size: rng.range(2, 5),
      rot: rng.range(0, Math.PI * 2),
    });
  }
}

export function floatText(p, x, y, text, color) {
  p.floats.push({ x, y, text, color, life: 1.1, max: 1.1 });
}

export function spawnAmbient(p, seasonId, rng) {
  // Keep a gentle drift of seasonal life across the garden.
  if (p.ambient.length > 14) return;
  const kind = seasonId === 'autumn' ? 'leaf' : seasonId === 'winter' ? 'snow' : 'butterfly';
  p.ambient.push({
    kind,
    x: rng.range(-20, 1300),
    y: kind === 'snow' ? -10 : rng.range(20, 200),
    vx: kind === 'butterfly' ? rng.range(-14, 14) : rng.range(-18, -6),
    vy: kind === 'snow' ? rng.range(14, 30) : kind === 'leaf' ? rng.range(16, 34) : rng.range(-8, 8),
    life: rng.range(6, 12),
    size: kind === 'butterfly' ? rng.range(4, 7) : rng.range(3, 6),
    rot: rng.range(0, Math.PI * 2),
    vr: rng.range(-1.5, 1.5),
  });
}

export function updateParticles(p, dt) {
  for (const q of p.list) {
    q.x += q.vx * dt;
    q.y += q.vy * dt;
    if (q.kind === 'drop') q.vy += 260 * dt;
    if (q.kind === 'spark') q.vy += 40 * dt;
    q.rot += q.vr * dt;
    q.life -= dt;
  }
  p.list = p.list.filter((q) => q.life > 0);
  for (const f of p.floats) {
    f.y -= 34 * dt;
    f.life -= dt;
  }
  p.floats = p.floats.filter((f) => f.life > 0);
  for (const a of p.ambient) {
    a.x += a.vx * dt;
    a.y += a.vy * dt;
    a.rot += a.vr * dt;
    a.life -= dt;
  }
  p.ambient = p.ambient.filter((a) => a.life > 0 && a.y < 500);
}
