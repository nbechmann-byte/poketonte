import {
  DIRS,
  MULTI_TILE_MAP,
  NON_WALKABLE_CELLS,
  SHOP_UPGRADE_MAP,
} from "./config.js?v=9";

export const COMBO_WINDOW_SEC = 1.35;
export const STAR_SPEED_RATIO = 0.30;
export const STAR_COMBO_TARGET = 8;

export function isCellBlocking(cell) {
  if (NON_WALKABLE_CELLS.has(cell)) return true;
  if (MULTI_TILE_MAP[cell]) return Boolean(MULTI_TILE_MAP[cell][4]);
  return false;
}

export function isCellSafeForAuto(cell, tool) {
  if (isCellBlocking(cell)) return false;
  if (tool === "mower" && (cell === "F" || cell === "R")) return false;
  return true;
}

/**
 * Computes the shortest safe path from state.player_tile to [targetX, targetY].
 * Avoids blocking tiles and (when using mower) flowers (F) & brambles (R).
 * If tapping a dead tree (T) with chainsaw, navigates adjacent to it and returns faceTarget.
 */
export function findSafePath(state, targetX, targetY, tool) {
  const grid = state.grid;
  const rows = grid.length;
  const cols = grid[0].length;
  if (targetX < 0 || targetX >= cols || targetY < 0 || targetY >= rows) return null;

  const [sx, sy] = state.player_tile;
  if (sx === targetX && sy === targetY) return { path: [], faceTarget: null };

  const targetCell = grid[targetY][targetX];
  let goals = new Set();
  let faceTarget = null;

  if (targetCell === "T" && tool === "chainsaw") {
    faceTarget = [targetX, targetY];
    for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
      const ax = targetX + dx;
      const ay = targetY + dy;
      if (ax >= 0 && ax < cols && ay >= 0 && ay < rows && isCellSafeForAuto(grid[ay][ax], tool)) {
        if (ax === sx && ay === sy) return { path: [], faceTarget };
        goals.add(`${ax},${ay}`);
      }
    }
  } else if (isCellSafeForAuto(targetCell, tool)) {
    goals.add(`${targetX},${targetY}`);
  } else {
    // Allow approaching an adjacent safe cell when tapping a decor/border edge
    for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
      const ax = targetX + dx;
      const ay = targetY + dy;
      if (ax >= 0 && ax < cols && ay >= 0 && ay < rows && isCellSafeForAuto(grid[ay][ax], tool)) {
        if (ax === sx && ay === sy) return { path: [], faceTarget: null };
        goals.add(`${ax},${ay}`);
      }
    }
  }

  if (goals.size === 0) return null;

  const queue = [[sx, sy]];
  const parent = new Map();
  const startKey = `${sx},${sy}`;
  parent.set(startKey, null);
  let head = 0;
  let reachedKey = null;

  const dirs = [[0, -1], [0, 1], [-1, 0], [1, 0]];
  while (head < queue.length) {
    const [cx, cy] = queue[head++];
    const cKey = `${cx},${cy}`;
    if (goals.has(cKey)) {
      reachedKey = cKey;
      break;
    }
    for (const [dx, dy] of dirs) {
      const nx = cx + dx;
      const ny = cy + dy;
      if (nx < 0 || nx >= cols || ny < 0 || ny >= rows) continue;
      const nKey = `${nx},${ny}`;
      if (parent.has(nKey)) continue;
      if (!isCellSafeForAuto(grid[ny][nx], tool)) continue;
      parent.set(nKey, [cx, cy]);
      queue.push([nx, ny]);
    }
  }

  if (!reachedKey) return null;

  const path = [];
  let curKey = reachedKey;
  while (curKey && curKey !== startKey) {
    const [xStr, yStr] = curKey.split(",");
    path.push([Number(xStr), Number(yStr)]);
    const prev = parent.get(curKey);
    curKey = prev ? `${prev[0]},${prev[1]}` : null;
  }
  path.reverse();
  return { path, faceTarget };
}

export function tokenizeGridRow(row) {
  if (Array.isArray(row)) return row.map(String);
  const s = String(row).trim();
  if (s.includes(" ")) return s.split(" ").filter(Boolean);
  const tokens = [];
  for (let i = 0; i < s.length; ) {
    if (s[i] === "G" && s[i + 1] === "L") {
      tokens.push("GL");
      i += 2;
    } else {
      tokens.push(s[i]);
      i += 1;
    }
  }
  return tokens;
}

export function normalizeGrid(rawGrid) {
  if (!Array.isArray(rawGrid) || rawGrid.length < 3) return [["#"]];
  const tokenized = rawGrid.map(tokenizeGridRow);
  const maxW = Math.max(...tokenized.map((r) => r.length));
  return tokenized.map((r) =>
    r.length < maxW ? [...r, ...Array(maxW - r.length).fill("#")] : r
  );
}

export function extractMultiPropsFromGrid(grid) {
  const rows = grid.length;
  const cols = grid[0].length;
  const seen = new Set();
  const props = [];

  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const key = `${x},${y}`;
      if (seen.has(key)) continue;
      const code = grid[y][x];
      const spec = MULTI_TILE_MAP[code];
      if (!spec) continue;
      const [, , specW, specH] = spec;

      let wRun = 0;
      while (
        x + wRun < cols &&
        wRun < specW &&
        grid[y][x + wRun] === code &&
        !seen.has(`${x + wRun},${y}`)
      ) {
        wRun++;
      }

      let hRun = 0;
      while (y + hRun < rows && hRun < specH) {
        let rowOk = true;
        for (let xx = x; xx < x + wRun; xx++) {
          if (grid[y + hRun][xx] !== code || seen.has(`${xx},${y + hRun}`)) {
            rowOk = false;
            break;
          }
        }
        if (!rowOk) break;
        hRun++;
      }

      for (let yy = y; yy < y + hRun; yy++) {
        for (let xx = x; xx < x + wRun; xx++) {
          seen.add(`${xx},${yy}`);
        }
      }
      props.push({ code, x, y, w: wRun, h: hRun });
    }
  }
  return props;
}

function inferSpawnUnderlay(norm, sx, sy) {
  const rows = norm.length;
  for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
    const nx = sx + dx;
    const ny = sy + dy;
    if (ny >= 0 && ny < rows && nx >= 0 && nx < norm[ny].length) {
      const nbr = norm[ny][nx];
      if (nbr === "P" || nbr === "5" || nbr === "6" || nbr === "9") return nbr;
    }
  }
  return "g";
}

export function isChallengeLevelIndex(levelIdx) {
  return levelIdx >= 0 && (levelIdx + 1) % 10 === 0;
}

export function isSprinklerActive(animTime, sx, sy) {
  const phase = (animTime + sx * 0.65 + sy * 0.35) % 4.4;
  return phase < 2.2;
}

export function isTileSprayed(state, tx, ty, animTime) {
  if (!state.sprinklers || !state.sprinklers.length) return false;
  for (const [sx, sy] of state.sprinklers) {
    if (!isSprinklerActive(animTime, sx, sy)) continue;
    const manh = Math.abs(tx - sx) + Math.abs(ty - sy);
    if (manh <= 1) return true;
  }
  return false;
}

function injectLevelSprinklers(grid, levelIdx) {
  // Deterministic oscillating sprinklers introduced from level 15 onward
  if (levelIdx < 14) return;
  const rows = grid.length;
  const cols = grid[0].length;
  const cands = [];
  for (let y = 2; y < rows - 2; y++) {
    for (let x = 2; x < cols - 2; x++) {
      const c = grid[y][x];
      if (c === "P" || c === "5" || c === "6" || c === "9" || c === "g") {
        let openNbrs = 0;
        for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
          if (!isCellBlocking(grid[y + dy][x + dx])) openNbrs++;
        }
        if (openNbrs >= 3) cands.push([x, y]);
      }
    }
  }
  if (!cands.length) return;
  const wanted = levelIdx >= 40 ? 2 : 1;
  let placed = 0;
  let cursor = (levelIdx * 7 + 3) % cands.length;
  const chosen = [];
  for (let tries = 0; tries < cands.length && placed < wanted; tries++) {
    const [sx, sy] = cands[(cursor + tries * 5) % cands.length];
    if (chosen.some(([ox, oy]) => Math.abs(ox - sx) + Math.abs(oy - sy) < 5)) continue;
    grid[sy][sx] = "I";
    chosen.push([sx, sy]);
    placed++;
  }
}

export function parseLevel(levels, levelIdx, upgrades = null, customLevelObj = null) {
  const data = customLevelObj || levels[levelIdx];
  const norm = normalizeGrid(data.grid);
  const grid = [];
  let startPos = [1, 1];
  let grassCount = 0;
  let flowerCount = 0;
  let leavesCount = 0;
  let bramblesCount = 0;
  let bushesCount = 0;
  let hedgesCount = 0;
  let woodCount = 0;

  for (let y = 0; y < norm.length; y++) {
    const line = [];
    for (let x = 0; x < norm[y].length; x++) {
      const tok = norm[y][x];
      if (tok === "B") {
        startPos = [x, y];
        line.push(inferSpawnUnderlay(norm, x, y));
      } else if (tok === "GL") {
        line.push("GL");
        grassCount++;
        leavesCount++;
      } else {
        line.push(tok);
        if (tok === "V" || tok === "G") grassCount++;
        else if (tok === "F") flowerCount++;
        else if (tok === "L") leavesCount++;
        else if (tok === "R") bramblesCount++;
        else if (tok === "U") bushesCount++;
        else if (tok === "H") hedgesCount++;
        else if (tok === "T" || tok === "D") woodCount++;
      }
    }
    grid.push(line);
  }

  // Inject sprinklers for standard levels >= 15 if not already placed
  const hasSprinkler = grid.some((row) => row.includes("I"));
  if (!customLevelObj && !hasSprinkler) {
    injectLevelSprinklers(grid, levelIdx);
  }

  const sprinklers = [];
  for (let y = 0; y < grid.length; y++) {
    for (let x = 0; x < grid[y].length; x++) {
      if (grid[y][x] === "I") sprinklers.push([x, y]);
    }
  }

  const up = upgrades && typeof upgrades === "object" ? upgrades : {};
  const bagLvl = Math.max(0, Math.floor(up.bag || 0));
  const batLvl = Math.max(0, Math.floor(up.battery || 0));
  const toolsLvl = Math.max(0, Math.floor(up.tools || 0));
  const leafLvl = Math.max(0, Math.floor(up.leaf_bag || 0));

  const bagMax =
    Math.max(14, Math.floor(data.mower_bag_max || 14)) +
    bagLvl * SHOP_UPGRADE_MAP.bag.bonus_per_lvl;
  const leafBagMax =
    Math.max(8, Math.floor(data.leaf_bag_max || 8)) +
    leafLvl * SHOP_UPGRADE_MAP.leaf_bag.bonus_per_lvl;
  const woodBagMax = Math.max(4, Math.floor(data.wood_bag_max || 6)) + leafLvl * 2;
  const batBonus = batLvl * SHOP_UPGRADE_MAP.battery.bonus_per_lvl;
  const maxEnergy = Number(data.mower_energy || 30) + batBonus;
  const timeLimit = Math.max(1, Number(data.time_limit || 60));

  const isDaily = Boolean(data.is_daily);
  const isChallenge = Boolean(data.is_challenge || (!isDaily && isChallengeLevelIndex(levelIdx)));

  return {
    name: data.name || `Niveau ${levelIdx + 1}`,
    time_left: timeLimit,
    time_limit: timeLimit,
    energy: maxEnergy,
    max_energy: maxEnergy,
    mower_bag: 0,
    mower_bag_max: bagMax,
    leaf_bag: 0,
    leaf_bag_max: leafBagMax,
    wood_bag: 0,
    wood_bag_max: woodBagMax,
    stored_wood: 0,
    grid,
    multi_props: extractMultiPropsFromGrid(grid),
    sprinklers,
    wet_slow_timer: 0,
    player_tile: startPos,
    grass_remaining: grassCount,
    flowers_remaining: flowerCount,
    leaves_remaining: leavesCount,
    brambles_remaining: bramblesCount,
    bushes_remaining: bushesCount,
    hedges_remaining: hedgesCount,
    wood_remaining: woodCount,
    tool_speed_mult: 1 + toolsLvl * SHOP_UPGRADE_MAP.tools.bonus_per_lvl,
    mow_stripes: new Map(),
    mow_combo: 0,
    combo_timer: 0,
    best_combo: 0,
    combo_bonus: 0,
    optional_initial: 0,
    is_challenge: isChallenge,
    is_daily: isDaily,
    daily_date: data.daily_date || null,
    night: Boolean(data.night),
    session_grass_mowed: 0,
    session_trees_cut: 0,
    ran_out_of_fuel: false,
  };
}

export function getRemainingTaskTiles(state) {
  const tasks = [];
  const grid = state.grid;
  for (let y = 0; y < grid.length; y++) {
    for (let x = 0; x < grid[y].length; x++) {
      const c = grid[y][x];
      if (
        c === "G" || c === "V" || c === "GL" || c === "L" ||
        c === "F" || c === "R" || c === "U" || c === "H" ||
        c === "T" || c === "D"
      ) {
        tasks.push([x, y, c]);
      }
    }
  }
  return tasks;
}

export function getRecommendedTool(state, currentTool) {
  const hasGrass = state.grass_remaining > 0;
  const hasTrim =
    state.flowers_remaining > 0 ||
    (state.brambles_remaining || 0) > 0 ||
    (state.bushes_remaining || 0) > 0 ||
    (state.hedges_remaining || 0) > 0;
  const hasLeaves = state.leaves_remaining > 0;
  let hasDeadTree = false;
  let hasWoodPile = false;
  for (const row of state.grid) {
    for (const c of row) {
      if (c === "T") hasDeadTree = true;
      else if (c === "D") hasWoodPile = true;
    }
  }
  const hasCarriedWood = state.wood_bag > 0;

  if (currentTool === "mower") {
    if (hasGrass && state.energy >= 1) return null;
    if (hasGrass && state.energy < 1) return "scissors";
    if (hasTrim) return "scissors";
    if (hasLeaves) return "rake_shovel";
    if (hasDeadTree) return "chainsaw";
    if (hasWoodPile || hasCarriedWood) return "wheelbarrow";
    return null;
  }
  if (currentTool === "scissors") {
    if (hasTrim || (hasGrass && state.energy < 1)) return null;
    if (hasGrass) return "mower";
    if (hasLeaves) return "rake_shovel";
    if (hasDeadTree) return "chainsaw";
    if (hasWoodPile || hasCarriedWood) return "wheelbarrow";
    return null;
  }
  if (currentTool === "rake_shovel") {
    if (hasLeaves) return null;
    if (hasGrass && state.energy >= 1) return "mower";
    if (hasTrim) return "scissors";
    if (hasDeadTree) return "chainsaw";
    if (hasWoodPile || hasCarriedWood) return "wheelbarrow";
    return null;
  }
  if (currentTool === "chainsaw") {
    if (hasDeadTree) return null;
    if (hasWoodPile || hasCarriedWood) return "wheelbarrow";
    if (hasGrass && state.energy >= 1) return "mower";
    if (hasTrim) return "scissors";
    if (hasLeaves) return "rake_shovel";
    return null;
  }
  if (currentTool === "wheelbarrow") {
    if (hasWoodPile || hasCarriedWood) return null;
    if (hasDeadTree) return "chainsaw";
    if (hasGrass && state.energy >= 1) return "mower";
    if (hasTrim) return "scissors";
    if (hasLeaves) return "rake_shovel";
    return null;
  }
  return null;
}

export function isLevelWon(state) {
  return (
    state.grass_remaining <= 0 &&
    state.flowers_remaining <= 0 &&
    state.leaves_remaining <= 0 &&
    (state.brambles_remaining || 0) <= 0 &&
    (state.bushes_remaining || 0) <= 0 &&
    (state.hedges_remaining || 0) <= 0 &&
    (state.wood_remaining || 0) <= 0
  );
}

export function updateComboTimer(state, dt) {
  if (state.combo_timer > 0) {
    state.combo_timer = Math.max(0, state.combo_timer - dt);
    if (state.combo_timer <= 0) state.mow_combo = 0;
  }
}

export function getToolSpeed(state, tool) {
  const mult = state.tool_speed_mult || 1;
  const wetMult = state.wet_slow_timer > 0 ? 0.58 : 1.0;
  if (tool === "mower") return 7.5 * wetMult;
  if (tool === "rake_shovel" || tool === "wheelbarrow") return 6.0 * mult * wetMult;
  return 3.4 * mult * wetMult;
}

function scaledCooldown(state, base) {
  return base / Math.max(1, state.tool_speed_mult || 1);
}

export function countRemainingOptionalChores() {
  return { remaining: 0, hasOptional: false };
}

export function evaluateLevelStars(state) {
  const comboOk = state.best_combo >= STAR_COMBO_TARGET;
  const speedOk = state.time_left >= state.time_limit * STAR_SPEED_RATIO;
  const stars = 1 + (comboOk ? 1 : 0) + (speedOk ? 1 : 0);
  return {
    stars,
    finitions_ok: comboOk,
    finitions_label: `Série x${STAR_COMBO_TARGET}+`,
    speed_ok: speedOk,
    remaining_chores: 0,
    has_optional: false,
  };
}

function emptyResult() {
  return {
    moved: false,
    target: null,
    cooldown: 0,
    lost_reason: null,
    particles: [],
    sfx: [],
    texts: [],
    shake: null,
  };
}

function registerMowCombo(state, nx, ny, res) {
  state.mow_combo++;
  state.combo_timer = COMBO_WINDOW_SEC;
  if (state.mow_combo > state.best_combo) state.best_combo = state.mow_combo;
  if (state.mow_combo >= 3) {
    state.combo_bonus += Math.min(25, (state.mow_combo - 2) * 3);
  }
  if ([5, 10, 15, 20, 30, 40, 50].includes(state.mow_combo)) {
    res.texts.push([nx, ny, `SÉRIE x${state.mow_combo} !`, "#ffe85c"]);
  }
}

export function tryCutFacingDeadTree(state, facing, tool) {
  const res = emptyResult();
  if (tool !== "chainsaw") return res;
  const grid = state.grid;
  const [px, py] = state.player_tile;
  const [dx, dy] = DIRS[facing];
  const tx = px + dx;
  const ty = py + dy;
  if (ty >= 0 && ty < grid.length && tx >= 0 && tx < grid[ty].length && grid[ty][tx] === "T") {
    grid[ty][tx] = "D";
    state.session_trees_cut = (state.session_trees_cut || 0) + 1;
    res.particles.push([tx, ty, "T", [dx, dy]]);
    res.sfx.push(["chainsaw", 0]);
    res.shake = [4.5, 0.2];
    res.texts.push([tx, ty, "COUPÉ !", "#ffdc80"]);
    res.cooldown = scaledCooldown(state, 0.22);
  }
  return res;
}

export function resolveStep(state, chosenDir, tool) {
  const res = emptyResult();
  const grid = state.grid;
  const [dx, dy] = DIRS[chosenDir];
  const nx = state.player_tile[0] + dx;
  const ny = state.player_tile[1] + dy;

  if (ny < 0 || ny >= grid.length || nx < 0 || nx >= grid[ny].length) return res;
  const cell = grid[ny][nx];

  if (cell === "T") {
    if (tool === "chainsaw") {
      grid[ny][nx] = "D";
      state.session_trees_cut = (state.session_trees_cut || 0) + 1;
      res.particles.push([nx, ny, "T", [dx, dy]]);
      res.sfx.push(["chainsaw", 0]);
      res.shake = [4.5, 0.2];
      res.texts.push([nx, ny, "COUPÉ !", "#ffdc80"]);
      res.cooldown = scaledCooldown(state, 0.22);
    }
    return res;
  }

  if (isCellBlocking(cell)) return res;

  if (cell === "W") {
    let emptied = false;
    if (state.mower_bag > 0) {
      state.mower_bag = 0;
      emptied = true;
    }
    if (state.leaf_bag > 0) {
      state.leaf_bag = 0;
      emptied = true;
    }
    if (emptied) {
      res.particles.push([nx, ny, "W", [0, 0]]);
      res.sfx.push(["bin_empty", 0]);
      res.shake = [1.8, 0.1];
      res.texts.push([nx, ny, "BAC VIDÉ !", "#84f094"]);
    }
    res.moved = true;
    res.target = [nx, ny];
    return res;
  }

  if (cell === "S") {
    if (state.wood_bag > 0) {
      const dep = state.wood_bag;
      state.stored_wood += dep;
      state.wood_bag = 0;
      state.wood_remaining = Math.max(0, (state.wood_remaining || 0) - dep);
      res.particles.push([nx, ny, "S", [0, 0]]);
      res.sfx.push(["bin_empty", 0]);
      res.shake = [2.0, 0.1];
      res.texts.push([nx, ny, `BOIS +${dep}`, "#f8d47c"]);
    }
    res.moved = true;
    res.target = [nx, ny];
    return res;
  }

  if (cell === "D") {
    if (tool === "wheelbarrow" && state.wood_bag < state.wood_bag_max) {
      state.wood_bag = Math.min(state.wood_bag_max, state.wood_bag + 1);
      grid[ny][nx] = "g";
      res.particles.push([nx, ny, "D", [dx, dy]]);
      res.sfx.push(["wood_pick", 0]);
      res.texts.push([nx, ny, "BOIS +1", "#ecc078"]);
      res.moved = true;
      res.target = [nx, ny];
      res.cooldown = scaledCooldown(state, 0.14);
    }
    return res;
  }

  if (cell === "U" || cell === "H") {
    if (tool === "scissors") {
      grid[ny][nx] = cell === "U" ? "u" : "h";
      if (cell === "U") state.bushes_remaining = Math.max(0, (state.bushes_remaining || 0) - 1);
      else state.hedges_remaining = Math.max(0, (state.hedges_remaining || 0) - 1);
      res.particles.push([nx, ny, cell, [dx, dy]]);
      res.sfx.push(["snip", 0]);
      res.texts.push([nx, ny, "TAILLÉ !", "#a8f498"]);
      res.moved = true;
      res.target = [nx, ny];
      res.cooldown = scaledCooldown(state, 0.22);
    }
    return res;
  }

  if (cell === "F") {
    if (tool === "mower") {
      grid[ny][nx] = ".";
      res.particles.push([nx, ny, "F", [dx, dy]]);
      res.sfx.push(["lose", 0]);
      res.shake = [7.0, 0.3];
      res.lost_reason = "Fleurs écrasées par la tondeuse !";
      return res;
    }
    if (tool === "scissors") {
      grid[ny][nx] = "f";
      state.flowers_remaining = Math.max(0, state.flowers_remaining - 1);
      res.particles.push([nx, ny, "F", [dx, dy]]);
      res.sfx.push(["snip", 0]);
      res.moved = true;
      res.target = [nx, ny];
      res.cooldown = scaledCooldown(state, 0.22);
      return res;
    }
    return res;
  }

  if (cell === "R") {
    if (tool === "scissors") {
      grid[ny][nx] = "g";
      state.brambles_remaining = Math.max(0, (state.brambles_remaining || 0) - 1);
      res.particles.push([nx, ny, "R", [dx, dy]]);
      res.sfx.push(["snip", 0]);
      res.moved = true;
      res.target = [nx, ny];
      res.cooldown = scaledCooldown(state, 0.24);
      return res;
    }
    if (tool === "mower") {
      res.sfx.push(["lose", 0]);
      res.shake = [7.0, 0.3];
      res.lost_reason = "Tondeuse bloquée dans les ronces !";
      return res;
    }
    return res;
  }

  if (cell === "L" || cell === "GL") {
    if (tool === "rake_shovel") {
      if (state.leaf_bag < state.leaf_bag_max) {
        state.leaf_bag = Math.min(state.leaf_bag_max, state.leaf_bag + 1);
        state.leaves_remaining = Math.max(0, state.leaves_remaining - 1);
        grid[ny][nx] = cell === "GL" ? "G" : "g";
        res.particles.push([nx, ny, "L", [dx, dy]]);
        res.sfx.push(["rake", 0]);
        res.moved = true;
        res.target = [nx, ny];
        res.cooldown = scaledCooldown(state, 0.14);
      } else {
        res.sfx.push(["bag_full", 0.45]);
        res.texts.push([nx, ny, "SAC PLEIN !", "#ff7060"]);
      }
    }
    return res;
  }

  if (cell === "V") {
    if (tool === "scissors") {
      grid[ny][nx] = "G";
      res.particles.push([nx, ny, "V", [dx, dy]]);
      res.sfx.push(["snip", 0]);
      res.moved = true;
      res.target = [nx, ny];
      res.cooldown = scaledCooldown(state, 0.22);
      return res;
    }
    if (tool === "mower" && state.energy >= 1) {
      if (state.mower_bag < state.mower_bag_max) {
        state.energy = Math.max(0, state.energy - 1);
        if (state.energy < 1) state.ran_out_of_fuel = true;
        state.mower_bag = Math.min(state.mower_bag_max, state.mower_bag + 1);
        state.session_grass_mowed = (state.session_grass_mowed || 0) + 1;
        grid[ny][nx] = "G";
        res.particles.push([nx, ny, "V", [dx, dy]]);
        res.sfx.push(["mow_tall", 0]);
        registerMowCombo(state, nx, ny, res);
      } else {
        res.sfx.push(["bag_full", 0.45]);
        res.texts.push([nx, ny, "BAC PLEIN !", "#ff7060"]);
      }
      res.moved = true;
      res.target = [nx, ny];
    }
    return res;
  }

  const hasMowerPower = state.energy >= 1;
  const canCutGrassNow =
    cell === "G" &&
    (tool === "scissors" ||
      (tool === "mower" && hasMowerPower && state.mower_bag < state.mower_bag_max));

  if (tool === "mower" && !hasMowerPower) return res;

  if (tool === "mower" && cell === "G" && canCutGrassNow) {
    state.energy = Math.max(0, state.energy - 1);
    if (state.energy < 1) state.ran_out_of_fuel = true;
  }

  let cutWithScissors = false;
  if (canCutGrassNow) {
    grid[ny][nx] = "g";
    state.grass_remaining = Math.max(0, state.grass_remaining - 1);
    state.session_grass_mowed = (state.session_grass_mowed || 0) + 1;
    state.mow_stripes.set(
      `${nx},${ny}`,
      chosenDir === "LEFT" || chosenDir === "RIGHT" ? "H" : "V"
    );
    res.particles.push([nx, ny, "G", [dx, dy]]);
    if (tool === "mower") {
      state.mower_bag = Math.min(state.mower_bag_max, state.mower_bag + 1);
      res.sfx.push(["mow", 0]);
      registerMowCombo(state, nx, ny, res);
    } else if (tool === "scissors") {
      res.sfx.push(["snip", 0]);
      cutWithScissors = true;
    }
  } else if (cell === "G" && tool === "mower" && state.mower_bag >= state.mower_bag_max) {
    res.sfx.push(["bag_full", 0.45]);
    res.texts.push([nx, ny, "BAC PLEIN !", "#ff7060"]);
  } else if (cell === "E" && state.energy < state.max_energy) {
    state.energy = Math.min(state.max_energy, state.energy + 12);
    grid[ny][nx] = "g";
    res.particles.push([nx, ny, "E", [0, 0]]);
    res.sfx.push(["battery", 0]);
    res.texts.push([nx, ny, "+12 ESS.", "#ffd454"]);
  }

  res.moved = true;
  res.target = [nx, ny];
  if (cutWithScissors) res.cooldown = scaledCooldown(state, 0.25);
  return res;
}
