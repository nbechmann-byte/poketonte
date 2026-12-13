import { DIRS, MULTI_TILE_MAP, PALETTE, TILE_SIZE } from "./config.js?v=9";
import { isSprinklerActive } from "./logic.js?v=9";

export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function rect(ctx, col, x, y, w, h, r = 0) {
  ctx.fillStyle = col;
  if (r > 0 && ctx.roundRect) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fill();
  } else {
    ctx.fillRect(x, y, w, h);
  }
}

export function strokeRect(ctx, col, x, y, w, h, lw = 1, r = 0) {
  ctx.strokeStyle = col;
  ctx.lineWidth = lw;
  if (r > 0 && ctx.roundRect) {
    ctx.beginPath();
    ctx.roundRect(x + 0.5, y + 0.5, w - 1, h - 1, r);
    ctx.stroke();
  } else {
    ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  }
}

export function circle(ctx, col, cx, cy, r, strokeCol = null, lw = 1) {
  ctx.beginPath();
  ctx.arc(cx, cy, Math.max(0.5, r), 0, Math.PI * 2);
  if (col) {
    ctx.fillStyle = col;
    ctx.fill();
  }
  if (strokeCol) {
    ctx.strokeStyle = strokeCol;
    ctx.lineWidth = lw;
    ctx.stroke();
  }
}

export function ellipse(ctx, col, x, y, w, h, strokeCol = null, lw = 1) {
  ctx.beginPath();
  ctx.ellipse(x + w / 2, y + h / 2, Math.max(0.5, w / 2), Math.max(0.5, h / 2), 0, 0, Math.PI * 2);
  if (col) {
    ctx.fillStyle = col;
    ctx.fill();
  }
  if (strokeCol) {
    ctx.strokeStyle = strokeCol;
    ctx.lineWidth = lw;
    ctx.stroke();
  }
}

export function line(ctx, col, x1, y1, x2, y2, lw = 1) {
  ctx.strokeStyle = col;
  ctx.lineWidth = lw;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

export function poly(ctx, fillCol, pts, strokeCol = null, lw = 1) {
  if (!pts.length) return;
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
  if (fillCol) {
    ctx.fillStyle = fillCol;
    ctx.fill();
  }
  if (strokeCol) {
    ctx.strokeStyle = strokeCol;
    ctx.lineWidth = lw;
    ctx.stroke();
  }
}

export function polyline(ctx, col, pts, lw = 2) {
  if (pts.length < 2) return;
  ctx.strokeStyle = col;
  ctx.lineWidth = lw;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.stroke();
}

// --- Particles, Critters, Floating Texts, Shake & Seasons ---

export class Particle {
  constructor(x, y, vx, vy, color, size, life, gravity = 190, spark = false, smoke = false) {
    this.x = x;
    this.y = y;
    this.vx = vx;
    this.vy = vy;
    this.color = color;
    this.size = size;
    this.life = life;
    this.maxLife = life;
    this.gravity = gravity;
    this.spark = spark;
    this.smoke = smoke;
    this.angle = Math.random() * Math.PI * 2;
    this.spin = (Math.random() * 22) - 11;
  }
  update(dt) {
    this.life -= dt;
    this.vy += this.gravity * dt;
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.angle += this.spin * dt;
    if (this.smoke) this.size += 5 * dt;
  }
  draw(ctx) {
    if (this.life <= 0) return;
    const ratio = Math.max(0, this.life / this.maxLife);
    const r = Math.max(2, Math.round(this.size * (this.smoke ? 1 : ratio)));
    const ix = Math.round(this.x);
    const iy = Math.round(this.y);
    if (this.smoke) {
      ctx.save();
      ctx.globalAlpha = ratio * 0.7;
      circle(ctx, this.color, ix, iy, r);
      ctx.restore();
    } else if (this.spark) {
      const dx = Math.cos(this.angle) * (r + 2);
      const dy = Math.sin(this.angle) * (r + 2);
      line(ctx, this.color, ix - dx, iy - dy, ix + dx, iy + dy, 2);
    } else {
      rect(ctx, this.color, ix - r / 2, iy - r / 2, r, r);
    }
  }
}

export class AmbientCritter {
  constructor(kind, x, y, vx = 0, vy = 0, ttl = 3) {
    this.kind = kind;
    this.x = x;
    this.y = y;
    this.vx = vx;
    this.vy = vy;
    this.ttl = ttl;
    this.age = 0;
  }
  update(dt) {
    this.age += dt;
    this.ttl -= dt;
    this.x += this.vx * dt;
    this.y += this.vy * dt;
  }
  draw(ctx) {
    if (this.ttl <= 0) return;
    const ix = Math.round(this.x);
    const iy = Math.round(this.y);
    if (this.kind === "bird") {
      const flap = Math.sin(this.age * 16) * 3;
      line(ctx, "#2c3038", ix - 5, iy - flap, ix, iy, 2);
      line(ctx, "#2c3038", ix, iy, ix + 5, iy - flap, 2);
    } else if (this.kind === "duck") {
      const wob = Math.sin(this.age * 8) * 1.5;
      ellipse(ctx, "#f4d440", ix - 4, iy - 2 + wob, 8, 5);
      circle(ctx, "#409c54", ix + 3, iy - 4 + wob, 2);
    } else if (this.kind === "fish") {
      const tail = Math.sin(this.age * 14) * 2;
      ellipse(ctx, "#f28438", ix - 3, iy - 1, 6, 3);
      line(ctx, "#f28438", ix - 3, iy, ix - 6, iy + tail, 2);
    } else if (this.kind === "squirrel") {
      const hop = Math.abs(Math.sin(this.age * 10)) * 2.5;
      ellipse(ctx, "#9e5626", ix - 3, iy - 2 - hop, 6, 4);
      circle(ctx, "#b8682e", ix - 4, iy - 4 - hop, 2.5);
    } else if (this.kind === "mole") {
      const pop = Math.min(1, Math.min(this.age * 4, this.ttl * 4));
      const h = Math.max(2, Math.round(5 * pop));
      ellipse(ctx, "#5c4434", ix - 4, iy - h, 8, h);
      rect(ctx, "#e09898", ix - 1, iy - h, 2, 2);
    }
  }
}

export class FloatingText {
  constructor(x, y, text, color = "#fffadc", life = 0.85) {
    this.x = x;
    this.y = y;
    this.text = text;
    this.color = color;
    this.life = life;
    this.maxLife = life;
  }
  update(dt) {
    this.life -= dt;
    this.y -= 26 * dt;
  }
  draw(ctx) {
    if (this.life <= 0) return;
    ctx.save();
    ctx.globalAlpha = Math.min(1, (this.life / this.maxLife) * 1.45);
    ctx.font = "bold 11px Consolas, monospace";
    ctx.textAlign = "center";
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#141c14";
    ctx.strokeText(this.text, Math.round(this.x), Math.round(this.y));
    ctx.fillStyle = this.color;
    ctx.fillText(this.text, Math.round(this.x), Math.round(this.y));
    ctx.restore();
  }
}

export class ScreenShake {
  constructor() {
    this.intensity = 0;
    this.duration = 0;
    this.timer = 0;
  }
  trigger(intensity = 4, duration = 0.18) {
    this.intensity = Math.max(this.intensity, intensity);
    this.duration = Math.max(this.duration, duration);
    this.timer = Math.max(this.timer, duration);
  }
  update(dt) {
    if (this.timer > 0) {
      this.timer = Math.max(0, this.timer - dt);
      if (this.timer <= 0) {
        this.intensity = 0;
        this.duration = 0;
      }
    }
  }
  getOffset() {
    if (this.timer <= 0 || this.duration <= 0) return [0, 0];
    const mag = this.intensity * (this.timer / this.duration);
    return [
      Math.round((Math.random() * 2 - 1) * mag),
      Math.round((Math.random() * 2 - 1) * mag),
    ];
  }
}

export const SEASONS = [
  { name: "Printemps", wash: "rgba(180,245,200,0.04)", moteColors: ["#ffe8f0", "#fff8c4", "#dcfcd2"], moteCount: 10, lanternStrength: 0.45, isNight: false },
  { name: "Été", wash: "rgba(255,244,180,0.05)", moteColors: ["#fffac8", "#f8f0a8"], moteCount: 8, lanternStrength: 0.55, isNight: false },
  { name: "Fin d'après-midi", wash: "rgba(244,168,86,0.09)", moteColors: ["#ffe084", "#fcc068"], moteCount: 10, lanternStrength: 1.0, isNight: false },
  { name: "Automne", wash: "rgba(218,134,62,0.08)", moteColors: ["#e0762c", "#f2b038", "#b05426"], moteCount: 14, lanternStrength: 0.85, isNight: false },
];

export const NIGHT_SEASON = {
  name: "Crépuscule / Nuit",
  wash: "rgba(14,22,56,0.34)",
  moteColors: ["#ffe87c", "#c8f8ff", "#fff4b0"],
  moteCount: 14,
  lanternStrength: 1.65,
  isNight: true,
};

export function getLevelSeason(levelIdx, forceNight = false) {
  if (forceNight || (levelIdx >= 0 && (levelIdx + 1) % 7 === 0)) return NIGHT_SEASON;
  return SEASONS[Math.floor(Math.max(0, levelIdx) / 2) % SEASONS.length];
}

export class SeasonAmbience {
  constructor(spec, w, h) {
    this.spec = spec;
    this.w = w;
    this.h = h;
    this.motes = Array.from({ length: spec.moteCount }, () => this._makeMote(true));
  }
  _makeMote(randX) {
    const aut = this.spec.name === "Automne";
    const cols = this.spec.moteColors;
    return {
      x: randX ? Math.random() * this.w : -Math.random() * 16,
      y: Math.random() * this.h,
      vx: aut ? 12 + Math.random() * 14 : 6 + Math.random() * 9,
      vy: aut ? 4 + Math.random() * 7 : -3 + Math.random() * 8,
      phase: Math.random() * Math.PI * 2,
      size: aut ? 3 : 2,
      color: cols[Math.floor(Math.random() * cols.length)],
    };
  }
  update(dt) {
    for (const m of this.motes) {
      m.phase += dt * 2.4;
      m.x += m.vx * dt;
      m.y += (m.vy + Math.sin(m.phase) * 6) * dt;
      if (m.x > this.w + 12 || m.y > this.h + 12 || m.y < -12) {
        Object.assign(m, this._makeMote(false));
      }
    }
  }
  draw(ctx) {
    rect(ctx, this.spec.wash, 0, 0, this.w, this.h);
    const aut = this.spec.name === "Automne";
    for (const m of this.motes) {
      if (aut) ellipse(ctx, m.color, m.x, m.y, 5, 3);
      else circle(ctx, m.color, m.x, m.y, m.size);
    }
  }
}

export function spawnMowerSmoke(particles, px, py, facing) {
  const [dx, dy] = DIRS[facing];
  particles.push(
    new Particle(
      px - dx * 6 + (Math.random() * 6 - 3),
      py - dy * 6 - 4 + (Math.random() * 4 - 2),
      Math.random() * 20 - 10,
      -12 - Math.random() * 12,
      PALETTE.smoke_col,
      3,
      0.32 + Math.random() * 0.2,
      -18,
      false,
      true
    )
  );
}

export function spawnCutAnimation(particles, tx, ty, kind, dirVec = [0, 0]) {
  const cx = tx * TILE_SIZE + TILE_SIZE * 0.5;
  const cy = ty * TILE_SIZE + TILE_SIZE * 0.5;
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const burst = (n, cols, size, minS, maxS, grav, spark = false, baseAng = null) => {
    for (let i = 0; i < n; i++) {
      const ang =
        baseAng !== null
          ? baseAng + (Math.random() * 1.1 - 0.55)
          : Math.random() * Math.PI * 2;
      const spd = minS + Math.random() * (maxS - minS);
      particles.push(
        new Particle(
          cx + (Math.random() * 10 - 5),
          cy + (Math.random() * 8 - 4),
          Math.cos(ang) * spd,
          Math.sin(ang) * spd - 18,
          pick(cols),
          size,
          0.26 + Math.random() * 0.28,
          grav,
          spark
        )
      );
    }
  };

  if (kind === "V" || kind === "G") {
    const cols =
      kind === "V"
        ? [PALETTE.very_tall_hi, PALETTE.very_tall_mid, PALETTE.very_tall_dark]
        : [PALETTE.tall_blade_hi, PALETTE.tall_blade_mid, PALETTE.tall_blade_dark];
    burst(11, cols, 5, 35, 95, 220);
  } else if ("UuHh".includes(kind)) {
    burst(11, [PALETTE.bush_hi, PALETTE.bush_mid, PALETTE.hedge_hi], 5, 30, 85, 210);
  } else if (kind === "T") {
    burst(13, [PALETTE.log_wood, PALETTE.log_end, PALETTE.dead_bark], 6, 35, 105, 200);
    burst(6, ["#ffec80"], 4, 55, 120, 90, true);
  } else if (kind === "D") {
    burst(8, [PALETTE.log_wood, PALETTE.log_end], 4, 25, 75, 190);
  } else if (kind === "R") {
    burst(9, [PALETTE.bramble_stem, PALETTE.bramble_berry, PALETTE.bramble_thorn], 5, 25, 75, 200);
    burst(5, ["#ffec80"], 4, 50, 110, 90, true);
  } else if (kind === "L") {
    const ba = dirVec[0] || dirVec[1] ? Math.atan2(dirVec[1], dirVec[0]) : -Math.PI / 2;
    burst(11, [PALETTE.leaf_a, PALETTE.leaf_b, PALETTE.leaf_c], 5, 55, 130, 95, false, ba);
  } else if (kind === "F" || kind === "f") {
    burst(13, [PALETTE.flower_red, PALETTE.flower_yellow, PALETTE.flower_pink, PALETTE.flower_core], 5, 30, 95, 140);
  } else if (kind === "W" || kind === "S") {
    burst(9, [PALETTE.tall_blade_mid, PALETTE.leaf_b, PALETTE.log_wood], 4, 30, 80, 180);
  } else if (kind === "E") {
    burst(12, [PALETTE.fuel_cap, PALETTE.fuel_can_red, "#fff094"], 4, 40, 105, 90, true);
  } else if (kind === "I") {
    burst(14, [PALETTE.sprinkler_spray, PALETTE.water_blue, "#e8fbff"], 4, 45, 115, 160, false);
  }
}

// --- Tile Renderers ---

export function drawPathTile(ctx, tx, ty) {
  const x = tx * TILE_SIZE;
  const y = ty * TILE_SIZE;
  rect(ctx, PALETTE.path_base, x, y, TILE_SIZE, TILE_SIZE);
  const rng = makeRng((tx * 73856093) ^ (ty * 19349663));
  for (let i = 0; i < 3; i++) {
    const px = x + 4 + Math.floor(rng() * (TILE_SIZE - 9));
    const py = y + 4 + Math.floor(rng() * (TILE_SIZE - 9));
    rect(ctx, rng() > 0.5 ? PALETTE.path_light : PALETTE.path_shadow, px, py, 3, 2);
  }
}

export function drawLawnBaseTile(ctx, tx, ty) {
  const x = tx * TILE_SIZE;
  const y = ty * TILE_SIZE;
  rect(ctx, (tx + ty) % 2 === 0 ? PALETTE.mowed_bg : PALETTE.mowed_bg_alt, x, y, TILE_SIZE, TILE_SIZE);
  const rng = makeRng((tx * 92837111) ^ (ty * 689287499));
  for (let i = 0; i < 3; i++) {
    const px = x + 3 + Math.floor(rng() * (TILE_SIZE - 7));
    const py = y + 3 + Math.floor(rng() * (TILE_SIZE - 7));
    rect(ctx, rng() > 0.5 ? PALETTE.mowed_blade_hi : PALETTE.mowed_blade_dark, px, py, 2, 2);
  }
}

export function getBorderNeighbors(grid, tx, ty) {
  const isB = (c) => c === "#" || c === "0";
  const up = ty > 0 && tx < grid[ty - 1].length && isB(grid[ty - 1][tx]);
  const down = ty + 1 < grid.length && tx < grid[ty + 1].length && isB(grid[ty + 1][tx]);
  const left = tx > 0 && isB(grid[ty][tx - 1]);
  const right = tx + 1 < grid[ty].length && isB(grid[ty][tx + 1]);
  return [up, down, left, right];
}

function drawAlleyTile(ctx, tx, ty) {
  const x = tx * TILE_SIZE, y = ty * TILE_SIZE;
  rect(ctx, PALETTE.path_base, x, y, TILE_SIZE, TILE_SIZE);
  rect(ctx, PALETTE.alley_stone, x + 2, y + 4, 13, 10, 2);
  rect(ctx, PALETTE.alley_stone, x + 17, y + 6, 13, 9, 2);
  rect(ctx, PALETTE.alley_stone, x + 4, y + 17, 12, 11, 2);
  rect(ctx, PALETTE.alley_stone, x + 18, y + 18, 12, 10, 2);
  line(ctx, PALETTE.alley_hi, x + 3, y + 5, x + 13, y + 5, 1);
  line(ctx, PALETTE.alley_hi, x + 19, y + 19, x + 28, y + 19, 1);
}

function drawGravelTile(ctx, tx, ty) {
  const x = tx * TILE_SIZE, y = ty * TILE_SIZE;
  rect(ctx, PALETTE.path_base, x, y, TILE_SIZE, TILE_SIZE);
  for (const [gx, gy, col] of [
    [6, 7, PALETTE.gravel_a], [14, 10, PALETTE.gravel_b], [23, 8, PALETTE.gravel_a],
    [9, 18, PALETTE.gravel_b], [19, 16, PALETTE.gravel_a], [25, 22, PALETTE.gravel_b], [13, 25, PALETTE.gravel_a],
  ]) rect(ctx, col, x + gx, y + gy, 3, 2);
}

function drawSteppingWoodTile(ctx, tx, ty) {
  const x = tx * TILE_SIZE, y = ty * TILE_SIZE;
  drawLawnBaseTile(ctx, tx, ty);
  ellipse(ctx, PALETTE.wood_dark, x + 6, y + 7, 20, 18);
  ellipse(ctx, PALETTE.stepping_wood, x + 7, y + 8, 18, 16);
  ellipse(ctx, null, x + 10, y + 11, 12, 10, PALETTE.wood_hi, 1);
}

function drawLightSlabTile(ctx, tx, ty) {
  const x = tx * TILE_SIZE, y = ty * TILE_SIZE;
  rect(ctx, PALETTE.path_base, x, y, TILE_SIZE, TILE_SIZE);
  rect(ctx, PALETTE.slab_light, x + 3, y + 3, 12, 12, 1);
  rect(ctx, PALETTE.slab_light, x + 17, y + 3, 12, 12, 1);
  rect(ctx, PALETTE.slab_light, x + 3, y + 17, 12, 12, 1);
  rect(ctx, PALETTE.slab_light, x + 17, y + 17, 12, 12, 1);
}

function drawLowWallTile(ctx, tx, ty, neighbors) {
  const x = tx * TILE_SIZE, y = ty * TILE_SIZE;
  drawLawnBaseTile(ctx, tx, ty);
  let [up, down, left, right] = neighbors || [false, false, true, true];
  if (!up && !down && !left && !right) left = right = true;

  if (up || down) {
    const topY = up ? y : y + 10;
    const botY = down ? y + TILE_SIZE : y + 26;
    rect(ctx, PALETTE.frame_dark, x + 9, topY, 14, botY - topY, 1);
    rect(ctx, PALETTE.low_wall, x + 11, topY, 10, botY - topY);
    line(ctx, PALETTE.alley_hi, x + 11.5, topY, x + 11.5, botY - 1, 2);
  }
  if (left || right) {
    const lx = left ? x : x + 9;
    const rx = right ? x + TILE_SIZE : x + 23;
    rect(ctx, PALETTE.frame_dark, lx, y + 10, rx - lx, 16, 1);
    rect(ctx, PALETTE.low_wall, lx, y + 12, rx - lx, 12);
    line(ctx, PALETTE.alley_hi, lx, y + 12.5, rx - 1, y + 12.5, 2);
  }
  if ((up || down) && (left || right)) {
    rect(ctx, PALETTE.frame_dark, x + 8, y + 9, 16, 17, 2);
    rect(ctx, PALETTE.alley_stone, x + 10, y + 11, 12, 13, 1);
    line(ctx, PALETTE.alley_hi, x + 11, y + 12, x + 20, y + 12, 2);
  } else if (left && right) {
    line(ctx, PALETTE.frame_dark, x + 16, y + 12, x + 16, y + 23, 1);
  } else if (up && down) {
    line(ctx, PALETTE.frame_dark, x + 11, y + 16, x + 20, y + 16, 1);
  }
}

function drawFenceTile(ctx, tx, ty, neighbors) {
  const x = tx * TILE_SIZE, y = ty * TILE_SIZE;
  drawLawnBaseTile(ctx, tx, ty);
  let [up, down, left, right] = neighbors || [false, false, true, true];
  if (!up && !down && !left && !right) left = right = true;

  if (up || down) {
    const topY = up ? y : y + 12;
    const botY = down ? y + TILE_SIZE : y + 22;
    for (const rx of [11, 18]) {
      rect(ctx, PALETTE.wood_dark, x + rx - 1, topY, 5, botY - topY);
      rect(ctx, PALETTE.wood_rail, x + rx, topY, 3, botY - topY);
      line(ctx, PALETTE.wood_hi, x + rx + 0.5, topY, x + rx + 0.5, botY - 1, 1);
    }
  }
  if (left || right) {
    const lx = left ? x : x + 12;
    const rx = right ? x + TILE_SIZE : x + 20;
    for (const ry of [11, 20]) {
      rect(ctx, PALETTE.wood_dark, lx, y + ry - 1, rx - lx, 6);
      rect(ctx, PALETTE.wood_rail, lx, y + ry, rx - lx, 4);
      line(ctx, PALETTE.wood_hi, lx, y + ry + 0.5, rx - 1, y + ry + 0.5, 1);
    }
  }
  const postXs = left && right && !(up || down) ? [4, 21] : [12];
  for (const px of postXs) {
    rect(ctx, PALETTE.wood_dark, x + px - 1, y + 4, 9, 25, 2);
    rect(ctx, PALETTE.wood_post, x + px, y + 5, 7, 23, 2);
    rect(ctx, PALETTE.wood_hi, x + px + 1, y + 6, 5, 3);
  }
}

function drawShedTile(ctx, tx, ty) {
  const x = tx * TILE_SIZE, y = ty * TILE_SIZE;
  drawLawnBaseTile(ctx, tx, ty);
  rect(ctx, PALETTE.frame_dark, x + 4, y + 13, 24, 16, 2);
  rect(ctx, PALETTE.shed_wall, x + 5, y + 14, 22, 14, 1);
  for (const ly of [18, 22, 26]) line(ctx, PALETTE.wood_dark, x + 5, y + ly, x + 26, y + ly, 1);
  poly(ctx, PALETTE.shed_roof, [[x + 2, y + 15], [x + 16, y + 4], [x + 30, y + 15]], PALETTE.frame_dark, 2);
  line(ctx, PALETTE.wood_hi, x + 5, y + 14, x + 16, y + 6, 1);
  rect(ctx, PALETTE.wood_dark, x + 14, y + 19, 8, 9);
  rect(ctx, PALETTE.wood_rail, x + 15, y + 20, 6, 8);
  circle(ctx, PALETTE.flower_yellow, x + 19, y + 24, 1);
  rect(ctx, PALETTE.house_window, x + 7, y + 17, 5, 5);
  strokeRect(ctx, PALETTE.frame_dark, x + 7, y + 17, 5, 5, 1);
}

function drawGreenhouseTile(ctx, tx, ty) {
  const x = tx * TILE_SIZE, y = ty * TILE_SIZE;
  drawLawnBaseTile(ctx, tx, ty);
  rect(ctx, PALETTE.frame_dark, x + 4, y + 11, 24, 18, 2);
  rect(ctx, "#84c6ce", x + 5, y + 12, 22, 16);
  for (const pxC of [10, 16, 22]) {
    circle(ctx, PALETTE.bush_mid, x + pxC, y + 22, 3);
    circle(ctx, PALETTE.flower_red, x + pxC, y + 22, 1);
  }
  rect(ctx, "#985644", x + 5, y + 25, 22, 3);
  const roof = [[x + 3, y + 12], [x + 16, y + 3], [x + 29, y + 12]];
  poly(ctx, PALETTE.greenhouse_glass, roof);
  line(ctx, "#f0fcff", x + 9, y + 11, x + 15, y + 6, 2);
  line(ctx, "#f0fcff", x + 7, y + 20, x + 13, y + 14, 2);
  for (const vx of [11, 16, 21]) line(ctx, "#e8f4f6", x + vx, y + 12, x + vx, y + 25, 1);
  line(ctx, "#e8f4f6", x + 5, y + 18, x + 26, y + 18, 1);
  line(ctx, "#e8f4f6", x + 16, y + 4, x + 16, y + 12, 1);
  poly(ctx, null, roof, PALETTE.frame_dark, 2);
}

function drawFountainTile(ctx, tx, ty, animTime) {
  const x = tx * TILE_SIZE, y = ty * TILE_SIZE;
  drawLawnBaseTile(ctx, tx, ty);
  ellipse(ctx, PALETTE.frame_dark, x + 2, y + 13, 28, 17);
  ellipse(ctx, PALETTE.fountain_stone, x + 3, y + 14, 26, 15);
  ellipse(ctx, null, x + 5, y + 15, 22, 12, PALETTE.alley_hi, 1);
  ellipse(ctx, "#2c84c6", x + 6, y + 16, 20, 10);
  const rip = Math.abs(Math.sin(animTime * 4.5 + tx + ty)) * 2;
  ellipse(ctx, null, x + 9 - rip, y + 18, 14 + rip * 2, 6, PALETTE.water_hi, 1);
  rect(ctx, PALETTE.frame_dark, x + 13, y + 10, 6, 11);
  rect(ctx, PALETTE.alley_hi, x + 14, y + 11, 4, 9);
  ellipse(ctx, PALETTE.fountain_stone, x + 10, y + 10, 12, 5, PALETTE.frame_dark, 1);
  const spray = Math.sin(animTime * 7.5 + tx + ty);
  const jetH = 4 + Math.abs(spray) * 3;
  line(ctx, PALETTE.water_hi, x + 16, y + 11, x + 16, y + 7 - jetH / 2, 2);
  ctx.strokeStyle = PALETTE.water_hi;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x + 12.5, y + 11 - jetH / 4, 4.5, Math.PI, Math.PI * 1.9);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + 19.5, y + 11 - jetH / 4, 4.5, Math.PI * 1.1, Math.PI * 2);
  ctx.stroke();
  const dy = y + 18 + (spray > 0 ? 1 : 0);
  circle(ctx, "#ecfaff", x + 9, dy, 1.2);
  circle(ctx, "#ecfaff", x + 23, dy, 1.2);
}

function drawStonesTile(ctx, tx, ty) {
  const x = tx * TILE_SIZE, y = ty * TILE_SIZE;
  drawLawnBaseTile(ctx, tx, ty);
  for (const [rx, ry, rw, rh, col] of [
    [4, 14, 14, 11, PALETTE.stone_gray],
    [14, 10, 14, 11, PALETTE.fountain_stone],
    [11, 19, 12, 8, PALETTE.stone_gray],
  ]) {
    ellipse(ctx, PALETTE.frame_dark, x + rx - 1, y + ry - 1, rw + 2, rh + 2);
    ellipse(ctx, col, x + rx, y + ry, rw, rh);
    ellipse(ctx, PALETTE.alley_hi, x + rx + 2, y + ry + 1, Math.max(3, rw - 6), 3);
  }
  circle(ctx, PALETTE.bush_mid, x + 15, y + 20, 2);
}

function drawPebblesTile(ctx, tx, ty) {
  const x = tx * TILE_SIZE, y = ty * TILE_SIZE;
  drawLawnBaseTile(ctx, tx, ty);
  for (const [px, py, wp, hp] of [[6, 12, 6, 4], [15, 10, 7, 4], [11, 19, 6, 4], [20, 18, 6, 4]]) {
    ellipse(ctx, PALETTE.stone_gray, x + px, y + py, wp, hp);
    ellipse(ctx, PALETTE.alley_hi, x + px + 1, y + py, Math.max(2, wp - 3), 2);
  }
}

function drawPoolTile(ctx, tx, ty, animTime) {
  const x = tx * TILE_SIZE, y = ty * TILE_SIZE;
  rect(ctx, PALETTE.frame_light, x, y, TILE_SIZE, TILE_SIZE);
  rect(ctx, PALETTE.water_blue, x + 3, y + 3, TILE_SIZE - 6, TILE_SIZE - 6, 2);
  const w = Math.sin(animTime * 3.2 + tx + ty) * 3;
  line(ctx, PALETTE.water_hi, x + 7 + w, y + 12, x + 18 + w, y + 12, 2);
  line(ctx, PALETTE.water_hi, x + 12 - w, y + 21, x + 24 - w, y + 21, 2);
}

function drawPondTile(ctx, tx, ty, animTime) {
  const x = tx * TILE_SIZE, y = ty * TILE_SIZE;
  drawLawnBaseTile(ctx, tx, ty);
  ellipse(ctx, PALETTE.frame_dark, x + 2, y + 6, 28, 20);
  ellipse(ctx, PALETTE.fountain_stone, x + 3, y + 7, 26, 18);
  ellipse(ctx, PALETTE.pond_water, x + 5, y + 9, 22, 14);
  const rip = Math.sin(animTime * 2.8 + tx * 0.7 + ty) * 2;
  line(ctx, PALETTE.water_hi, x + 13 + rip, y + 16, x + 22 + rip, y + 16, 1);
  circle(ctx, PALETTE.flower_stem, x + 11, y + 14, 4);
  circle(ctx, PALETTE.flower_pink, x + 10, y + 13, 2);
}

function drawSpaBasinTile(ctx, tx, ty, animTime) {
  const x = tx * TILE_SIZE, y = ty * TILE_SIZE;
  drawLawnBaseTile(ctx, tx, ty);
  circle(ctx, PALETTE.fountain_stone, x + 16, y + 16, 12);
  circle(ctx, PALETTE.water_blue, x + 16, y + 16, 9);
  const bub = Math.abs(Math.sin(animTime * 4.5 + tx + ty)) * 2;
  circle(ctx, PALETTE.water_hi, x + 14, y + 14 - bub, 2);
}

function drawDeckTile(ctx, tx, ty) {
  const x = tx * TILE_SIZE, y = ty * TILE_SIZE;
  rect(ctx, PALETTE.deck_plank, x, y, TILE_SIZE, TILE_SIZE);
  for (let py = 4; py < TILE_SIZE; py += 6) {
    line(ctx, PALETTE.wood_dark, x, y + py, x + TILE_SIZE, y + py, 1);
    line(ctx, PALETTE.wood_hi, x, y + py + 1, x + TILE_SIZE, y + py + 1, 1);
  }
}

function drawPlaygroundTile(ctx, tx, ty, animTime) {
  const x = tx * TILE_SIZE, y = ty * TILE_SIZE;
  drawLawnBaseTile(ctx, tx, ty);
  rect(ctx, PALETTE.wood_post, x + 2, y + 20, 28, 10, 3);
  rect(ctx, PALETTE.sand_pit, x + 4, y + 21, 24, 8, 2);
  line(ctx, PALETTE.frame_dark, x + 4, y + 27, x + 9, y + 5, 4);
  line(ctx, PALETTE.play_metal, x + 4, y + 27, x + 9, y + 5, 2);
  line(ctx, PALETTE.frame_dark, x + 24, y + 27, x + 19, y + 5, 4);
  line(ctx, PALETTE.play_metal, x + 24, y + 27, x + 19, y + 5, 2);
  line(ctx, PALETTE.frame_dark, x + 7, y + 5, x + 21, y + 5, 4);
  line(ctx, PALETTE.play_metal, x + 7, y + 5, x + 21, y + 5, 2);
  const sw = Math.sin(animTime * 4.2 + tx) * 3;
  line(ctx, PALETTE.frame_dark, x + 12, y + 6, x + 12 + sw, y + 18, 1);
  line(ctx, PALETTE.frame_dark, x + 16, y + 6, x + 16 + sw, y + 18, 1);
  rect(ctx, "#3080d4", x + 10 + sw, y + 18, 8, 3, 1);
  poly(ctx, PALETTE.slide_yellow, [[x + 21, y + 11], [x + 25, y + 11], [x + 29, y + 26], [x + 24, y + 26]], PALETTE.frame_dark, 1);
}

function drawBenchTile(ctx, tx, ty) {
  const x = tx * TILE_SIZE, y = ty * TILE_SIZE;
  drawLawnBaseTile(ctx, tx, ty);
  for (const lx of [6, 23]) rect(ctx, PALETTE.frame_dark, x + lx, y + 13, 3, 15, 1);
  for (const [ry, col] of [[12, PALETTE.wood_post], [16, PALETTE.wood_rail], [20, PALETTE.wood_hi]]) {
    rect(ctx, PALETTE.frame_dark, x + 4, y + ry - 1, 24, 5, 1);
    rect(ctx, col, x + 5, y + ry, 22, 3, 1);
  }
}

function drawBbqTile(ctx, tx, ty, animTime) {
  const x = tx * TILE_SIZE, y = ty * TILE_SIZE;
  drawLawnBaseTile(ctx, tx, ty);
  line(ctx, PALETTE.frame_dark, x + 10, y + 19, x + 8, y + 28, 2);
  line(ctx, PALETTE.frame_dark, x + 22, y + 19, x + 24, y + 28, 2);
  line(ctx, PALETTE.frame_dark, x + 16, y + 20, x + 16, y + 28, 2);
  circle(ctx, PALETTE.frame_dark, x + 24, y + 28, 2);
  line(ctx, PALETTE.alley_stone, x + 10, y + 25, x + 22, y + 25, 1);
  ellipse(ctx, PALETTE.frame_dark, x + 4, y + 10, 24, 13);
  ellipse(ctx, PALETTE.bbq_iron, x + 5, y + 11, 22, 11);
  const glow = Math.abs(Math.sin(animTime * 7 + tx)) * 2;
  ellipse(ctx, PALETTE.ember_red, x + 9, y + 12, 14, 6);
  circle(ctx, PALETTE.flower_yellow, x + 16, y + 14, 2 + glow * 0.5);
  for (let gx = 9; gx < 24; gx += 4) line(ctx, "#bac2ca", x + gx, y + 11, x + gx, y + 19, 1);
  rect(ctx, "#c04a2e", x + 11, y + 13, 5, 3, 1);
  for (let k = 0; k < 2; k++) {
    const t = (animTime * 0.95 + k * 0.5 + tx * 0.2) % 1;
    circle(ctx, PALETTE.smoke_col, x + 16 + Math.sin(t * Math.PI * 2) * 3, y + 10 - t * 9, Math.max(1, 3 - t * 2));
  }
}

function drawVeggiePatchTile(ctx, tx, ty) {
  const x = tx * TILE_SIZE, y = ty * TILE_SIZE;
  drawLawnBaseTile(ctx, tx, ty);
  rect(ctx, PALETTE.wood_dark, x + 2, y + 3, 28, 26, 2);
  rect(ctx, PALETTE.wood_rail, x + 3, y + 4, 26, 24, 1);
  rect(ctx, PALETTE.veggie_soil, x + 5, y + 6, 22, 20);
  line(ctx, PALETTE.wood_dark, x + 6, y + 13, x + 25, y + 13, 2);
  line(ctx, PALETTE.wood_dark, x + 6, y + 22, x + 25, y + 22, 2);
  for (const cx of [9, 16, 23]) {
    circle(ctx, PALETTE.bush_dark, x + cx, y + 11, 3);
    circle(ctx, PALETTE.tall_blade_hi, x + cx - 1, y + 10, 2);
  }
  for (const cx of [10, 21]) {
    poly(ctx, "#ec8022", [[x + cx - 2, y + 20], [x + cx + 2, y + 20], [x + cx, y + 24]]);
    line(ctx, PALETTE.flower_stem, x + cx, y + 20, x + cx, y + 16, 2);
  }
  circle(ctx, PALETTE.flower_stem, x + 16, y + 19, 3);
  circle(ctx, PALETTE.flower_red, x + 16, y + 19, 2);
}

function drawLanternTile(ctx, tx, ty, animTime) {
  const x = tx * TILE_SIZE, y = ty * TILE_SIZE;
  drawLawnBaseTile(ctx, tx, ty);
  ellipse(ctx, PALETTE.frame_dark, x + 10, y + 25, 12, 5);
  rect(ctx, PALETTE.frame_dark, x + 14, y + 13, 4, 15);
  line(ctx, "#545c62", x + 15.5, y + 14, x + 15.5, y + 26, 1);
  rect(ctx, PALETTE.frame_dark, x + 12, y + 14, 8, 2);
  const housing = [[x + 11, y + 7], [x + 21, y + 7], [x + 19, y + 14], [x + 13, y + 14]];
  poly(ctx, PALETTE.lantern_glow, housing);
  const flicker = Math.sin(animTime * 9 + tx * 2 + ty) > 0 ? 1 : 0;
  circle(ctx, "#fffad2", x + 16, y + 10, 2 + flicker);
  poly(ctx, null, housing, PALETTE.frame_dark, 1);
  line(ctx, PALETTE.frame_dark, x + 16, y + 7, x + 16, y + 14, 1);
  poly(ctx, PALETTE.frame_dark, [[x + 9, y + 7], [x + 16, y + 2], [x + 23, y + 7]]);
  line(ctx, "#5c666c", x + 11, y + 6, x + 16, y + 3, 1);
}

function drawVeryTallGrassTile(ctx, tx, ty, animTime) {
  const x = tx * TILE_SIZE, y = ty * TILE_SIZE;
  rect(ctx, PALETTE.very_tall_bg, x, y, TILE_SIZE, TILE_SIZE);
  const sway = Math.sin(animTime * 3.8 + tx * 0.9 + ty * 0.6) * 3.6;
  for (const [bxOff, h] of [[4, 21], [10, 24], [16, 25], [22, 23], [28, 20]]) {
    const bx = x + bxOff, by = y + 30;
    const topX = bx + sway, topY = by - h;
    line(ctx, PALETTE.very_tall_dark, bx, by, topX, topY, 4);
    line(ctx, PALETTE.very_tall_mid, bx, by - 2, topX, topY + 1, 2);
    line(ctx, PALETTE.very_tall_hi, topX, topY, topX + 1, topY + 3, 1);
  }
}

export function drawBinTile(ctx, tx, ty) {
  const x = tx * TILE_SIZE, y = ty * TILE_SIZE;
  drawLawnBaseTile(ctx, tx, ty);
  circle(ctx, PALETTE.frame_dark, x + 8, y + 27, 3);
  circle(ctx, PALETTE.alley_stone, x + 8, y + 27, 1);
  poly(ctx, PALETTE.bin_body, [[x + 8, y + 10], [x + 24, y + 10], [x + 23, y + 28], [x + 9, y + 28]], PALETTE.frame_dark, 2);
  for (const rx of [12, 16, 20]) line(ctx, PALETTE.bin_lid, x + rx, y + 13, x + rx, y + 25, 1);
  circle(ctx, PALETTE.bin_rim, x + 16, y + 19, 3);
  circle(ctx, PALETTE.bin_body, x + 16, y + 19, 1);
  rect(ctx, PALETTE.frame_dark, x + 5, y + 6, 22, 6, 2);
  rect(ctx, PALETTE.bin_lid, x + 6, y + 7, 20, 4, 1);
  line(ctx, PALETTE.bin_rim, x + 7, y + 8, x + 24, y + 8, 1);
  rect(ctx, PALETTE.frame_dark, x + 12, y + 4, 8, 3, 1);
}

function drawWoodStorageTile(ctx, tx, ty) {
  const x = tx * TILE_SIZE, y = ty * TILE_SIZE;
  drawLawnBaseTile(ctx, tx, ty);
  rect(ctx, PALETTE.wood_dark, x + 2, y + 24, 28, 5, 1);
  rect(ctx, PALETTE.storage_base, x + 3, y + 25, 26, 3);
  for (const p of [3, 25]) {
    rect(ctx, PALETTE.wood_dark, x + p, y + 7, 4, 21);
    rect(ctx, PALETTE.wood_post, x + p + 1, y + 8, 2, 19);
  }
  for (const [ly, lx0, lw] of [[21, 7, 18], [16, 8, 16], [12, 10, 12]]) {
    rect(ctx, PALETTE.frame_dark, x + lx0 - 1, y + ly - 2, lw + 2, 5, 2);
    rect(ctx, PALETTE.log_wood, x + lx0, y + ly - 1, lw, 3, 1);
    circle(ctx, PALETTE.log_end, x + lx0 + lw - 1, y + ly, 2);
  }
  poly(ctx, PALETTE.shed_roof, [[x + 1, y + 9], [x + 16, y + 3], [x + 31, y + 9]], PALETTE.frame_dark, 1);
}

function drawBushTile(ctx, tx, ty, animTime, trimmed) {
  const x = tx * TILE_SIZE, y = ty * TILE_SIZE;
  drawLawnBaseTile(ctx, tx, ty);
  const sw = Math.sin(animTime * 2.7 + tx + ty) * 1.4;
  if (!trimmed) {
    circle(ctx, PALETTE.bush_dark, x + 16 + sw, y + 17, 12);
    circle(ctx, PALETTE.bush_dark, x + 8 + sw, y + 19, 7);
    circle(ctx, PALETTE.bush_dark, x + 24 + sw, y + 18, 7);
    circle(ctx, PALETTE.bush_mid, x + 11 + sw, y + 16, 7);
    circle(ctx, PALETTE.bush_mid, x + 21 + sw, y + 16, 7);
    circle(ctx, PALETTE.bush_hi, x + 14 + sw, y + 12, 5);
    for (const [ox, oy] of [[-8, -5], [7, -7], [-5, 7], [8, 5], [1, -9]]) {
      line(ctx, PALETTE.bush_hi, x + 16 + sw, y + 16, x + 16 + sw + ox, y + 16 + oy, 2);
    }
  } else {
    ellipse(ctx, PALETTE.bush_dark, x + 6, y + 15, 20, 12);
    ellipse(ctx, PALETTE.bush_mid, x + 7, y + 16, 18, 9);
    line(ctx, PALETTE.bush_hi, x + 9, y + 17, x + 23, y + 17, 2);
  }
}

function drawHedgeTile(ctx, tx, ty, animTime, trimmed) {
  const x = tx * TILE_SIZE, y = ty * TILE_SIZE;
  drawLawnBaseTile(ctx, tx, ty);
  const sw = Math.sin(animTime * 2.3 + tx * 0.6 + ty) * 1.2;
  if (!trimmed) {
    rect(ctx, PALETTE.hedge_dark, x + 1, y + 6 + sw, TILE_SIZE - 2, 23, 2);
    rect(ctx, PALETTE.hedge_mid, x + 3, y + 8 + sw, TILE_SIZE - 6, 18, 2);
    for (const [bx, by] of [[4, 5], [10, 4], [17, 5], [24, 4], [28, 7], [3, 25], [14, 27], [26, 25]]) {
      circle(ctx, PALETTE.hedge_hi, x + bx + sw, y + by, 3);
    }
    rect(ctx, PALETTE.hedge_hi, x + 5, y + 10 + sw, TILE_SIZE - 10, 4);
  } else {
    rect(ctx, PALETTE.hedge_dark, x + 3, y + 13, TILE_SIZE - 6, 14, 2);
    rect(ctx, PALETTE.hedge_mid, x + 4, y + 14, TILE_SIZE - 8, 11, 1);
    line(ctx, PALETTE.hedge_hi, x + 5, y + 15, x + TILE_SIZE - 6, y + 15, 2);
  }
}

function drawDeadTreeTile(ctx, tx, ty) {
  const x = tx * TILE_SIZE, y = ty * TILE_SIZE;
  drawLawnBaseTile(ctx, tx, ty);
  line(ctx, PALETTE.dead_bark_dark, x + 13, y + 26, x + 7, y + 29, 3);
  line(ctx, PALETTE.dead_bark_dark, x + 19, y + 26, x + 25, y + 29, 3);
  poly(ctx, PALETTE.dead_bark, [[x + 11, y + 28], [x + 12, y + 12], [x + 20, y + 12], [x + 21, y + 28]], PALETTE.dead_bark_dark, 2);
  line(ctx, PALETTE.dead_branch, x + 14, y + 14, x + 14, y + 26, 1);
  circle(ctx, PALETTE.dead_bark_dark, x + 17, y + 21, 2);
  for (const [a, b, w] of [
    [[15, 14], [6, 8], 3], [[6, 8], [4, 4], 2], [[10, 11], [11, 5], 1],
    [[17, 13], [25, 7], 3], [[25, 7], [28, 4], 2], [[22, 9], [22, 4], 1], [[16, 12], [16, 4], 2],
  ]) {
    line(ctx, PALETTE.dead_bark_dark, x + a[0], y + a[1] + 1, x + b[0], y + b[1] + 1, w);
    line(ctx, PALETTE.dead_branch, x + a[0], y + a[1], x + b[0], y + b[1], Math.max(1, w - 1));
  }
}

function drawWoodPileTile(ctx, tx, ty) {
  const x = tx * TILE_SIZE, y = ty * TILE_SIZE;
  drawLawnBaseTile(ctx, tx, ty);
  for (const [lx, ly, lw] of [[5, 22, 20], [7, 25, 18], [7, 18, 18], [9, 14, 15]]) {
    rect(ctx, PALETTE.frame_dark, x + lx - 1, y + ly - 3, lw + 2, 6, 2);
    rect(ctx, PALETTE.log_wood, x + lx, y + ly - 2, lw, 4, 1);
    line(ctx, PALETTE.wood_dark, x + lx + 2, y + ly, x + lx + lw - 4, y + ly, 1);
    circle(ctx, PALETTE.frame_dark, x + lx + lw - 2, y + ly, 3);
    circle(ctx, PALETTE.log_end, x + lx + lw - 2, y + ly, 2);
    circle(ctx, PALETTE.wood_dark, x + lx + lw - 2, y + ly, 0.8);
  }
}

function drawTallGrassTile(ctx, tx, ty, animTime) {
  const x = tx * TILE_SIZE, y = ty * TILE_SIZE;
  rect(ctx, (tx + ty) % 2 === 0 ? PALETTE.tall_bg : PALETTE.tall_bg_alt, x, y, TILE_SIZE, TILE_SIZE);
  const sway = Math.sin(animTime * 3.4 + tx * 0.9 + ty * 0.6) * 3;
  [15, 29].forEach((byOff, rIdx) => {
    const baseY = y + byOff;
    [5, 12, 19, 26].forEach((bxOff, cIdx) => {
      const bx = x + bxOff;
      const topX = bx + sway * (0.75 + 0.1 * cIdx);
      const topY = baseY - (rIdx === 1 ? 13 : 11);
      line(ctx, PALETTE.tall_blade_dark, bx, baseY, topX, topY, 3);
      line(ctx, PALETTE.tall_blade_mid, bx, baseY - 2, topX, topY + 1, 2);
      line(ctx, PALETTE.tall_blade_hi, bx - 1, (baseY + topY) / 2, topX, topY, 1);
    });
  });
}

function drawMowedGrassTile(ctx, tx, ty, animTime, stripe = null) {
  const x = tx * TILE_SIZE, y = ty * TILE_SIZE;
  let bg = (tx + ty) % 2 === 0 ? PALETTE.mowed_bg : PALETTE.mowed_bg_alt;
  if (stripe === "H") bg = ty % 2 === 0 ? PALETTE.mowed_stripe_a : PALETTE.mowed_stripe_b;
  else if (stripe === "V") bg = tx % 2 === 0 ? PALETTE.mowed_stripe_a : PALETTE.mowed_stripe_b;
  rect(ctx, bg, x, y, TILE_SIZE, TILE_SIZE);
  const sw = Math.sin(animTime * 2.2 + tx * 0.7 + ty * 0.5) * 1.1;
  for (const byOff of [12, 25]) {
    const by = y + byOff;
    for (const bxOff of [6, 14, 22, 28]) {
      const bx = x + bxOff;
      const topX = bx + sw, topY = by - 4;
      line(ctx, PALETTE.mowed_blade_dark, bx, by, topX, topY, 2);
      line(ctx, PALETTE.mowed_blade_hi, topX, topY, topX + 1, topY - 1, 1);
    }
  }
}

function drawBrambleTile(ctx, tx, ty, animTime) {
  const x = tx * TILE_SIZE, y = ty * TILE_SIZE;
  drawLawnBaseTile(ctx, tx, ty);
  const sw = Math.sin(animTime * 2.3 + tx * 0.8 + ty) * 1.2;
  for (const [fx, fy, fr, col] of [
    [10, 19, 8, "#1e4422"], [21, 18, 8, "#1e4422"], [16, 14, 9, "#26542a"],
    [13, 21, 6, "#346c30"], [20, 21, 5, "#346c30"],
  ]) circle(ctx, col, x + fx + sw, y + fy, fr);
  const vines = [
    [[3, 26], [10, 19], [19, 13], [28, 7]],
    [[4, 10], [12, 16], [20, 22], [28, 25]],
    [[6, 22], [16, 11], [25, 16], [28, 12]],
    [[9, 7], [15, 19], [22, 26]],
  ];
  for (const pts of vines) {
    const wp = pts.map(([px, py]) => [x + px + sw, y + py]);
    polyline(ctx, PALETTE.frame_dark, wp, 4);
    polyline(ctx, PALETTE.bramble_stem, wp, 2);
  }
  for (const [a, b] of [
    [[9, 19], [6, 16]], [[15, 15], [13, 10]], [[22, 11], [25, 7]],
    [[18, 20], [22, 17]], [[11, 22], [8, 26]], [[23, 23], [26, 20]],
  ]) line(ctx, PALETTE.bramble_thorn, x + a[0] + sw, y + a[1], x + b[0] + sw, y + b[1], 2);
  for (const [bx, by, col] of [
    [9, 12, "#3e1c4c"], [22, 10, PALETTE.bramble_berry], [16, 18, "#3e1c4c"],
    [23, 21, PALETTE.bramble_berry], [10, 24, "#3e1c4c"],
  ]) {
    const cx = x + bx + sw, cy = y + by;
    circle(ctx, PALETTE.frame_dark, cx, cy, 3);
    circle(ctx, col, cx, cy, 2);
    circle(ctx, "#eedaec", cx - 1, cy - 1, 0.9);
  }
}

function drawSingleLeaf(ctx, cx, cy, ang, color, stemCol) {
  const ca = Math.cos(ang), sa = Math.sin(ang);
  const rot = (lx, ly) => [cx + lx * ca - ly * sa, cy + lx * sa + ly * ca];
  poly(ctx, "rgba(44,68,32,0.7)", [rot(4, 1), rot(1, -2), rot(-3, 1), rot(1, 4)]);
  poly(ctx, color, [rot(5, 0), rot(2, -3), rot(-1, -2), rot(-4, 0), rot(-1, 2), rot(2, 3)], PALETTE.frame_dark, 1);
  const p0 = rot(-5, 0), p1 = rot(3, 0);
  line(ctx, stemCol, p0[0], p0[1], p1[0], p1[1], 1);
}

function drawLeavesOverlay(ctx, tx, ty, animTime, overGrass = false) {
  const x = tx * TILE_SIZE, y = ty * TILE_SIZE;
  if (!overGrass) drawLawnBaseTile(ctx, tx, ty);
  const seed = ((tx * 73856093) ^ (ty * 19349663)) >>> 0;
  const rng = makeRng(seed);
  const pal = [PALETTE.leaf_a, PALETTE.leaf_b, "#c64e26", "#a25c24", "#e89430"];
  const sway = Math.sin(animTime * 2.4 + tx * 0.9 + ty * 0.6) * 1.4;
  const spots = [[8, 9], [22, 9], [15, 16], [9, 23], [23, 22], [17, 25]];
  spots.forEach(([bx, by], i) => {
    const jx = Math.floor(rng() * 5) - 2;
    const jy = Math.floor(rng() * 5) - 2;
    const ang = rng() * Math.PI * 2 + Math.sin(animTime * 1.8 + i + tx) * 0.12;
    drawSingleLeaf(ctx, x + bx + jx + sway * (0.6 + 0.1 * i), y + by + jy, ang, pal[(i + seed) % pal.length], PALETTE.leaf_c);
  });
}

function drawFlowerTile(ctx, tx, ty, animTime) {
  const x = tx * TILE_SIZE, y = ty * TILE_SIZE;
  drawLawnBaseTile(ctx, tx, ty);
  const sw = Math.sin(animTime * 3 + tx * 1.1 + ty * 0.7) * 2.2;
  ellipse(ctx, PALETTE.flower_foliage_dark, x + 2, y + 18, TILE_SIZE - 4, 11);
  for (const [fx, fy, r] of [[6, 19, 5], [13, 17, 6], [20, 18, 6], [26, 20, 5]]) {
    circle(ctx, PALETTE.flower_stem, x + fx, y + fy, r);
    circle(ctx, PALETTE.flower_foliage_hi, x + fx - 1, y + fy - 1, Math.max(2, r - 2));
  }
  const cyc = [PALETTE.flower_red, PALETTE.flower_yellow, PALETTE.flower_pink];
  const mCol = cyc[(tx + ty) % 3], sCol = cyc[(tx + ty + 1) % 3];
  for (const [bx, by, rad, pCol] of [
    [x + 16 + sw, y + 10, 4, mCol],
    [x + 9 + sw * 0.85, y + 14, 3, sCol],
    [x + 23 + sw * 0.85, y + 14, 3, sCol],
  ]) {
    line(ctx, PALETTE.flower_stem, x + 16, y + 26, bx, by, 2);
    for (const [ox, oy] of [[0, -rad], [rad, 0], [0, rad], [-rad, 0]]) circle(ctx, pCol, bx + ox, by + oy, Math.max(2, rad - 1));
    circle(ctx, PALETTE.flower_core, bx, by, 2);
  }
}

function drawCutFlowerTile(ctx, tx, ty) {
  const x = tx * TILE_SIZE, y = ty * TILE_SIZE;
  drawLawnBaseTile(ctx, tx, ty);
  ellipse(ctx, PALETTE.flower_foliage_dark, x + 6, y + 21, 20, 7);
  ellipse(ctx, PALETTE.flower_stem, x + 8, y + 20, 16, 5);
  const cyc = [PALETTE.flower_red, PALETTE.flower_yellow, PALETTE.flower_pink];
  const mCol = cyc[(tx + ty) % 3], sCol = cyc[(tx + ty + 1) % 3];
  line(ctx, PALETTE.flower_stem, x + 14, y + 26, x + 13, y + 17, 2);
  line(ctx, PALETTE.flower_stem, x + 18, y + 26, x + 21, y + 19, 2);
  for (const [ox, oy] of [[0, -3], [3, 0], [0, 3], [-3, 0]]) circle(ctx, mCol, x + 13 + ox, y + 17 + oy, 2);
  circle(ctx, PALETTE.flower_core, x + 13, y + 17, 2);
  for (const [ox, oy] of [[0, -2], [2, 0], [0, 2], [-2, 0]]) circle(ctx, sCol, x + 21 + ox, y + 19 + oy, 2);
  circle(ctx, PALETTE.flower_core, x + 21, y + 19, 1.2);
}

function drawBatteryTile(ctx, tx, ty, animTime) {
  // Bidon d'essence rouge (jerrycan) avec poignée, bec jaune et goutte
  const x = tx * TILE_SIZE, y = ty * TILE_SIZE;
  drawLawnBaseTile(ctx, tx, ty);
  const bob = Math.round(Math.sin(animTime * 4) * 1.5);
  const bx = x + 6, by = y + 9 + bob;

  // Ombre au sol fixe
  ellipse(ctx, PALETTE.mowed_blade_dark, x + 7, y + 25, 18, 4);

  // Bec verseur incliné & bouchon jaune en haut à gauche
  poly(
    ctx,
    PALETTE.fuel_cap,
    [[bx + 1, by - 4], [bx + 5, by - 5], [bx + 8, by], [bx + 3, by + 1]],
    PALETTE.frame_dark,
    1
  );
  line(ctx, "#e08420", bx + 2, by - 3, bx + 5, by - 4, 2);

  // Poignée supérieure creuse en haut à droite
  rect(ctx, PALETTE.frame_dark, bx + 8, by - 4, 10, 3, 1);
  rect(ctx, PALETTE.fuel_can_red, bx + 9, by - 3, 8, 2);
  rect(ctx, PALETTE.frame_dark, bx + 8, by - 2, 3, 3);
  rect(ctx, PALETTE.fuel_can_red, bx + 9, by - 2, 1, 2);
  rect(ctx, PALETTE.frame_dark, bx + 15, by - 2, 3, 3);
  rect(ctx, PALETTE.fuel_can_red, bx + 16, by - 2, 1, 2);

  // Corps métallique rouge du bidon (contour sombre + face + reflet)
  rect(ctx, PALETTE.frame_dark, bx, by, 20, 17, 3);
  rect(ctx, PALETTE.fuel_can_dark, bx + 1, by + 1, 18, 15, 2);
  rect(ctx, PALETTE.fuel_can_red, bx + 1, by + 1, 16, 13, 2);
  rect(ctx, PALETTE.fuel_can_hi, bx + 2, by + 2, 13, 2);

  // Nervures embouties en X caractéristiques du jerrycan
  line(ctx, PALETTE.fuel_can_dark, bx + 3, by + 4, bx + 15, by + 13, 1);
  line(ctx, PALETTE.fuel_can_dark, bx + 15, by + 4, bx + 3, by + 13, 1);

  // Emblème goutte d'essence jaune au centre
  poly(
    ctx,
    PALETTE.fuel_cap,
    [[bx + 9, by + 4], [bx + 13, by + 10], [bx + 12, by + 13], [bx + 6, by + 13], [bx + 5, by + 10]],
    PALETTE.frame_dark,
    1
  );
  rect(ctx, "#fff8c4", bx + 8, by + 8, 2, 2);
}

function drawSprinklerTile(ctx, tx, ty, animTime) {
  const x = tx * TILE_SIZE, y = ty * TILE_SIZE;
  drawLawnBaseTile(ctx, tx, ty);
  const cx = x + 16, cy = y + 16;
  const active = isSprinklerActive(animTime, tx, ty);

  // Dark base ring & recessed water tray
  circle(ctx, PALETTE.frame_dark, cx, cy, 8);
  circle(ctx, PALETTE.sprinkler_metal, cx, cy, 6.5);
  circle(ctx, "#526270", cx, cy, 4);

  // Rotating twin brass nozzles
  const ang = active ? animTime * 7.5 : (tx + ty) * 0.9;
  const dx = Math.cos(ang) * 7;
  const dy = Math.sin(ang) * 7;
  line(ctx, PALETTE.frame_dark, cx - dx, cy - dy, cx + dx, cy + dy, 4);
  line(ctx, "#f0c858", cx - dx, cy - dy, cx + dx, cy + dy, 2);
  circle(ctx, active ? "#7cd8ff" : "#dce6ee", cx, cy, 2.2, PALETTE.frame_dark, 1);

  if (active) {
    // Subtle shimmering puddle ring around nozzle
    ctx.save();
    ctx.strokeStyle = "rgba(124, 216, 255, 0.72)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, 9 + Math.sin(animTime * 14) * 2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

export function drawSprinklerSprays(ctx, sprinklers, animTime) {
  if (!sprinklers || !sprinklers.length) return;
  ctx.save();
  for (const [sx, sy] of sprinklers) {
    if (!isSprinklerActive(animTime, sx, sy)) continue;
    const cx = sx * TILE_SIZE + 16;
    const cy = sy * TILE_SIZE + 16;

    // Highlight the 4 orthogonal wet tiles + center so danger zone is 100% readable
    for (const [ox, oy] of [[0, 0], [0, -1], [0, 1], [-1, 0], [1, 0]]) {
      const tx = (sx + ox) * TILE_SIZE;
      const ty = (sy + oy) * TILE_SIZE;
      ctx.fillStyle = "rgba(96, 200, 255, 0.22)";
      ctx.fillRect(tx + 2, ty + 2, TILE_SIZE - 4, TILE_SIZE - 4);
      ctx.strokeStyle = "rgba(160, 232, 255, 0.52)";
      ctx.lineWidth = 1;
      ctx.strokeRect(tx + 2.5, ty + 2.5, TILE_SIZE - 5, TILE_SIZE - 5);
    }

    // Animated rotating water arcs shooting out
    const baseAng = animTime * 7.5;
    for (let k = 0; k < 4; k++) {
      const a = baseAng + (k * Math.PI) / 2;
      const reach = 26 + Math.sin(animTime * 16 + k) * 5;
      const ex = cx + Math.cos(a) * reach;
      const ey = cy + Math.sin(a) * reach;
      ctx.strokeStyle = "rgba(180, 240, 255, 0.85)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(ex, ey);
      ctx.stroke();
      circle(ctx, "rgba(224, 250, 255, 0.9)", ex, ey, 2.2);
    }
  }
  ctx.restore();
}

export function drawLastTasksHighlight(ctx, taskTiles, animTime) {
  if (!taskTiles || taskTiles.length === 0 || taskTiles.length > 3) return;
  const pulse = 0.55 + Math.sin(animTime * 7.5) * 0.35;
  const expand = Math.sin(animTime * 7.5) * 1.6;
  ctx.save();
  for (const [tx, ty] of taskTiles) {
    const x = tx * TILE_SIZE;
    const y = ty * TILE_SIZE;
    // Soft golden beacon fill
    ctx.fillStyle = `rgba(255, 234, 96, ${(0.18 * pulse).toFixed(2)})`;
    ctx.fillRect(x + 1, y + 1, TILE_SIZE - 2, TILE_SIZE - 2);
    // Crisp pulsing golden targeting frame
    ctx.strokeStyle = `rgba(255, 236, 92, ${pulse.toFixed(2)})`;
    ctx.lineWidth = 2.5;
    ctx.strokeRect(x + 2 - expand * 0.5, y + 2 - expand * 0.5, TILE_SIZE - 4 + expand, TILE_SIZE - 4 + expand);
  }
  ctx.restore();
}

export function drawTileByCode(ctx, tx, ty, code, animTime, neighbors = null, stripe = null) {
  if (MULTI_TILE_MAP[code]) {
    drawLawnBaseTile(ctx, tx, ty);
    return;
  }
  switch (code) {
    case "#": drawFenceTile(ctx, tx, ty, neighbors); break;
    case "0": drawLowWallTile(ctx, tx, ty, neighbors); break;
    case "P": drawAlleyTile(ctx, tx, ty); break;
    case "5": drawGravelTile(ctx, tx, ty); break;
    case "6": drawSteppingWoodTile(ctx, tx, ty); break;
    case "9": drawLightSlabTile(ctx, tx, ty); break;
    case "K": drawShedTile(ctx, tx, ty); break;
    case "3": drawGreenhouseTile(ctx, tx, ty); break;
    case "O": drawFountainTile(ctx, tx, ty, animTime); break;
    case "Q": drawStonesTile(ctx, tx, ty); break;
    case "8": drawPebblesTile(ctx, tx, ty); break;
    case "A": drawPoolTile(ctx, tx, ty, animTime); break;
    case "M": drawPondTile(ctx, tx, ty, animTime); break;
    case "7": drawSpaBasinTile(ctx, tx, ty, animTime); break;
    case "X": drawDeckTile(ctx, tx, ty); break;
    case "Y": drawPlaygroundTile(ctx, tx, ty, animTime); break;
    case "J": drawBenchTile(ctx, tx, ty); break;
    case "C": drawBbqTile(ctx, tx, ty, animTime); break;
    case "N": drawVeggiePatchTile(ctx, tx, ty); break;
    case "Z": drawLanternTile(ctx, tx, ty, animTime); break;
    case "W": drawBinTile(ctx, tx, ty); break;
    case "S": drawWoodStorageTile(ctx, tx, ty); break;
    case "T": drawDeadTreeTile(ctx, tx, ty); break;
    case "D": drawWoodPileTile(ctx, tx, ty); break;
    case "U": drawBushTile(ctx, tx, ty, animTime, false); break;
    case "u": drawBushTile(ctx, tx, ty, animTime, true); break;
    case "H": drawHedgeTile(ctx, tx, ty, animTime, false); break;
    case "h": drawHedgeTile(ctx, tx, ty, animTime, true); break;
    case "V": drawVeryTallGrassTile(ctx, tx, ty, animTime); break;
    case "G": drawTallGrassTile(ctx, tx, ty, animTime); break;
    case "GL":
      drawTallGrassTile(ctx, tx, ty, animTime);
      drawLeavesOverlay(ctx, tx, ty, animTime, true);
      break;
    case "g": drawMowedGrassTile(ctx, tx, ty, animTime, stripe); break;
    case "R": drawBrambleTile(ctx, tx, ty, animTime); break;
    case "L": drawLeavesOverlay(ctx, tx, ty, animTime, false); break;
    case "F": drawFlowerTile(ctx, tx, ty, animTime); break;
    case "f": drawCutFlowerTile(ctx, tx, ty); break;
    case "E": drawBatteryTile(ctx, tx, ty, animTime); break;
    case "I": drawSprinklerTile(ctx, tx, ty, animTime); break;
    default: drawPathTile(ctx, tx, ty); break;
  }
}

const SHADOW_MULTI = new Set(["HOUSE", "BIG_SHED", "BIG_GREENHOUSE", "GAZEBO", "BBQ_PATIO", "LONG_HEDGE"]);
const SHADOW_SINGLE = new Set(["K", "3", "T", "U", "H", "O", "C", "J"]);

export function drawWorldShadows(ctx, grid, multiProps, px, py) {
  ctx.save();
  for (let y = 0; y < grid.length; y++) {
    for (let x = 0; x < grid[y].length; x++) {
      if (SHADOW_SINGLE.has(grid[y][x])) {
        ellipse(ctx, "rgba(18,28,18,0.22)", x * TILE_SIZE + 5, y * TILE_SIZE + 22, TILE_SIZE - 8, 9);
      }
    }
  }
  for (const p of multiProps) {
    if (SHADOW_MULTI.has(p.code)) {
      ellipse(ctx, "rgba(18,28,18,0.22)", p.x * TILE_SIZE + 4, (p.y + p.h) * TILE_SIZE - 6, p.w * TILE_SIZE - 6, 10);
    }
  }
  ellipse(ctx, "rgba(18,28,18,0.28)", px - 9, py + 6, 18, 7);
  ctx.restore();
}

export function drawLanternHalos(ctx, grid, animTime, strength = 0.7, isNight = false, px = null, py = null) {
  if (strength <= 0 && !isNight) return;
  ctx.save();
  if (isNight) {
    // Soft headlamp glow around player at night so nearby tiles stay ultra legible
    if (px !== null && py !== null) {
      const gradP = ctx.createRadialGradient(px, py, 8, px, py, 74);
      gradP.addColorStop(0, "rgba(255, 244, 188, 0.24)");
      gradP.addColorStop(0.6, "rgba(255, 230, 140, 0.09)");
      gradP.addColorStop(1, "rgba(255, 224, 112, 0)");
      ctx.fillStyle = gradP;
      ctx.beginPath();
      ctx.arc(px, py, 74, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  for (let y = 0; y < grid.length; y++) {
    for (let x = 0; x < grid[y].length; x++) {
      if (grid[y][x] !== "Z") continue;
      const cx = x * TILE_SIZE + TILE_SIZE / 2;
      const cy = y * TILE_SIZE + 12;
      const pulse = 0.88 + 0.12 * Math.sin(animTime * 3.8 + x + y);
      const outerR = (isNight ? 58 : 28) * pulse;
      const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, outerR);
      grad.addColorStop(0, `rgba(255,244,172,${Math.min(0.5, 0.24 * strength * pulse).toFixed(3)})`);
      grad.addColorStop(0.45, `rgba(255,216,96,${Math.min(0.32, 0.14 * strength * pulse).toFixed(3)})`);
      grad.addColorStop(1, "rgba(255,216,96,0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}
