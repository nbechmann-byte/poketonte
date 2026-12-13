import { PALETTE, TILE_SIZE } from "./config.js?v=9";
import { circle, ellipse, line, poly, rect, strokeRect } from "./render_tiles.js?v=9";

function drawHouse(ctx, px, py, pw, ph, animTime) {
  const wallTop = py + 24;
  const wallH = ph - 26;
  rect(ctx, PALETTE.frame_dark, px + 4, wallTop - 1, pw - 8, wallH + 2, 2);
  rect(ctx, PALETTE.house_wall, px + 5, wallTop, pw - 10, wallH, 1);
  rect(ctx, PALETTE.low_wall, px + 5, py + ph - 6, pw - 10, 4);
  rect(ctx, "#c6baa2", px + 5, wallTop, pw - 10, 4);

  // Brick chimney + gentle smoke
  const cx = px + pw - 23, cy = py + 1;
  rect(ctx, PALETTE.frame_dark, cx - 1, cy - 1, 12, 16);
  rect(ctx, "#944234", cx, cy, 10, 14);
  rect(ctx, "#ba5c4a", cx + 1, cy + 1, 8, 3);
  for (let k = 0; k < 2; k++) {
    const t = (animTime * 0.7 + k * 0.5) % 1;
    circle(ctx, PALETTE.smoke_col, cx + 5 + Math.sin(t * Math.PI * 2) * 3, cy - 1 - t * 6, Math.max(1, 3 - t * 1.5));
  }

  // Shingled terracotta roof
  const roof = [[px + 1, wallTop + 2], [px + 14, py + 5], [px + pw - 14, py + 5], [px + pw - 1, wallTop + 2]];
  poly(ctx, PALETTE.house_roof, roof);
  for (let ry = py + 10; ry < wallTop + 1; ry += 5) {
    const frac = (ry - (py + 5)) / Math.max(1, wallTop + 2 - (py + 5));
    line(ctx, "#842a22", px + 14 - frac * 12, ry, px + pw - 14 + frac * 12, ry, 1);
  }
  poly(ctx, null, roof, PALETTE.frame_dark, 2);
  line(ctx, "#d86a56", px + 15, py + 7, px + pw - 15, py + 7, 2);

  // Windows with blue shutters & flowerboxes
  for (const wxOff of [12, pw - 30]) {
    const wx = px + wxOff, wy = wallTop + 7, ww = 16, wh = 13;
    rect(ctx, "#387098", wx - 4, wy, 4, wh);
    rect(ctx, "#387098", wx + ww, wy, 4, wh);
    strokeRect(ctx, PALETTE.frame_dark, wx - 4, wy, 4, wh, 1);
    strokeRect(ctx, PALETTE.frame_dark, wx + ww, wy, 4, wh, 1);
    rect(ctx, PALETTE.house_window, wx, wy, ww, wh);
    line(ctx, "#e8f8ff", wx + 2, wy + 5, wx + 6, wy + 1, 2);
    strokeRect(ctx, PALETTE.frame_dark, wx, wy, ww, wh, 1);
    line(ctx, PALETTE.frame_light, wx + ww / 2, wy + 1, wx + ww / 2, wy + wh - 2, 1);
    line(ctx, PALETTE.frame_light, wx + 1, wy + wh / 2, wx + ww - 2, wy + wh / 2, 1);
    rect(ctx, PALETTE.wood_post, wx - 1, wy + wh, ww + 2, 4);
    strokeRect(ctx, PALETTE.frame_dark, wx - 1, wy + wh, ww + 2, 4, 1);
    circle(ctx, PALETTE.flower_red, wx + 2, wy + wh, 2);
    circle(ctx, PALETTE.flower_yellow, wx + ww / 2, wy + wh, 2);
    circle(ctx, PALETTE.flower_pink, wx + ww - 2, wy + wh, 2);
  }

  // Paneled front door & doorstep
  const dx = px + pw / 2 - 7, dy = py + ph - 24;
  rect(ctx, PALETTE.slab_light, dx - 3, py + ph - 4, 20, 4);
  rect(ctx, PALETTE.frame_dark, dx - 1, dy - 1, 16, 23, 2);
  rect(ctx, PALETTE.wood_post, dx, dy, 14, 21, 1);
  rect(ctx, PALETTE.wood_rail, dx + 2, dy + 2, 10, 7);
  rect(ctx, PALETTE.wood_rail, dx + 2, dy + 11, 10, 7);
  circle(ctx, PALETTE.flower_yellow, dx + 11, dy + 11, 1.2);
}

function drawBigShed(ctx, px, py, pw, ph) {
  const top = py + 20, bh = ph - 22;
  rect(ctx, PALETTE.frame_dark, px + 3, top - 1, pw - 6, bh + 2, 2);
  rect(ctx, PALETTE.shed_wall, px + 4, top, pw - 8, bh, 1);
  for (let ly = top + 5; ly < top + bh - 1; ly += 5) line(ctx, PALETTE.wood_dark, px + 4, ly, px + pw - 5, ly, 1);
  rect(ctx, PALETTE.wood_dark, px + 4, top, pw - 8, 3);
  const roof = [[px + 1, top + 2], [px + pw / 2, py + 4], [px + pw - 1, top + 2]];
  poly(ctx, PALETTE.shed_roof, roof, PALETTE.frame_dark, 2);
  line(ctx, PALETTE.wood_hi, px + 6, top, px + pw / 2, py + 6, 2);
  // Double barn door
  const dx = px + 9, dy = py + ph - 26;
  rect(ctx, PALETTE.wood_dark, dx, dy, 22, 24, 1);
  rect(ctx, PALETTE.wood_rail, dx + 1, dy + 1, 20, 22);
  line(ctx, PALETTE.wood_dark, dx + 11, dy, dx + 11, dy + 24, 2);
  line(ctx, PALETTE.wood_post, dx + 2, dy + 3, dx + 9, dy + 21, 1);
  line(ctx, PALETTE.wood_post, dx + 13, dy + 3, dx + 20, dy + 21, 1);
  circle(ctx, PALETTE.frame_light, dx + 8, dy + 12, 1);
  circle(ctx, PALETTE.frame_light, dx + 14, dy + 12, 1);
  // Window
  const wx = px + pw - 23, wy = top + 7;
  rect(ctx, PALETTE.house_window, wx, wy, 13, 11);
  strokeRect(ctx, PALETTE.frame_dark, wx, wy, 13, 11, 1);
  line(ctx, PALETTE.frame_light, wx + 6.5, wy + 1, wx + 6.5, wy + 10, 1);
  line(ctx, PALETTE.frame_light, wx + 1, wy + 5.5, wx + 12, wy + 5.5, 1);
}

function drawBigPool(ctx, px, py, pw, ph, x0, y0, animTime) {
  rect(ctx, PALETTE.slab_light, px + 1, py + 1, pw - 2, ph - 2, 5);
  strokeRect(ctx, PALETTE.frame_dark, px + 1, py + 1, pw - 2, ph - 2, 2, 5);
  rect(ctx, "#2c84c6", px + 6, py + 6, pw - 12, ph - 12, 3);
  rect(ctx, PALETTE.water_blue, px + 9, py + 9, pw - 18, ph - 18, 2);
  strokeRect(ctx, "#205c92", px + 6, py + 6, pw - 12, ph - 12, 1, 3);
  const wave = Math.sin(animTime * 3 + x0 + y0) * 4;
  for (const [wy, off] of [[py + 18, 0], [py + ph / 2, -3], [py + ph - 16, 2]]) {
    line(ctx, PALETTE.water_hi, px + 15 + wave + off, wy, px + pw - 24 + wave + off, wy, 2);
  }
  const rx = px + 24 + Math.sin(animTime * 1.8 + x0) * 3;
  const ry = py + ph / 2 + Math.cos(animTime * 2.2 + y0) * 2;
  circle(ctx, "#ee566c", rx, ry, 7, "#fcf4f0", 2);
  circle(ctx, PALETTE.water_blue, rx, ry, 3);
  const lx = px + pw - 15;
  line(ctx, "#e8f0f6", lx, py + 4, lx, py + 16, 2);
  line(ctx, "#e8f0f6", lx + 6, py + 4, lx + 6, py + 16, 2);
  line(ctx, "#c4d2de", lx, py + 8, lx + 6, py + 8, 1);
  line(ctx, "#c4d2de", lx, py + 12, lx + 6, py + 12, 1);
}

function drawTennisPlayer(ctx, cx, cy, shirtCol, capCol, sideSign, swingPhase) {
  ellipse(ctx, "#205c44", cx - 5, cy + 3, 10, 4);
  rect(ctx, PALETTE.frame_dark, cx - 4, cy - 3, 8, 8, 2);
  rect(ctx, shirtCol, cx - 3, cy - 2, 6, 6, 1);
  circle(ctx, "#f4c69c", cx, cy - 5, 3);
  rect(ctx, capCol, cx - 3, cy - 8, 6, 3, 1);
  const armY = cy - 1 + Math.sin(swingPhase) * 3;
  const rx = cx + sideSign * 7;
  line(ctx, PALETTE.frame_dark, cx + sideSign * 3, cy, rx, armY, 2);
  circle(ctx, null, rx + sideSign * 2, armY, 3, "#f4f8f4", 1);
}

function drawTennisCourt(ctx, px, py, pw, ph, x0, y0, animTime) {
  rect(ctx, "#267654", px + 1, py + 1, pw - 2, ph - 2, 3);
  strokeRect(ctx, PALETTE.frame_dark, px + 1, py + 1, pw - 2, ph - 2, 1, 3);
  const cx0 = px + 10, cy0 = py + 6, cw = pw - 20, ch = ph - 12;
  rect(ctx, "#c2663a", cx0, cy0, cw, ch);
  strokeRect(ctx, PALETTE.frame_light, cx0, cy0, cw, ch, 2);
  const alley = 7;
  line(ctx, PALETTE.frame_light, cx0, cy0 + alley, cx0 + cw, cy0 + alley, 1);
  line(ctx, PALETTE.frame_light, cx0, cy0 + ch - alley, cx0 + cw, cy0 + ch - alley, 1);
  const srvL = cx0 + cw / 4, srvR = cx0 + (3 * cw) / 4;
  line(ctx, PALETTE.frame_light, srvL, cy0 + alley, srvL, cy0 + ch - alley, 1);
  line(ctx, PALETTE.frame_light, srvR, cy0 + alley, srvR, cy0 + ch - alley, 1);
  line(ctx, PALETTE.frame_light, srvL, cy0 + ch / 2, srvR, cy0 + ch / 2, 1);

  const midX = cx0 + cw / 2;
  line(ctx, "#844226", midX + 2, cy0, midX + 2, cy0 + ch, 2);
  line(ctx, PALETTE.frame_dark, midX, cy0 - 2, midX, cy0 + ch + 2, 3);
  line(ctx, PALETTE.frame_light, midX, cy0 - 1, midX, cy0 + ch + 1, 1);
  circle(ctx, PALETTE.frame_dark, midX, cy0 - 2, 2);
  circle(ctx, PALETTE.frame_dark, midX, cy0 + ch + 2, 2);

  // Animated 2-player rally & arcing tennis ball
  const rally = (animTime * 0.9 + (x0 + y0) * 0.37) % 2;
  const u = rally < 1 ? rally : 2 - rally;
  const yL = cy0 + ch / 2 + Math.sin(animTime * 1.4 + x0) * (ch * 0.28);
  const yR = cy0 + ch / 2 + Math.sin(animTime * 1.4 + x0 + 2.1) * (ch * 0.28);
  const p1x = cx0 + 6, p2x = cx0 + cw - 6;

  drawTennisPlayer(ctx, p1x, yL, "#307cd4", "#f4f8f4", 1, u < 0.18 ? animTime * 7 : 0);
  drawTennisPlayer(ctx, p2x, yR, "#e03e44", "#f8d844", -1, u > 0.82 ? animTime * 7 : 0);

  const bx = p1x + 7 + (p2x - p1x - 14) * u;
  const byGround = yL + (yR - yL) * u;
  const arc = Math.sin(u * Math.PI) * 9;
  circle(ctx, "#7c3c22", bx, byGround + 2, 2);
  circle(ctx, "#ecf448", bx, byGround - arc, 2.2);
}

function drawPetanqueCourt(ctx, px, py, pw, ph) {
  rect(ctx, PALETTE.wood_dark, px + 1, py + 2, pw - 2, ph - 4, 2);
  rect(ctx, PALETTE.wood_rail, px + 2, py + 3, pw - 4, ph - 6, 2);
  rect(ctx, PALETTE.petanque_sand, px + 5, py + 6, pw - 10, ph - 12, 1);
  for (const [gx, gy] of [[14, 11], [36, 17], [58, 12], [76, 18], [24, 19]]) {
    if (gx < pw - 7 && gy < ph - 8) rect(ctx, PALETTE.gravel_b, px + gx, py + gy, 2, 1);
  }
  strokeRect(ctx, PALETTE.wood_dark, px + 5, py + 6, pw - 10, ph - 12, 1, 1);
  for (const [cx, cy] of [[px + 1, py + 2], [px + pw - 6, py + 2], [px + 1, py + ph - 7], [px + pw - 6, py + ph - 7]]) {
    rect(ctx, PALETTE.wood_post, cx, cy, 5, 5, 1);
    rect(ctx, PALETTE.wood_hi, cx + 1, cy + 1, 3, 2);
  }
  circle(ctx, PALETTE.mower_body, px + pw / 2, py + ph / 2, 2);
  for (const [bx, by] of [[px + pw / 2 - 12, py + ph / 2 - 2], [px + pw / 2 + 13, py + ph / 2 + 2], [px + pw / 2 - 5, py + ph / 2 + 3]]) {
    circle(ctx, "#5c6672", bx, by, 3);
    circle(ctx, "#d4e0ec", bx - 1, by - 1, 1);
  }
}

function drawBigDeck(ctx, px, py, pw, ph) {
  rect(ctx, PALETTE.frame_dark, px + 2, py + 2, pw - 4, ph - 4, 3);
  rect(ctx, PALETTE.deck_plank, px + 3, py + 3, pw - 6, ph - 6, 2);
  for (let ly = py + 9; ly < py + ph - 3; ly += 6) {
    line(ctx, PALETTE.wood_dark, px + 4, ly, px + pw - 4, ly, 1);
    line(ctx, PALETTE.wood_hi, px + 4, ly + 1, px + pw - 4, ly + 1, 1);
  }
  rect(ctx, PALETTE.wood_rail, px + 3, py + 3, pw - 6, 4);
  for (const p of [px + 4, px + pw / 3, px + (2 * pw) / 3, px + pw - 8]) rect(ctx, PALETTE.wood_post, p, py + 2, 4, 8, 1);
  circle(ctx, PALETTE.wood_dark, px + pw - 20, py + ph - 20, 9);
  circle(ctx, "#f2f0e8", px + pw - 20, py + ph - 20, 7);
  circle(ctx, "#e05c44", px + pw - 20, py + ph - 20, 3);
}

function drawBigGreenhouse(ctx, px, py, pw, ph) {
  const wallTop = py + 20, bh = ph - 22;
  rect(ctx, PALETTE.frame_dark, px + 3, wallTop - 1, pw - 6, bh + 2, 2);
  rect(ctx, "#84c6ce", px + 4, wallTop, pw - 8, bh);
  rect(ctx, "#6ca684", px + 6, wallTop + 14, pw - 12, bh - 18);
  for (let x = px + 11; x < px + pw - 9; x += 10) {
    circle(ctx, PALETTE.bush_dark, x, py + ph - 14, 5);
    circle(ctx, PALETTE.bush_mid, x, py + ph - 15, 4);
    circle(ctx, PALETTE.flower_red, x + 1, py + ph - 15, 1.3);
    circle(ctx, PALETTE.bush_hi, x - 1, py + ph - 17, 2);
  }
  rect(ctx, "#985644", px + 4, py + ph - 8, pw - 8, 6);
  line(ctx, PALETTE.frame_dark, px + 4, py + ph - 8, px + pw - 5, py + ph - 8, 1);

  const roof = [[px + 2, wallTop + 1], [px + pw / 2, py + 4], [px + pw - 2, wallTop + 1]];
  poly(ctx, PALETTE.greenhouse_glass, roof);
  line(ctx, "#f0fcff", px + 12, wallTop - 2, px + 24, py + 9, 2);
  line(ctx, "#f0fcff", px + 8, wallTop + 12, px + 18, wallTop + 2, 2);
  line(ctx, "#f0fcff", px + pw - 22, wallTop + 13, px + pw - 12, wallTop + 3, 2);

  const fw = "#e8f4f6";
  for (const vx of [px + 14, px + pw / 2 - 7, px + pw / 2 + 7, px + pw - 14]) line(ctx, fw, vx, wallTop, vx, py + ph - 9, 1);
  line(ctx, fw, px + 5, wallTop + 10, px + pw - 6, wallTop + 10, 1);
  line(ctx, fw, px + pw / 2, py + 5, px + pw / 2, wallTop, 2);
  line(ctx, fw, px + pw / 2, py + 5, px + 16, wallTop, 1);
  line(ctx, fw, px + pw / 2, py + 5, px + pw - 16, wallTop, 1);
  poly(ctx, null, roof, PALETTE.frame_dark, 2);

  const dx = px + pw / 2 - 6, dy = py + ph - 22;
  rect(ctx, "#c0eef6", dx, dy, 12, 19);
  strokeRect(ctx, PALETTE.frame_dark, dx, dy, 12, 19, 1);
  line(ctx, fw, dx + 1, dy + 9.5, dx + 11, dy + 9.5, 1);
}

function drawPondCommon(ctx, px, py, pw, ph, x0, animTime, koiCount) {
  ellipse(ctx, PALETTE.frame_dark, px + 1, py + 3, pw - 2, ph - 6);
  ellipse(ctx, PALETTE.fountain_stone, px + 2, py + 4, pw - 4, ph - 8);
  ellipse(ctx, PALETTE.pond_water, px + 6, py + 8, pw - 12, ph - 16);
  ellipse(ctx, "#2a7292", px + 12, py + 13, pw - 24, ph - 26);

  const cx = px + pw / 2, cy = py + ph / 2;
  const rx = Math.max(8, pw / 2 - 18), ry = Math.max(6, ph / 2 - 16);
  for (let k = 0; k < koiCount; k++) {
    const ang = animTime * (1.1 + 0.25 * k) + k * 2.4 + x0;
    const fx = cx + Math.cos(ang) * rx;
    const fy = cy + Math.sin(ang * 1.2) * ry;
    const col = k % 2 === 0 ? "#f27c30" : "#f6eee0";
    circle(ctx, col, fx, fy, 3);
    line(ctx, col, fx, fy, fx - Math.cos(ang) * 4, fy - Math.sin(ang * 1.2) * 3, 2);
  }

  const pads = [[px + 16, py + 18, true], [px + pw - 18, py + ph - 17, false]];
  if (pw >= 90) pads.push([px + pw / 2 + 8, py + 17, true]);
  for (const [lx, ly, lotus] of pads) {
    circle(ctx, PALETTE.bush_dark, lx, ly, 6);
    circle(ctx, PALETTE.flower_stem, lx, ly, 5);
    line(ctx, PALETTE.pond_water, lx, ly, lx + 5, ly - 2, 2);
    if (lotus) {
      circle(ctx, PALETTE.flower_pink, lx - 1, ly - 1, 3);
      circle(ctx, PALETTE.flower_core, lx - 1, ly - 1, 1);
    }
  }
  const rip = Math.sin(animTime * 2.8 + x0) * 3;
  line(ctx, PALETTE.water_hi, cx - 10 + rip, cy + 4, cx + 6 + rip, cy + 4, 1);
}

function drawKidsPlayground(ctx, px, py, pw, ph, animTime) {
  rect(ctx, PALETTE.wood_post, px + 2, py + 2, pw - 4, ph - 4, 4);
  rect(ctx, PALETTE.path_light, px + 4, py + 4, pw - 8, ph - 8, 3);
  strokeRect(ctx, PALETTE.frame_dark, px + 2, py + 2, pw - 4, ph - 4, 1, 4);
  const pL = px + 11, pR = px + 43, pT = py + 9;
  line(ctx, PALETTE.frame_dark, pL - 3, py + ph - 10, pL + 3, pT, 5);
  line(ctx, PALETTE.play_metal, pL - 3, py + ph - 10, pL + 3, pT, 3);
  line(ctx, PALETTE.frame_dark, pR + 3, py + ph - 10, pR - 3, pT, 5);
  line(ctx, PALETTE.play_metal, pR + 3, py + ph - 10, pR - 3, pT, 3);
  line(ctx, PALETTE.frame_dark, pL + 1, pT, pR - 1, pT, 5);
  line(ctx, PALETTE.play_metal, pL + 1, pT, pR - 1, pT, 3);

  const swA = Math.sin(animTime * 3.8) * 4;
  const swB = Math.sin(animTime * 3.8 + 1.4) * 3;
  for (const [sx, sw, c] of [[pL + 10, swA, "#3080d4"], [pR - 10, swB, PALETTE.mower_body]]) {
    line(ctx, PALETTE.frame_dark, sx - 2, pT + 1, sx - 2 + sw, pT + 20, 1);
    line(ctx, PALETTE.frame_dark, sx + 2, pT + 1, sx + 2 + sw, pT + 20, 1);
    rect(ctx, c, sx + sw - 4, pT + 19, 8, 4, 1);
    strokeRect(ctx, PALETTE.frame_dark, sx + sw - 4, pT + 19, 8, 4, 1, 1);
  }
  const tx = px + 50, ty = py + 8;
  rect(ctx, PALETTE.wood_post, tx, ty, 16, 16, 2);
  strokeRect(ctx, PALETTE.frame_dark, tx, ty, 16, 16, 1, 2);
  poly(ctx, "#3080d4", [[tx - 2, ty + 3], [tx + 8, ty - 4], [tx + 18, ty + 3]], PALETTE.frame_dark, 1);
  poly(ctx, PALETTE.slide_yellow, [[px + 52, py + 23], [px + 64, py + 23], [px + 66, py + ph - 9], [px + 50, py + ph - 9]], PALETTE.frame_dark, 1);
  line(ctx, "#ffe27c", px + 54, py + 25, px + 53, py + ph - 11, 2);

  const sx = px + 70, sy = py + 16, sw = pw - 76, sh = ph - 24;
  rect(ctx, PALETTE.wood_dark, sx - 1, sy - 1, sw + 2, sh + 2, 2);
  rect(ctx, PALETTE.sand_pit, sx, sy, sw, sh, 2);
  strokeRect(ctx, PALETTE.wood_rail, sx, sy, sw, sh, 2, 2);
  rect(ctx, PALETTE.mower_body, sx + 5, sy + 8, 6, 7, 1);
  strokeRect(ctx, PALETTE.frame_dark, sx + 5, sy + 8, 6, 7, 1, 1);
  line(ctx, "#3080d4", sx + 13, sy + 18, sx + 18, sy + 12, 2);
}

function drawBbqPatio(ctx, px, py, pw, ph, animTime) {
  rect(ctx, PALETTE.frame_dark, px + 2, py + 2, pw - 4, ph - 4, 3);
  rect(ctx, PALETTE.alley_stone, px + 3, py + 3, pw - 6, ph - 6, 2);
  for (let gx = px + 18; gx < px + pw - 4; gx += 16) line(ctx, PALETTE.gravel_b, gx, py + 4, gx, py + ph - 5, 1);
  for (let gy = py + 18; gy < py + ph - 4; gy += 16) line(ctx, PALETTE.gravel_b, px + 4, gy, px + pw - 5, gy, 1);

  rect(ctx, PALETTE.frame_dark, px + 5, py + 5, pw - 10, 20, 2);
  rect(ctx, "#9e543e", px + 6, py + 6, pw - 12, 18, 1);
  rect(ctx, PALETTE.slab_light, px + 6, py + 6, pw - 12, 4);

  const gx = px + 10, gy = py + 9;
  rect(ctx, PALETTE.bbq_iron, gx, gy, 22, 12, 2);
  const glow = Math.abs(Math.sin(animTime * 6.5)) * 2;
  circle(ctx, PALETTE.ember_red, gx + 6, gy + 6, 3);
  circle(ctx, PALETTE.flower_yellow, gx + 15, gy + 6, 2 + glow * 0.5);
  for (let rx = gx + 3; rx < gx + 20; rx += 4) line(ctx, "#bac2ca", rx, gy + 1, rx, gy + 10, 1);
  rect(ctx, "#bc482c", gx + 5, gy + 4, 6, 3, 1);
  rect(ctx, "#bc482c", gx + 12, gy + 6, 6, 3, 1);

  rect(ctx, PALETTE.wood_hi, px + 38, py + 10, 14, 9, 1);
  circle(ctx, PALETTE.frame_light, px + 44, py + 14, 3);

  const tx = px + 14, ty = py + 34, tw = pw - 28, th = 14;
  rect(ctx, PALETTE.wood_post, tx + 2, ty - 5, tw - 4, 4, 1);
  rect(ctx, PALETTE.wood_post, tx + 2, ty + th + 1, tw - 4, 4, 1);
  rect(ctx, PALETTE.frame_dark, tx - 1, ty - 1, tw + 2, th + 2, 2);
  rect(ctx, PALETTE.wood_rail, tx, ty, tw, th, 1);
  line(ctx, PALETTE.wood_dark, tx + 1, ty + th / 2, tx + tw - 2, ty + th / 2, 1);
  rect(ctx, "#eeece0", tx + tw / 2 - 6, ty + 1, 12, th - 2);
  circle(ctx, PALETTE.mower_body, tx + tw / 2, ty + th / 2, 2);

  for (let k = 0; k < 3; k++) {
    const t = (animTime * 0.9 + k * 0.33) % 1;
    circle(ctx, PALETTE.smoke_col, gx + 11 + Math.sin(t * Math.PI * 2 + k) * 4, gy - t * 11, Math.max(1, 3.2 - t * 2));
  }
}

function drawBigVeggieGarden(ctx, px, py, pw, ph) {
  rect(ctx, PALETTE.wood_dark, px + 2, py + 3, pw - 4, ph - 6, 3);
  rect(ctx, PALETTE.wood_rail, px + 3, py + 4, pw - 6, ph - 8, 2);
  const sx = px + 6, sy = py + 7, sw = pw - 12, sh = ph - 14;
  rect(ctx, PALETTE.veggie_soil, sx, sy, sw, sh, 1);
  for (const [cx, cy] of [[px + 2, py + 3], [px + pw - 7, py + 3], [px + 2, py + ph - 8], [px + pw - 7, py + ph - 8]]) {
    rect(ctx, PALETTE.wood_post, cx, cy, 5, 5, 1);
    rect(ctx, PALETTE.wood_hi, cx + 1, cy + 1, 3, 2);
  }
  const rows = [sy + 8, sy + sh / 2, sy + sh - 8];
  rows.forEach((ry, rIdx) => {
    line(ctx, PALETTE.wood_dark, sx + 3, ry + 3, sx + sw - 4, ry + 3, 2);
    for (let cx = sx + 9; cx < sx + sw - 6; cx += 13) {
      if (rIdx === 0) {
        circle(ctx, PALETTE.bush_dark, cx, ry, 5);
        circle(ctx, PALETTE.tall_blade_mid, cx, ry - 1, 4);
        circle(ctx, PALETTE.tall_blade_hi, cx - 1, ry - 2, 2);
      } else if (rIdx === 1) {
        poly(ctx, "#ec8022", [[cx - 3, ry], [cx + 3, ry], [cx, ry + 5]]);
        line(ctx, PALETTE.flower_stem, cx, ry, cx - 3, ry - 5, 2);
        line(ctx, PALETTE.tall_blade_hi, cx, ry, cx + 3, ry - 5, 2);
      } else {
        line(ctx, PALETTE.wood_hi, cx, ry - 6, cx, ry + 3, 2);
        circle(ctx, PALETTE.flower_stem, cx, ry - 2, 4);
        circle(ctx, PALETTE.flower_red, cx - 2, ry - 1, 2);
        circle(ctx, PALETTE.flower_red, cx + 2, ry - 3, 2);
      }
    }
  });
  const wx = sx + sw - 8, wy = sy + sh - 6;
  rect(ctx, "#3094d8", wx - 4, wy - 3, 7, 6, 1);
  line(ctx, "#98d4f8", wx - 4, wy, wx - 8, wy - 3, 2);
}

function drawPergola(ctx, px, py, pw, ph) {
  rect(ctx, PALETTE.slab_light, px + 5, py + 5, pw - 10, ph - 10, 2);
  strokeRect(ctx, PALETTE.frame_mid, px + 5, py + 5, pw - 10, ph - 10, 1, 2);
  for (const [cx, cy] of [[px + 5, py + 5], [px + pw - 10, py + 5], [px + 5, py + ph - 10], [px + pw - 10, py + ph - 10]]) {
    rect(ctx, PALETTE.wood_dark, cx, cy, 5, 5);
    rect(ctx, PALETTE.wood_post, cx + 1, cy + 1, 3, 3);
  }
  for (let sy = py + 9; sy < py + ph - 6; sy += 10) {
    rect(ctx, PALETTE.wood_dark, px + 3, sy, pw - 6, 4);
    rect(ctx, PALETTE.wood_rail, px + 4, sy + 1, pw - 8, 2);
  }
  for (const [vx, vy, col] of [
    [10, 10, PALETTE.flower_pink], [24, 12, PALETTE.flower_yellow], [42, 10, PALETTE.flower_pink], [52, 20, PALETTE.flower_pink],
    [12, 32, PALETTE.flower_pink], [30, 30, PALETTE.flower_yellow], [48, 42, PALETTE.flower_pink], [20, 48, PALETTE.flower_pink],
  ]) {
    if (vx < pw - 5 && vy < ph - 5) {
      circle(ctx, PALETTE.flower_stem, px + vx, py + vy, 4);
      circle(ctx, col, px + vx + 1, py + vy - 1, 2);
    }
  }
}

function drawGazebo(ctx, px, py, pw, ph) {
  rect(ctx, PALETTE.frame_dark, px + 4, py + 23, pw - 8, ph - 24, 4);
  rect(ctx, PALETTE.slab_light, px + 5, py + 24, pw - 10, ph - 26, 3);
  rect(ctx, PALETTE.alley_stone, px + pw / 2 - 9, py + ph - 4, 18, 4);
  const tblY = py + ph - 17;
  for (const cx of [px + pw / 2 - 12, px + pw / 2 + 12]) {
    circle(ctx, PALETTE.wood_dark, cx, tblY, 4);
    circle(ctx, PALETTE.wood_rail, cx, tblY, 3);
  }
  circle(ctx, PALETTE.wood_dark, px + pw / 2, tblY, 7);
  circle(ctx, PALETTE.wood_hi, px + pw / 2, tblY, 5);
  for (const pilX of [px + 8, px + pw - 12]) {
    rect(ctx, PALETTE.wood_dark, pilX - 1, py + 18, 6, ph - 22);
    rect(ctx, "#f2ece0", pilX, py + 18, 4, ph - 22);
  }
  const railY = py + ph - 10;
  rect(ctx, PALETTE.wood_rail, px + 12, railY, pw / 2 - 20, 3);
  rect(ctx, PALETTE.wood_rail, px + pw / 2 + 8, railY, pw / 2 - 20, 3);

  const eavesY = py + 21;
  const apex = [px + pw / 2, py + 3];
  const outer = [[px + 2, eavesY], [px + 12, py + 11], apex, [px + pw - 12, py + 11], [px + pw - 2, eavesY]];
  poly(ctx, PALETTE.house_roof, outer);
  poly(ctx, "#c24a3a", [[px + 2, eavesY], [px + 12, py + 11], apex, [px + pw / 2, eavesY]]);
  poly(ctx, "#8a2e24", [apex, [px + pw - 12, py + 11], [px + pw - 2, eavesY], [px + pw / 2, eavesY]]);
  line(ctx, PALETTE.wood_hi, apex[0], apex[1], px + pw / 2, eavesY, 2);
  line(ctx, "#e09876", apex[0], apex[1], px + 16, eavesY, 1);
  line(ctx, "#6c221c", apex[0], apex[1], px + pw - 16, eavesY, 1);
  poly(ctx, null, outer, PALETTE.frame_dark, 2);
  line(ctx, "#f2ece0", px + 4, eavesY + 1, px + pw - 4, eavesY + 1, 2);
  circle(ctx, PALETTE.flower_yellow, apex[0], apex[1] - 1, 3, PALETTE.frame_dark, 1);
}

export function drawMultiProp(ctx, code, x0, y0, wt, ht, animTime) {
  const px = x0 * TILE_SIZE, py = y0 * TILE_SIZE;
  const pw = wt * TILE_SIZE, ph = ht * TILE_SIZE;

  switch (code) {
    case "HOUSE": drawHouse(ctx, px, py, pw, ph, animTime); break;
    case "BIG_SHED": drawBigShed(ctx, px, py, pw, ph); break;
    case "BIG_POOL": drawBigPool(ctx, px, py, pw, ph, x0, y0, animTime); break;
    case "TENNIS_COURT": drawTennisCourt(ctx, px, py, pw, ph, x0, y0, animTime); break;
    case "PETANQUE_COURT": drawPetanqueCourt(ctx, px, py, pw, ph); break;
    case "BIG_DECK": drawBigDeck(ctx, px, py, pw, ph); break;
    case "BIG_GREENHOUSE": drawBigGreenhouse(ctx, px, py, pw, ph); break;
    case "KOI_POND": drawPondCommon(ctx, px, py, pw, ph, x0, animTime, 2); break;
    case "WIDE_POND": drawPondCommon(ctx, px, py, pw, ph, x0, animTime, 3); break;
    case "KIDS_PLAYGROUND": drawKidsPlayground(ctx, px, py, pw, ph, animTime); break;
    case "BBQ_PATIO": drawBbqPatio(ctx, px, py, pw, ph, animTime); break;
    case "BIG_VEGGIE_GARDEN": drawBigVeggieGarden(ctx, px, py, pw, ph); break;
    case "PERGOLA": drawPergola(ctx, px, py, pw, ph); break;
    case "GAZEBO": drawGazebo(ctx, px, py, pw, ph); break;
    case "WIDE_STONE_PATH":
      rect(ctx, PALETTE.frame_dark, px + 1, py + 3, pw - 2, ph - 6, 3);
      rect(ctx, PALETTE.alley_stone, px + 2, py + 4, pw - 4, ph - 8, 2);
      for (let sx = px + 12; sx < px + pw - 6; sx += 14) {
        line(ctx, PALETTE.gravel_b, sx, py + 5, sx, py + ph - 6, 1);
        line(ctx, PALETTE.alley_hi, sx + 1, py + 6, sx + 1, py + ph - 7, 1);
      }
      break;
    case "LONG_HEDGE": {
      const sw = Math.sin(animTime * 2.2 + x0) * 1.2;
      rect(ctx, PALETTE.hedge_dark, px + 2, py + 6 + sw, pw - 4, ph - 10, 4);
      rect(ctx, PALETTE.hedge_mid, px + 4, py + 8 + sw, pw - 8, ph - 14, 3);
      for (let bx = px + 10; bx < px + pw - 8; bx += 14) {
        circle(ctx, PALETTE.hedge_hi, bx, py + 11 + sw, 4);
        circle(ctx, PALETTE.hedge_mid, bx + 5, py + 15 + sw, 3);
      }
      line(ctx, PALETTE.hedge_hi, px + 6, py + 10 + sw, px + pw - 7, py + 10 + sw, 2);
      break;
    }
  }
}
