// Deterministic daily garden generator (identical worldwide for a given YYYY-MM-DD date)
import { isCellBlocking } from "./logic.js?v=9";

export function getTodayDateKey(dateObj = new Date()) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, "0");
  const d = String(dateObj.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function hashDateKey(dateKey) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < dateKey.length; i++) {
    h ^= dateKey.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h || 1;
}

function makeSeededRng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function pick(rng, arr) {
  return arr[Math.floor(rng() * arr.length)];
}

export function generateDailyLevel(dateKey = getTodayDateKey()) {
  const seed = hashDateKey(`POKETONTE-DAILY-${dateKey}`);
  const rng = makeSeededRng(seed);

  const cols = 16;
  const rows = 10;
  const themes = [
    { name: "Villa du Jour", arch: "Villa & Piscine", path: "P", props: ["HOUSE", "BIG_POOL"], nightChance: 0.25 },
    { name: "Parc du Jour", arch: "Parc Public", path: "5", props: ["GAZEBO", "KOI_POND"], nightChance: 0.3 },
    { name: "Potager du Jour", arch: "Potager & Verger", path: "6", props: ["BIG_GREENHOUSE", "BIG_VEGGIE_GARDEN"], nightChance: 0.2 },
    { name: "Domaine du Jour", arch: "Domaine Boisé", path: "9", props: ["BIG_SHED", "BBQ_PATIO"], nightChance: 0.35 },
  ];
  const theme = pick(rng, themes);
  const isNight = rng() < theme.nightChance;

  // Initialize bordered grid with tall grass interior
  const grid = Array.from({ length: rows }, (_, y) =>
    Array.from({ length: cols }, (_, x) =>
      x === 0 || y === 0 || x === cols - 1 || y === rows - 1 ? "#" : "G"
    )
  );

  // Carve main horizontal & vertical garden walkways so every corner stays connected
  const midY = 4 + Math.floor(rng() * 2); // 4 or 5
  const midX = 7 + Math.floor(rng() * 3); // 7, 8, or 9
  for (let x = 1; x < cols - 1; x++) grid[midY][x] = theme.path;
  for (let y = 1; y < rows - 1; y++) grid[y][midX] = theme.path;

  // Place 1 multi-tile scenic centerpiece in top-left or top-right quadrant
  const propCode = pick(rng, theme.props);
  const propW = propCode === "HOUSE" || propCode === "BIG_POOL" || propCode === "BIG_VEGGIE_GARDEN" ? 3 : 2;
  const propH = 2;
  const placeLeft = rng() < 0.5;
  const px0 = placeLeft ? 1 : cols - 1 - propW;
  const py0 = 1;
  for (let y = py0; y < py0 + propH; y++) {
    for (let x = px0; x < px0 + propW; x++) {
      grid[y][x] = propCode;
    }
  }

  // Spawn on central walkway
  const spawnX = midX;
  const spawnY = midY;
  grid[spawnY][spawnX] = "B";

  // Helper to list interior grass tiles not adjacent to spawn
  const grassSpots = () => {
    const out = [];
    for (let y = 1; y < rows - 1; y++) {
      for (let x = 1; x < cols - 1; x++) {
        if (grid[y][x] === "G" && Math.abs(x - spawnX) + Math.abs(y - spawnY) > 1) {
          out.push([x, y]);
        }
      }
    }
    return out;
  };

  const placeRandom = (code, count) => {
    const spots = grassSpots();
    let placed = 0;
    while (placed < count && spots.length > 0) {
      const idx = Math.floor(rng() * spots.length);
      const [x, y] = spots.splice(idx, 1)[0];
      grid[y][x] = code;
      placed++;
    }
  };

  // Place bin (W) near path & wood storage (S)
  const pathSpots = [];
  for (let y = 1; y < rows - 1; y++) {
    for (let x = 1; x < cols - 1; x++) {
      if (grid[y][x] === theme.path) pathSpots.push([x, y]);
    }
  }
  const takePath = () => {
    if (!pathSpots.length) return null;
    const idx = Math.floor(rng() * pathSpots.length);
    return pathSpots.splice(idx, 1)[0];
  };

  const wPos = takePath();
  if (wPos) grid[wPos[1]][wPos[0]] = "W";
  const wPos2 = takePath();
  if (wPos2) grid[wPos2[1]][wPos2[0]] = "W";
  const sPos = takePath();
  if (sPos) grid[sPos[1]][sPos[0]] = "S";

  // Place 2 lanterns along paths for atmosphere (especially nice at night!)
  for (let i = 0; i < 2; i++) {
    const zSpot = grassSpots().find(([x, y]) => Math.abs(y - midY) === 1 && (x === 2 || x === cols - 3 || x === midX - 2 || x === midX + 2));
    if (zSpot) grid[zSpot[1]][zSpot[0]] = "Z";
  }

  // Place varied garden tasks
  placeRandom("V", 5 + Math.floor(rng() * 5));
  placeRandom("F", 3 + Math.floor(rng() * 3));
  placeRandom("R", 2 + Math.floor(rng() * 2));
  placeRandom("GL", 3 + Math.floor(rng() * 4));
  placeRandom("L", 2 + Math.floor(rng() * 3));
  placeRandom("U", 2 + Math.floor(rng() * 2));
  placeRandom("H", 2);
  if (sPos) placeRandom("T", 1 + Math.floor(rng() * 2));

  // Place 1-2 oscillating sprinklers (I) on walkway/open tiles
  const sprPos = takePath();
  if (sprPos) grid[sprPos[1]][sprPos[0]] = "I";

  // Ensure every task cell is reachable from spawn via BFS (replace unreachable ones with mowed grass)
  const visited = new Set([`${spawnX},${spawnY}`]);
  const q = [[spawnX, spawnY]];
  let head = 0;
  while (head < q.length) {
    const [cx, cy] = q[head++];
    for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
      const nx = cx + dx;
      const ny = cy + dy;
      if (nx <= 0 || nx >= cols - 1 || ny <= 0 || ny >= rows - 1) continue;
      const k = `${nx},${ny}`;
      if (visited.has(k)) continue;
      const c = grid[ny][nx];
      if (c === "T") {
        // Dead tree is reachable if adjacent tile is visited (already true here!)
        visited.add(k);
        continue;
      }
      if (isCellBlocking(c)) continue;
      visited.add(k);
      q.push([nx, ny]);
    }
  }

  let mowStepsNeeded = 0;
  let totalChores = 0;
  for (let y = 1; y < rows - 1; y++) {
    for (let x = 1; x < cols - 1; x++) {
      const c = grid[y][x];
      if (!visited.has(`${x},${y}`) && ["G", "V", "GL", "L", "F", "R", "U", "H", "T", "E"].includes(c)) {
        grid[y][x] = "g";
        continue;
      }
      if (c === "G" || c === "GL") {
        mowStepsNeeded += 1;
        totalChores += 1;
      } else if (c === "V") {
        mowStepsNeeded += 2;
        totalChores += 2;
      } else if (["L", "F", "R", "U", "H", "T"].includes(c)) {
        totalChores += 1;
      }
    }
  }

  // Place 1 fuel can (E) on a reachable grass tile and scale initial energy generously
  const eCandidates = [];
  for (let y = 1; y < rows - 1; y++) {
    for (let x = 1; x < cols - 1; x++) {
      if (grid[y][x] === "G" && visited.has(`${x},${y}`)) eCandidates.push([x, y]);
    }
  }
  let fuelPlaced = 0;
  if (eCandidates.length > 6) {
    const [ex, ey] = pick(rng, eCandidates);
    grid[ey][ex] = "E";
    mowStepsNeeded = Math.max(1, mowStepsNeeded - 1);
    fuelPlaced = 1;
  }

  const initialEnergy = Math.max(24, mowStepsNeeded + 12 - fuelPlaced * 8);
  const timeLimit = Math.max(75, Math.round(totalChores * 1.45 + 32));

  return {
    name: `Jardin du Jour (${dateKey})`,
    archetype: theme.arch,
    grid,
    time_limit: timeLimit,
    mower_energy: initialEnergy,
    mower_bag_max: 16,
    leaf_bag_max: 8,
    wood_bag_max: 4,
    is_daily: true,
    daily_date: dateKey,
    is_challenge: true,
    night: isNight,
  };
}
