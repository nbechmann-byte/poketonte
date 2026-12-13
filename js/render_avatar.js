import {
  BODY_STYLES,
  DIRS,
  HAT_STYLES,
  HEAD_STYLES,
  LEGS_STYLES,
  PALETTE,
} from "./config.js?v=9";
import { circle, ellipse, line, poly, rect, strokeRect } from "./render_tiles.js?v=9";

function drawBeerBottle(ctx, px, py, facing, bob) {
  const [dx, dy] = DIRS[facing];
  const sx = -dy, sy = dx;
  const bx = Math.round(px + dx * 7 + sx * 8);
  const by = Math.round(py + dy * 7 + sy * 6 - 1 - bob * 0.4);
  rect(ctx, PALETTE.frame_dark, bx - 1, by - 7, 4, 4);
  rect(ctx, PALETTE.beer_bottle_dark, bx - 1, by - 6, 4, 3);
  rect(ctx, PALETTE.beer_cap, bx - 1, by - 8, 4, 2);
  rect(ctx, PALETTE.frame_dark, bx - 3, by - 4, 7, 9, 2);
  rect(ctx, PALETTE.beer_bottle_green, bx - 2, by - 3, 5, 7, 1);
  rect(ctx, PALETTE.beer_label, bx - 2, by - 1, 5, 3);
}

function drawLeafSack(ctx, px, py, facing, bob, leafBag, leafBagMax) {
  const [dx, dy] = DIRS[facing];
  const bx = -dx, by = -dy, sxSide = -dy, sySide = dx;
  const sx = Math.round(px + bx * 7 - sxSide * 6);
  const sy = Math.round(py - 2 - bob * 0.4 + by * 3 - sySide * 4);
  const ratio = leafBagMax <= 0 ? 0 : Math.max(0, Math.min(1, leafBag / leafBagMax));
  const w = 8 + Math.round(ratio * 5);
  const h = 8 + Math.round(ratio * 5);
  const fill = leafBag > 0 ? PALETTE.leaf_sack_full : PALETTE.leaf_sack_empty;
  const rx = sx - w / 2, ry = sy - h / 2;
  ellipse(ctx, PALETTE.frame_dark, rx - 1, ry - 1, w + 2, h + 2);
  ellipse(ctx, fill, rx, ry, w, h);
  line(ctx, PALETTE.leaf_sack_tie, rx + 2, ry + 2, rx + w - 2, ry + 2, 2);
  line(ctx, "#ba925e", sx - 1, ry + 4, sx - 1, ry + h - 2, 1);
  if (ratio > 0) {
    circle(ctx, PALETTE.leaf_b, sx - 1, ry, 2);
    if (ratio >= 0.4) circle(ctx, PALETTE.leaf_a, sx + 2, ry, 2);
    if (ratio >= 0.75) circle(ctx, "#c64e26", sx, ry - 1, 2);
  }
}

export function drawToolInHand(ctx, px, py, facing, tool, stepAnim, animTime, woodBag = 0, goldMower = false) {
  const [dx, dy] = DIRS[facing];
  const perpX = -dy, perpY = dx;
  const bob = Math.abs(Math.sin(stepAnim * Math.PI)) * 2;

  if (tool === "mower") {
    const mx = Math.round(px + dx * 15);
    const my = Math.round(py + dy * 15 + bob * 0.35);
    for (const side of [-5, 5]) {
      const p1x = px + perpX * side, p1y = py + 1 + perpY * side;
      const p2x = mx - dx * 5 + perpX * (side * 0.85), p2y = my - dy * 5 + perpY * (side * 0.85);
      line(ctx, PALETTE.frame_dark, p1x, p1y, p2x, p2y, 3);
      line(ctx, goldMower ? "#ffe888" : "#b0bcc6", p1x, p1y, p2x, p2y, 1);
    }
    const bagX = mx - dx * 7, bagY = my - dy * 7;
    const bw = facing === "LEFT" || facing === "RIGHT" ? 7 : 10;
    const bh = facing === "LEFT" || facing === "RIGHT" ? 10 : 7;
    rect(ctx, PALETTE.frame_dark, bagX - bw / 2 - 1, bagY - bh / 2 - 1, bw + 2, bh + 2, 2);
    rect(ctx, goldMower ? "#584414" : "#30383c", bagX - bw / 2, bagY - bh / 2, bw, bh, 2);
    line(ctx, goldMower ? "#d4a834" : "#566268", bagX - bw / 2 + 1, bagY, bagX + bw / 2 - 1, bagY, 1);

    const w = facing === "LEFT" || facing === "RIGHT" ? 19 : 15;
    const h = facing === "LEFT" || facing === "RIGHT" ? 14 : 17;
    const rx = mx - w / 2, ry = my - h / 2;
    rect(ctx, goldMower ? "#9c6c10" : PALETTE.mower_deck, rx - 1, ry - 1, w + 2, h + 2, 5);
    rect(ctx, goldMower ? "#f4c02c" : PALETTE.mower_body, rx, ry, w, h, 4);
    line(ctx, goldMower ? "#fff6b0" : "#f87468", rx + 2, ry + 2, rx + w - 3, ry + 2, 1);
    strokeRect(ctx, PALETTE.mower_trim, rx, ry, w, h, 2, 4);

    rect(ctx, goldMower ? "#fff2a8" : PALETTE.mower_engine, mx - 4, my - 4, 8, 7, 2);
    strokeRect(ctx, PALETTE.mower_trim, mx - 4, my - 4, 8, 7, 1, 2);
    circle(ctx, PALETTE.frame_dark, mx, my - 1, 2);

    if (facing === "LEFT" || facing === "RIGHT") {
      for (const wy of [ry + 2, ry + h - 2]) {
        const wBig = rx - dx * 2 + (dx < 0 ? 2 : 0);
        const wSm = rx + w + dx * 2;
        circle(ctx, PALETTE.mower_wheel_big, wBig, wy, 3);
        circle(ctx, "#c0cad2", wBig, wy, 1);
        circle(ctx, PALETTE.mower_wheel_big, wSm, wy, 2);
      }
    } else {
      for (const wx of [rx + 3, rx + w - 3]) {
        const wBig = ry - dy * 2 + (dy < 0 ? 2 : 0);
        const wSm = ry + h + dy * 2;
        circle(ctx, PALETTE.mower_wheel_big, wx, wBig, 3);
        circle(ctx, "#c0cad2", wx, wBig, 1);
        circle(ctx, PALETTE.mower_wheel_big, wx, wSm, 2);
      }
    }
  } else if (tool === "scissors") {
    const sx = Math.round(px + dx * 11);
    const sy = Math.round(py + dy * 11 - bob * 0.45);
    const spread = 0.18 + Math.abs(Math.sin(animTime * 5)) * 0.28;
    const baseAng = Math.atan2(dy, dx);
    for (const delta of [-spread, spread]) {
      const ang = baseAng + delta;
      const hx = sx - Math.cos(ang) * 7, hy = sy - Math.sin(ang) * 7;
      line(ctx, PALETTE.frame_dark, sx, sy, hx, hy, 5);
      line(ctx, PALETTE.scissor_grip, sx, sy, hx, hy, 3);
      const tx = sx + Math.cos(ang) * 11, ty = sy + Math.sin(ang) * 11;
      line(ctx, PALETTE.frame_dark, sx, sy, tx, ty, 5);
      line(ctx, PALETTE.scissor_shadow, sx, sy, tx, ty, 3);
      line(ctx, PALETTE.scissor_blade, sx, sy, tx, ty, 1);
    }
    circle(ctx, PALETTE.frame_dark, sx, sy, 3);
    circle(ctx, PALETTE.flower_yellow, sx, sy, 1.8);
  } else if (tool === "rake_shovel") {
    const bx = Math.round(px + dx * 8), by = Math.round(py + dy * 8 - bob * 0.35);
    const tx = bx + dx * 10, ty = by + dy * 10;
    line(ctx, PALETTE.frame_dark, bx, by, tx, ty, 4);
    line(ctx, PALETTE.rake_handle, bx, by, tx, ty, 2);
    const b1x = tx - perpX * 6, b1y = ty - perpY * 6;
    const b2x = tx + perpX * 6, b2y = ty + perpY * 6;
    line(ctx, PALETTE.frame_dark, b1x, b1y, b2x, b2y, 4);
    line(ctx, PALETTE.rake_head, b1x, b1y, b2x, b2y, 2);
    for (const off of [-5, -2, 0, 2, 5]) {
      const x0 = tx + perpX * off, y0 = ty + perpY * off;
      line(ctx, PALETTE.frame_dark, x0, y0, x0 + dx * 4, y0 + dy * 4, 2);
      line(ctx, PALETTE.scissor_blade, x0, y0, x0 + dx * 4, y0 + dy * 4, 1);
    }
    const sbX = px + perpX * 6 + dx * 4, sbY = py + perpY * 6 + dy * 4 - bob * 0.35;
    const stX = sbX + dx * 7, stY = sbY + dy * 7;
    line(ctx, PALETTE.rake_handle, sbX, sbY, stX, stY, 2);
    poly(
      ctx,
      PALETTE.shovel_blade,
      [[stX - perpX * 3, stY - perpY * 3], [stX + perpX * 3, stY + perpY * 3], [stX + dx * 5, stY + dy * 5]],
      PALETTE.frame_dark,
      1
    );
  } else if (tool === "chainsaw") {
    const bx = Math.round(px + dx * 10), by = Math.round(py + dy * 10 - bob * 0.35);
    const tx = bx + dx * 12, ty = by + dy * 12;
    line(ctx, PALETTE.frame_dark, bx, by, tx, ty, 7);
    line(ctx, PALETTE.saw_metal, bx, by, tx, ty, 3);
    circle(ctx, PALETTE.frame_dark, tx, ty, 3);
    circle(ctx, PALETTE.saw_metal, tx, ty, 1);

    const shift = Math.floor(animTime * 18) % 2;
    for (let st = 3 + shift; st < 12; st += 3) {
      const cx = bx + dx * st, cy = by + dy * st;
      for (const sgn of [-3, 3]) rect(ctx, "#f4f8fc", cx + perpX * sgn - 1, cy + perpY * sgn - 1, 2, 2);
    }
    rect(ctx, PALETTE.frame_dark, bx - 6, by - 6, 12, 11, 3);
    rect(ctx, PALETTE.saw_body, bx - 5, by - 5, 10, 9, 2);
    line(ctx, "#fcb25c", bx - 4, by - 4, bx + 4, by - 4, 1);
    rect(ctx, PALETTE.frame_dark, bx - 2, by - 2, 4, 4, 1);
    line(ctx, PALETTE.frame_dark, bx - perpX * 5, by - perpY * 5, bx + perpX * 5, by + perpY * 5, 2);
  } else {
    const wx = Math.round(px + dx * 15), wy = Math.round(py + dy * 15 + bob * 0.35);
    for (const side of [-5, 5]) {
      const h1x = px + perpX * side, h1y = py + 1 + perpY * side;
      const h2x = wx + perpX * (side * 0.65), h2y = wy + perpY * (side * 0.65);
      line(ctx, PALETTE.frame_dark, h1x, h1y, h2x, h2y, 3);
      line(ctx, PALETTE.rake_handle, h1x, h1y, h2x, h2y, 1);
    }
    const pts =
      facing === "LEFT" || facing === "RIGHT"
        ? [[wx - dx * 6, wy - 5], [wx + dx * 8, wy - 7], [wx + dx * 6, wy + 4], [wx - dx * 5, wy + 4]]
        : [[wx - 7, wy - dy * 5], [wx + 7, wy - dy * 5], [wx + 9, wy + dy * 7], [wx - 9, wy + dy * 7]];
    poly(ctx, PALETTE.barrow_tray, pts);
    line(ctx, "#206ca8", pts[2][0], pts[2][1], pts[3][0], pts[3][1], 2);
    poly(ctx, null, pts, PALETTE.frame_dark, 2);
    line(ctx, PALETTE.barrow_rim, pts[0][0], pts[0][1], pts[1][0], pts[1][1], 2);

    if (woodBag > 0) {
      const logs = [[-4, -3, 8]];
      if (woodBag >= 2) logs.push([-3, -6, 7]);
      if (woodBag >= 3) logs.push([-2, -8, 6]);
      for (const [ox, oy, lw] of logs) {
        rect(ctx, PALETTE.frame_dark, wx + ox - 1, wy + oy - 1, lw + 2, 5, 1);
        rect(ctx, PALETTE.log_wood, wx + ox, wy + oy, lw, 3, 1);
        circle(ctx, PALETTE.log_end, wx + ox + lw - 1, wy + oy + 1.5, 1.2);
      }
    }
    const whX = wx + dx * 8, whY = wy + dy * 7 + (facing === "LEFT" || facing === "RIGHT" ? 3 : 0);
    circle(ctx, PALETTE.barrow_wheel, whX, whY, 4);
    circle(ctx, PALETTE.barrow_rim, whX, whY, 2);
    circle(ctx, PALETTE.frame_dark, whX, whY, 1);
  }
}

export function drawAvatar(
  ctx,
  px,
  py,
  facing,
  tool,
  isMoving,
  moveProgress,
  animTime,
  avatar,
  leafBag = 0,
  leafBagMax = 8,
  woodBag = 0,
  wetSlowTimer = 0
) {
  const [, headCol, headKind] = HEAD_STYLES[(avatar.head || 0) % HEAD_STYLES.length];
  const [, hatCol, hatAcc, hatKind] = HAT_STYLES[(avatar.hat || 0) % HAT_STYLES.length];
  const [, shirtCol, stripeCol, bodyKind] = BODY_STYLES[(avatar.body || 0) % BODY_STYLES.length];
  const [, pantsCol, legsKind] = LEGS_STYLES[(avatar.legs || 0) % LEGS_STYLES.length];

  const stepPhase = isMoving ? moveProgress : 0;
  const bob = isMoving ? Math.round(Math.abs(Math.sin(stepPhase * Math.PI)) * 2.5) : 0;
  const ix = Math.round(px), iy = Math.round(py);
  const hasBeauf = bodyKind === "tank_beauf";

  ellipse(ctx, "rgba(22,34,22,0.28)", ix - 10, iy + 7, 20, 8);

  const headY = iy - 12 - bob;
  if (headKind === "woman_brown" || headKind === "woman_blonde") {
    const hair = headKind === "woman_brown" ? "#522e1c" : "#eecc54";
    rect(ctx, hair, ix - 7, headY - 3, 14, 11, 3);
  }

  const stride = isMoving ? Math.round(Math.sin(stepPhase * Math.PI) * 3) : 0;
  if (legsKind === "short_beauf") {
    rect(ctx, pantsCol, ix - 6, iy + 1 - stride / 2, 5, 4, 1);
    rect(ctx, pantsCol, ix + 1, iy + 1 + stride / 2, 5, 4, 1);
    rect(ctx, headCol, ix - 5, iy + 4 - stride, 3, 5);
    rect(ctx, headCol, ix + 2, iy + 4 + stride, 3, 5);
  } else if (legsKind === "short_woman") {
    rect(ctx, pantsCol, ix - 6, iy + 1 - stride / 2, 12, 4, 1);
    rect(ctx, headCol, ix - 5, iy + 4 - stride, 3, 5);
    rect(ctx, headCol, ix + 2, iy + 4 + stride, 3, 5);
  } else if (legsKind === "overalls") {
    rect(ctx, pantsCol, ix - 5, iy + 2 - stride, 4, 7, 1);
    rect(ctx, pantsCol, ix + 1, iy + 2 + stride, 4, 7, 1);
    rect(ctx, pantsCol, ix - 5, iy - 1 - bob, 10, 4);
  } else {
    rect(ctx, pantsCol, ix - 5, iy + 2 - stride, 4, 7, 1);
    rect(ctx, pantsCol, ix + 1, iy + 2 + stride, 4, 7, 1);
  }

  if (hasBeauf) {
    ellipse(ctx, headCol, ix - 5, iy - 3 - bob, 10, 5);
    rect(ctx, "#f8f8f2", ix - 5, iy - 7 - bob, 10, 5, 1);
    rect(ctx, "#f8f8f2", ix - 5, iy - 8 - bob, 2, 2);
    rect(ctx, "#f8f8f2", ix + 3, iy - 8 - bob, 2, 2);
    circle(ctx, stripeCol, ix + 1, iy - 2 - bob, 1);
  } else if (bodyKind === "plaid") {
    rect(ctx, shirtCol, ix - 6, iy - 6 - bob, 12, 9, 2);
    line(ctx, stripeCol, ix - 3, iy - 6 - bob, ix - 3, iy + 2 - bob, 1);
    line(ctx, stripeCol, ix + 3, iy - 6 - bob, ix + 3, iy + 2 - bob, 1);
    line(ctx, stripeCol, ix - 6, iy - 2 - bob, ix + 5, iy - 2 - bob, 1);
  } else if (bodyKind === "top_woman") {
    rect(ctx, shirtCol, ix - 5, iy - 6 - bob, 10, 9, 2);
    line(ctx, stripeCol, ix, iy - 5 - bob, ix, iy + 2 - bob, 2);
  } else if (bodyKind === "champion") {
    // Royal Champion gold & navy jacket with bright shoulder epaulets
    rect(ctx, stripeCol, ix - 7, iy - 6 - bob, 14, 9, 2);
    rect(ctx, shirtCol, ix - 5, iy - 6 - bob, 10, 8, 2);
    rect(ctx, "#fff2a8", ix - 7, iy - 6 - bob, 3, 3, 1);
    rect(ctx, "#fff2a8", ix + 4, iy - 6 - bob, 3, 3, 1);
    line(ctx, stripeCol, ix, iy - 5 - bob, ix, iy + 2 - bob, 2);
  } else {
    rect(ctx, shirtCol, ix - 6, iy - 6 - bob, 12, 9, 2);
    line(ctx, stripeCol, ix, iy - 5 - bob, ix, iy + 2 - bob, 2);
  }

  if (headKind === "robot") {
    rect(ctx, headCol, ix - 6, headY - 5, 12, 10, 2);
    strokeRect(ctx, PALETTE.frame_dark, ix - 6, headY - 5, 12, 10, 1, 2);
  } else if (headKind === "alien") {
    ellipse(ctx, headCol, ix - 7, headY - 6, 14, 12);
  } else {
    circle(ctx, headCol, ix, headY, 6);
  }

  if (headKind === "woman_brown" || headKind === "woman_blonde") {
    const hair = headKind === "woman_brown" ? "#522e1c" : "#eecc54";
    ctx.strokeStyle = hair;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(ix, headY - 2, 5.5, Math.PI, Math.PI * 2);
    ctx.stroke();
  }

  if (headKind === "redneck" || headKind === "bearded" || hatKind === "bob" || hatKind === "cowboy" || hasBeauf) {
    if (facing !== "UP") {
      const mOff = facing === "LEFT" ? -2 : facing === "RIGHT" ? 2 : 0;
      rect(ctx, "#4c2c16", ix - 4 + mOff, headY + 1, 8, 3, 1);
      if (headKind === "bearded") rect(ctx, "#4c2c16", ix - 4 + mOff, headY + 3, 8, 3, 2);
    }
  }

  if (hatKind === "cap") {
    rect(ctx, hatCol, ix - 6, headY - 7, 12, 5, 2);
    rect(ctx, hatAcc, ix - 2, headY - 6, 4, 2);
    strokeRect(ctx, PALETTE.frame_dark, ix - 6, headY - 7, 12, 5, 1, 2);
  } else if (hatKind === "trucker") {
    rect(ctx, hatCol, ix - 6, headY - 7, 12, 4, 1);
    rect(ctx, hatAcc, ix - 5, headY - 7, 6, 4);
    strokeRect(ctx, PALETTE.frame_dark, ix - 6, headY - 7, 12, 4, 1, 1);
    rect(ctx, hatCol, ix - 7, headY - 4, 14, 2);
  } else if (hatKind === "bob") {
    rect(ctx, hatCol, ix - 6, headY - 9, 12, 5, 2);
    rect(ctx, hatAcc, ix - 6, headY - 5, 12, 2);
    strokeRect(ctx, PALETTE.frame_dark, ix - 6, headY - 9, 12, 5, 1, 2);
    rect(ctx, hatCol, ix - 10, headY - 4, 20, 2, 1);
    strokeRect(ctx, PALETTE.frame_dark, ix - 10, headY - 4, 20, 2, 1, 1);
  } else if (hatKind === "cowboy") {
    rect(ctx, hatCol, ix - 5, headY - 9, 10, 5, 2);
    rect(ctx, hatAcc, ix - 5, headY - 5, 10, 2);
    strokeRect(ctx, PALETTE.frame_dark, ix - 5, headY - 9, 10, 5, 1, 2);
    rect(ctx, hatCol, ix - 10, headY - 4, 20, 3, 1);
    strokeRect(ctx, PALETTE.frame_dark, ix - 10, headY - 4, 20, 3, 1, 1);
  } else if (hatKind === "sunhat") {
    rect(ctx, hatCol, ix - 9, headY - 4, 18, 3, 1);
    strokeRect(ctx, PALETTE.frame_dark, ix - 9, headY - 4, 18, 3, 1, 1);
    rect(ctx, hatCol, ix - 5, headY - 8, 10, 5, 2);
    strokeRect(ctx, PALETTE.frame_dark, ix - 5, headY - 8, 10, 5, 1, 2);
    circle(ctx, hatAcc, ix + 3, headY - 5, 2);
  } else if (hatKind === "band") {
    rect(ctx, hatCol, ix - 6, headY - 5, 12, 3);
    rect(ctx, hatAcc, ix - 2, headY - 5, 4, 3);
    line(ctx, hatCol, ix + 6, headY - 4, ix + 10, headY - 2, 2);
  } else if (hatKind === "antenna") {
    line(ctx, PALETTE.frame_dark, ix, headY - 5, ix, headY - 11, 2);
    circle(ctx, PALETTE.frame_dark, ix, headY - 12, 3);
    circle(ctx, hatAcc, ix, headY - 12, 2);
  } else if (hatKind === "straw") {
    // Wide golden straw gardener hat with red ribbon
    rect(ctx, hatCol, ix - 11, headY - 4, 22, 3, 2);
    strokeRect(ctx, PALETTE.frame_dark, ix - 11, headY - 4, 22, 3, 1, 2);
    rect(ctx, hatCol, ix - 6, headY - 9, 12, 5, 2);
    rect(ctx, hatAcc, ix - 6, headY - 5, 12, 2);
    strokeRect(ctx, PALETTE.frame_dark, ix - 6, headY - 9, 12, 5, 1, 2);
  } else if (hatKind === "crown") {
    // Gleaming golden 3-peak crown with jewel
    poly(
      ctx,
      hatCol,
      [
        [ix - 6, headY - 4],
        [ix - 7, headY - 10],
        [ix - 3, headY - 7],
        [ix, headY - 11],
        [ix + 3, headY - 7],
        [ix + 7, headY - 10],
        [ix + 6, headY - 4],
      ],
      PALETTE.frame_dark,
      1
    );
    circle(ctx, hatAcc, ix, headY - 6, 1.5);
    circle(ctx, "#48d888", ix - 4, headY - 6, 1.1);
    circle(ctx, "#48d888", ix + 4, headY - 6, 1.1);
  }

  const eyeR = headKind === "alien" ? 2 : 1.2;
  if (facing === "DOWN") {
    circle(ctx, PALETTE.frame_dark, ix - 2, headY, eyeR);
    circle(ctx, PALETTE.frame_dark, ix + 2, headY, eyeR);
    if (hatKind === "cap" || hatKind === "trucker") rect(ctx, hatCol, ix - 6, headY - 3, 12, 2);
  } else if (facing === "LEFT") {
    circle(ctx, PALETTE.frame_dark, ix - 3, headY, eyeR);
    if (hatKind === "cap" || hatKind === "trucker") rect(ctx, hatCol, ix - 8, headY - 3, 6, 2);
  } else if (facing === "RIGHT") {
    circle(ctx, PALETTE.frame_dark, ix + 3, headY, eyeR);
    if (hatKind === "cap" || hatKind === "trucker") rect(ctx, hatCol, ix + 2, headY - 3, 6, 2);
  }

  if (wetSlowTimer > 0) {
    // Water splash droplets around wet slowed player
    const drip = (animTime * 10) % 6;
    circle(ctx, "#7cd8ff", ix - 8, iy - 4 + drip, 2);
    circle(ctx, "#d8f6ff", ix + 8, iy - 8 + ((drip + 3) % 6), 1.8);
  }

  if (tool) {
    if (tool === "rake_shovel") drawLeafSack(ctx, ix, iy, facing, bob, leafBag, leafBagMax);
    drawToolInHand(ctx, ix, iy, facing, tool, stepPhase, animTime, woodBag, Boolean(avatar?.gold_mower));
    if (hasBeauf && tool !== "mower" && tool !== "wheelbarrow" && tool !== "rake_shovel") {
      drawBeerBottle(ctx, ix, iy, facing, bob);
    }
  }
}
