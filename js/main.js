import {
  INTRO_TIPS,
  PALETTE,
  TILE_SIZE,
  TOOL_META,
  TOOLS,
} from "./config.js?v=9";
import { generateDailyLevel, getTodayDateKey } from "./daily.js?v=9";
import { LEVELS_DATA } from "./levels_data.js?v=9";
import {
  evaluateLevelStars,
  getRecommendedTool,
  getRemainingTaskTiles,
  getToolSpeed,
  isCellBlocking,
  isLevelWon,
  isTileSprayed,
  parseLevel,
  resolveStep,
  tryCutFacingDeadTree as logicCutFacingTree,
  updateComboTimer,
} from "./logic.js?v=9";
import { drawAvatar, drawToolInHand } from "./render_avatar.js?v=9";
import { drawMultiProp } from "./render_props.js?v=9";
import {
  AmbientCritter,
  FloatingText,
  ScreenShake,
  SeasonAmbience,
  drawLanternHalos,
  drawLastTasksHighlight,
  drawSprinklerSprays,
  drawTileByCode,
  drawWorldShadows,
  getBorderNeighbors,
  getLevelSeason,
  spawnCutAnimation,
  spawnMowerSmoke,
} from "./render_tiles.js?v=9";
import { MusicPlayer, pickTrackForLevel } from "./music.js?v=9";
import { SoundManager } from "./sound.js?v=9";
import {
  computeLevelScoreGain,
  evaluateAchievements,
  loadProfilesStore,
  recordDailyWin,
  recordLevelStars,
  saveProfilesStore,
} from "./storage.js?v=9";
import { ModalUI } from "./ui.js?v=9";

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const hudTitle = document.getElementById("hudTitle");
const statTime = document.getElementById("statTime");
const statGrass = document.getElementById("statGrass");
const statFlowers = document.getElementById("statFlowers");
const statLeaves = document.getElementById("statLeaves");
const statBrambles = document.getElementById("statBrambles");
const statTrim = document.getElementById("statTrim");
const statTrees = document.getElementById("statTrees");
const statEnergy = document.getElementById("statEnergy");
const statMowerBag = document.getElementById("statMowerBag");
const barMowerBag = document.getElementById("barMowerBag");
const statLeafBag = document.getElementById("statLeafBag");
const statWoodBag = document.getElementById("statWoodBag");
const statCombo = document.getElementById("statCombo");
const toolBarEl = document.getElementById("toolBar");
const toolHintEl = document.getElementById("toolHint");
const btnInstall = document.getElementById("btnInstall");
const btnMusic = document.getElementById("btnMusic");
const btnMute = document.getElementById("btnMute");
const btnPause = document.getElementById("btnPause");
const btnTouchToggle = document.getElementById("btnTouchToggle");
const touchControls = document.getElementById("touchControls");
const joyZone = document.getElementById("joyZone");
const joyBase = document.getElementById("joyBase");
const joyKnob = document.getElementById("joyKnob");
const touchBtnMode = document.getElementById("touchBtnMode");
const touchModeTip = document.getElementById("touchModeTip");
const updateBanner = document.getElementById("updateBanner");
const btnApplyUpdate = document.getElementById("btnApplyUpdate");
const trophyToast = document.getElementById("trophyToast");

const sfx = new SoundManager();
const music = new MusicPlayer(sfx);
const modal = new ModalUI(
  document.getElementById("modalOverlay"),
  document.getElementById("modalCard"),
  sfx
);

const levels = LEVELS_DATA;
const profiles = loadProfilesStore();

let activeProfileIdx = 0;
let activeProfile = profiles[0];
let levelIdx = 0;
let state = parseLevel(levels, 0, activeProfile.upgrades);
let seenElements = new Set();

let facing = "DOWN";
let tool = "mower";
let px = 48;
let py = 48;
let startPx = 48;
let startPy = 48;
let targetPx = 48;
let targetPy = 48;
let isMoving = false;
let moveProgress = 0;
let moveCooldown = 0;
let smokeTimer = 0;
let critterTimer = 1.4;

let particles = [];
let floatingTexts = [];
let critters = [];
let shake = new ScreenShake();
let season = getLevelSeason(0);
let ambience = new SeasonAmbience(season, 576, 352);

let status = "MENU"; // MENU | BRIEFING | PLAYING | PAUSED | WON | LOST
let briefingQueue = [];
let lastStarReport = null;
let lastGain = 0;
let lastNewTrophies = [];
let lastDailyStreak = 0;
let activeDailyLevel = null;
let splashCooldown = 0;
let trophyToastTimer = null;
let animTime = 0;
let lastTs = performance.now();

const pressedKeys = new Set();
let queuedDir = null;
let touchDir = null;
let swipeAutoDir = null;

const TOUCH_MODE_STORAGE_KEY = "poketonte_touch_mode_v1";
const TOUCH_MODES = [
  {
    id: "joystick",
    short: "JOYSTICK",
    label: "Joystick",
    tip: "Pose ton pouce n'importe où dans la zone",
    desc: "Large joystick flottant en bas : la base se centre exactement sous ton pouce à chaque appui.",
  },
  {
    id: "swipe",
    short: "SWIPE",
    label: "Swipe",
    tip: "Glisse pour avancer • Tape = STOP",
    desc: "Style Pac-Man : un petit glissement lance la marche continue (arrêt auto avant murs, fleurs et ronces).",
  },
];

let touchMode = (() => {
  try {
    const saved = localStorage.getItem(TOUCH_MODE_STORAGE_KEY);
    if (TOUCH_MODES.some((m) => m.id === saved)) return saved;
  } catch {
    // Ignore storage restriction
  }
  return "joystick";
})();

function clearAutoNav() {
  swipeAutoDir = null;
}

// Build clickable bottom tool bar with live mini canvases
const toolSlotEls = new Map();
for (const meta of TOOL_META) {
  const btn = document.createElement("button");
  btn.className = "tool-slot";
  btn.dataset.tool = meta.id;
  const iconCanvas = document.createElement("canvas");
  iconCanvas.width = 34;
  iconCanvas.height = 22;
  const lbl = document.createElement("span");
  lbl.textContent = `[${meta.key}] ${meta.short}`;
  btn.append(iconCanvas, lbl);
  btn.onclick = () => {
    if (status === "PLAYING") selectTool(meta.id);
  };
  toolBarEl.appendChild(btn);
  toolSlotEls.set(meta.id, { btn, iconCanvas, meta });
}

function showTrophyToast(trophies) {
  if (!trophyToast || !trophies || !trophies.length) return;
  const first = trophies[0];
  const extra = trophies.length > 1 ? ` (+${trophies.length - 1})` : "";
  trophyToast.textContent = `${first.icon} Trophée débloqué : ${first.name}${extra} (+${first.rewardCoins} pts)`;
  trophyToast.classList.remove("hidden");
  sfx.play("trophy");
  if (trophyToastTimer) window.clearTimeout(trophyToastTimer);
  trophyToastTimer = window.setTimeout(() => {
    trophyToast.classList.add("hidden");
  }, 4200);
}

function updateToolBarVisuals() {
  const suggested = status === "PLAYING" ? getRecommendedTool(state, tool) : null;
  const goldMower = Boolean(activeProfile?.avatar?.gold_mower);
  for (const [id, { btn, iconCanvas, meta }] of toolSlotEls.entries()) {
    const active = id === tool;
    btn.classList.toggle("active", active);
    btn.classList.toggle("suggested", Boolean(suggested && id === suggested));
    btn.style.borderColor = active ? meta.accent : "";
    btn.style.color = active ? meta.accent : "";
    const ictx = iconCanvas.getContext("2d");
    ictx.clearRect(0, 0, 34, 22);
    drawToolInHand(
      ictx,
      6,
      12,
      "RIGHT",
      id,
      active ? (animTime * 1.4) % 1 : 0,
      active ? animTime : 0,
      id === "wheelbarrow" ? state.wood_bag : 0,
      goldMower
    );
  }
}

function persistProgress(targetLvl = null) {
  if (targetLvl !== null) activeProfile.level_idx = targetLvl;
  saveProfilesStore(profiles);
}

function addFloatingText(tx, ty, text, color = "#fffadc") {
  floatingTexts.push(new FloatingText(tx * TILE_SIZE + 16, ty * TILE_SIZE + 6, text, color));
}

function beginMoveTo(nx, ny, cooldown = 0) {
  startPx = px;
  startPy = py;
  state.player_tile = [nx, ny];
  targetPx = nx * TILE_SIZE + TILE_SIZE * 0.5;
  targetPy = ny * TILE_SIZE + TILE_SIZE * 0.5;
  isMoving = true;
  moveProgress = 0;
  if (cooldown > 0) moveCooldown = cooldown;
}

function applyLogicResult(res) {
  for (const [tx, ty, kind, dvec] of res.particles) {
    spawnCutAnimation(particles, tx, ty, kind, dvec);
  }
  for (const [name, minIv] of res.sfx) {
    sfx.play(name, minIv);
  }
  for (const [tx, ty, msg, col] of res.texts) {
    addFloatingText(tx, ty, msg, col);
  }
  if (res.shake) shake.trigger(res.shake[0], res.shake[1]);
  if (res.lost_reason) {
    status = "LOST";
    music.setSuspended(true);
    modal.showLose(
      res.lost_reason,
      () => restartCurrentLevel(),
      () => openPauseMenu()
    );
    return;
  }
  if (res.moved && res.target) {
    beginMoveTo(res.target[0], res.target[1], res.cooldown);
  } else if (res.cooldown > 0) {
    moveCooldown = Math.max(moveCooldown, res.cooldown);
  }
}

function tryCutFacingDeadTree() {
  if (tool !== "chainsaw" || isMoving || moveCooldown > 0) return false;
  const res = logicCutFacingTree(state, facing, tool);
  if (res.particles.length || res.cooldown > 0) {
    applyLogicResult(res);
    return true;
  }
  return false;
}

function selectTool(newTool) {
  if (!TOOLS.includes(newTool)) return;
  if (newTool !== tool) sfx.play("tool_switch");
  tool = newTool;
  clearAutoNav();
  tryCutFacingDeadTree();
  updateHud();
}

function checkNewBriefings(grid) {
  const tokens = new Set();
  for (const row of grid) for (const c of row) tokens.add(c);
  if (tokens.has("GL")) tokens.add("L");
  const found = [];
  for (const tok of ["V", "W", "U", "H", "T", "F", "R", "L", "E", "I"]) {
    if (tokens.has(tok) && !seenElements.has(tok) && INTRO_TIPS[tok]) {
      seenElements.add(tok);
      found.push(INTRO_TIPS[tok]);
    }
  }
  return found;
}

function showNextBriefingOrPlay() {
  if (briefingQueue.length > 0) {
    status = "BRIEFING";
    modal.showBriefing(briefingQueue[0], () => {
      briefingQueue.shift();
      showNextBriefingOrPlay();
    });
  } else {
    modal.hide();
    status = "PLAYING";
  }
}

function restartCurrentLevel() {
  if (activeDailyLevel) loadDailyGarden();
  else loadLevel(levelIdx);
}

function loadDailyGarden() {
  const dailyObj = generateDailyLevel(getTodayDateKey());
  loadLevel(levelIdx, dailyObj);
}

function loadLevel(idx, customDailyObj = null) {
  if (!customDailyObj) {
    levelIdx = ((idx % levels.length) + levels.length) % levels.length;
    activeDailyLevel = null;
  } else {
    activeDailyLevel = customDailyObj;
  }
  state = parseLevel(levels, levelIdx, activeProfile.upgrades, customDailyObj);
  const rows = state.grid.length;
  const cols = state.grid[0].length;
  canvas.width = cols * TILE_SIZE;
  canvas.height = rows * TILE_SIZE;

  facing = "DOWN";
  tool = "mower";
  px = state.player_tile[0] * TILE_SIZE + TILE_SIZE * 0.5;
  py = state.player_tile[1] * TILE_SIZE + TILE_SIZE * 0.5;
  startPx = px;
  startPy = py;
  targetPx = px;
  targetPy = py;
  isMoving = false;
  moveProgress = 0;
  moveCooldown = 0;
  smokeTimer = 0;
  critterTimer = 1.2;
  splashCooldown = 0;
  particles = [];
  floatingTexts = [];
  critters = [];
  shake = new ScreenShake();
  season = getLevelSeason(customDailyObj ? -1 : levelIdx, Boolean(state.night));
  ambience = new SeasonAmbience(season, canvas.width, canvas.height);
  lastStarReport = null;
  lastGain = 0;
  lastNewTrophies = [];
  clearAutoNav();
  touchDir = null;
  queuedDir = null;

  if (!customDailyObj) persistProgress(levelIdx);
  music.setSuspended(false);
  music.setDucked(false);
  music.setTrack(pickTrackForLevel(customDailyObj || levels[levelIdx], state.is_challenge));
  briefingQueue = checkNewBriefings(state.grid);
  showNextBriefingOrPlay();
  updateHud();
}

function applyUpgradeDeltasLive(beforeUp) {
  const afterUp = activeProfile.upgrades || {};
  const dBag = (afterUp.bag || 0) - (beforeUp.bag || 0);
  const dBat = (afterUp.battery || 0) - (beforeUp.battery || 0);
  const dLeaf = (afterUp.leaf_bag || 0) - (beforeUp.leaf_bag || 0);
  if (dBag > 0) state.mower_bag_max += dBag * 6;
  if (dBat > 0) {
    state.max_energy += dBat * 10;
    state.energy += dBat * 10;
  }
  if (dLeaf > 0) {
    state.leaf_bag_max += dLeaf * 4;
    state.wood_bag_max += dLeaf * 2;
  }
  state.tool_speed_mult = 1 + (afterUp.tools || 0) * 0.18;
  updateHud();
}

function openPauseMenu() {
  if (status === "MENU" || status === "PAUSED") return;
  const prevStatus = status;
  status = "PAUSED";
  music.setDucked(true);
  modal.showPause(
    {
      resume: () => {
        modal.hide();
        music.setDucked(false);
        status = prevStatus === "BRIEFING" ? "PLAYING" : prevStatus;
      },
      restart: () => restartCurrentLevel(),
      daily: () => loadDailyGarden(),
      shop: () => {
        const before = { ...activeProfile.upgrades };
        modal.showShop(activeProfile, profiles, () => {
          applyUpgradeDeltasLive(before);
          openPauseMenu();
        });
      },
      trophies: () => {
        modal.showTrophies(activeProfile, () => openPauseMenu());
      },
      atlas: () => {
        modal.showAtlas(levels, activeProfile, levelIdx, (chosen) => {
          if (chosen !== null && (chosen !== levelIdx || activeDailyLevel)) {
            loadLevel(chosen);
          } else {
            modal.hide();
            music.setDucked(false);
            status = prevStatus;
          }
        });
      },
      profile: () => openProfileSelector(),
    },
    {
      modes: TOUCH_MODES,
      current: touchMode,
      onSelect: (modeId) => setTouchMode(modeId, true),
    }
  );
}

function openProfileSelector() {
  persistProgress();
  status = "MENU";
  music.setSuspended(false);
  music.setDucked(false);
  music.setTrack("title");
  modal.showProfileSelector(
    profiles,
    levels,
    activeProfileIdx,
    (chosenIdx) => {
      activeProfileIdx = chosenIdx;
      activeProfile = profiles[activeProfileIdx];
      seenElements = new Set();
      loadLevel(Math.min(activeProfile.level_idx, levels.length - 1));
    },
    (chosenIdx) => {
      activeProfileIdx = chosenIdx;
      activeProfile = profiles[activeProfileIdx];
      seenElements = new Set();
      loadDailyGarden();
    }
  );
}

function completeLevelWin() {
  lastStarReport = evaluateLevelStars(state);
  if (!activeProfile.stats) activeProfile.stats = {};
  activeProfile.stats.levels_won = (activeProfile.stats.levels_won || 0) + 1;
  activeProfile.stats.grass_mowed = (activeProfile.stats.grass_mowed || 0) + (state.session_grass_mowed || 0);
  activeProfile.stats.trees_cut = (activeProfile.stats.trees_cut || 0) + (state.session_trees_cut || 0);
  activeProfile.stats.best_combo = Math.max(activeProfile.stats.best_combo || 0, state.best_combo || 0);
  if (state.is_challenge) {
    activeProfile.stats.challenges_won = (activeProfile.stats.challenges_won || 0) + 1;
  }
  if (!state.ran_out_of_fuel) {
    activeProfile.stats.no_empty_fuel_wins = (activeProfile.stats.no_empty_fuel_wins || 0) + 1;
  }

  if (state.is_daily) {
    const dailyRes = recordDailyWin(activeProfile, state.daily_date || getTodayDateKey(), state.time_left, lastStarReport.stars);
    lastDailyStreak = dailyRes.streak;
  } else {
    recordLevelStars(activeProfile, levelIdx, lastStarReport.stars);
  }

  lastGain = computeLevelScoreGain(
    state.is_daily ? 5 : levelIdx,
    state.time_left,
    state.combo_bonus,
    lastStarReport.stars,
    state.is_challenge
  );
  activeProfile.score += lastGain;
  activeProfile.coins += lastGain;

  lastNewTrophies = evaluateAchievements(activeProfile);
  if (lastNewTrophies.length) showTrophyToast(lastNewTrophies);

  status = "WON";
  music.setSuspended(true);
  sfx.play("win");
  if (state.is_daily) persistProgress(null);
  else persistProgress((levelIdx + 1) % levels.length);
  updateHud();
  showWinModal();
}

function showWinModal() {
  modal.showWin(
    lastStarReport,
    lastGain,
    state.best_combo,
    activeProfile.coins,
    {
      replay: () => restartCurrentLevel(),
      shop: () => {
        const before = { ...activeProfile.upgrades };
        modal.showShop(activeProfile, profiles, () => {
          applyUpgradeDeltasLive(before);
          showWinModal();
        });
      },
      next: () => {
        if (state.is_daily) loadLevel(Math.min(activeProfile.level_idx, levels.length - 1));
        else loadLevel((levelIdx + 1) % levels.length);
      },
    },
    {
      levelName: state.name,
      timeLeft: state.time_left,
      isChallenge: state.is_challenge,
      isDaily: state.is_daily,
      dailyStreak: lastDailyStreak,
      newTrophies: lastNewTrophies,
    }
  );
}

function spawnRandomCritter() {
  if (critters.length >= 5) return;
  const rows = state.grid.length;
  const cols = state.grid[0].length;
  const kinds = ["bird", "duck", "fish", "squirrel", "mole"];
  const kind = kinds[Math.floor(Math.random() * kinds.length)];
  if (kind === "bird") {
    const left = Math.random() < 0.5;
    critters.push(
      new AmbientCritter(
        "bird",
        left ? 0 : canvas.width,
        8 + Math.random() * Math.max(24, canvas.height * 0.45),
        left ? 36 + Math.random() * 26 : -(36 + Math.random() * 26),
        Math.random() * 8 - 4,
        6
      )
    );
  } else if (kind === "duck" || kind === "fish") {
    const water = [];
    for (let y = 0; y < rows; y++)
      for (let x = 0; x < cols; x++)
        if (["A", "M", "7", "BIG_POOL", "KOI_POND", "WIDE_POND"].includes(state.grid[y][x]))
          water.push([x, y]);
    if (water.length) {
      const [wx, wy] = water[Math.floor(Math.random() * water.length)];
      critters.push(new AmbientCritter(kind, wx * TILE_SIZE + 16, wy * TILE_SIZE + 16, Math.random() * 12 - 6, Math.random() * 8 - 4, 3.2));
    }
  } else if (kind === "squirrel") {
    const open = [];
    for (let y = 1; y < rows - 1; y++)
      for (let x = 1; x < cols - 1; x++)
        if ([".", "P", "5", "6", "9", "g"].includes(state.grid[y][x])) open.push([x, y]);
    if (open.length) {
      const [sx, sy] = open[Math.floor(Math.random() * open.length)];
      const d = Math.random() < 0.5 ? -1 : 1;
      critters.push(new AmbientCritter("squirrel", sx * TILE_SIZE + 16, sy * TILE_SIZE + 21, d * (18 + Math.random() * 12), 0, 2.4));
    }
  } else {
    const gnd = [];
    for (let y = 1; y < rows - 1; y++)
      for (let x = 1; x < cols - 1; x++)
        if ([".", "g", "G", "N"].includes(state.grid[y][x])) gnd.push([x, y]);
    if (gnd.length) {
      const [mx, my] = gnd[Math.floor(Math.random() * gnd.length)];
      critters.push(new AmbientCritter("mole", mx * TILE_SIZE + 16, my * TILE_SIZE + 23, 0, 0, 2.6));
    }
  }
}

function updateHud() {
  const modeTag = state.is_daily ? " [DÉFI DU JOUR ×2]" : state.is_challenge ? ` [${levelIdx + 1}/${levels.length} ★×2]` : ` [${levelIdx + 1}/${levels.length}]`;
  const nightTag = season.isNight ? " 🌙" : "";
  hudTitle.textContent = `${activeProfile.profile_name} | ${state.name}${modeTag}${nightTag} | PTS: ${activeProfile.coins}`;
  statTime.textContent = `T: ${state.time_left.toFixed(1)}s`;
  statTime.classList.toggle("danger", state.time_left <= 8);
  statGrass.textContent = `HERBE: ${state.grass_remaining}`;
  statFlowers.textContent = `FLEURS: ${state.flowers_remaining}`;
  statLeaves.textContent = `FEUILLES: ${state.leaves_remaining}`;
  statBrambles.classList.toggle("hidden", state.brambles_remaining <= 0);
  statBrambles.textContent = `RONCES: ${state.brambles_remaining}`;
  const trimRem = (state.bushes_remaining || 0) + (state.hedges_remaining || 0);
  statTrim.classList.toggle("hidden", trimRem <= 0);
  statTrim.textContent = `TAILLES: ${trimRem}`;
  statTrees.classList.toggle("hidden", (state.wood_remaining || 0) <= 0);
  statTrees.textContent = `ARBRES: ${state.wood_remaining}`;
  statEnergy.textContent = `ESSENCE: ${Math.floor(state.energy)}/${Math.floor(state.max_energy)}`;
  statEnergy.classList.toggle("danger", state.energy < 1);

  const bagFull = state.mower_bag >= state.mower_bag_max;
  const leafFull = state.leaf_bag >= state.leaf_bag_max;
  const woodFull = state.wood_bag >= state.wood_bag_max;
  statMowerBag.textContent = `BAC: ${state.mower_bag}/${state.mower_bag_max}`;
  statMowerBag.classList.toggle("full", bagFull);
  const ratio = state.mower_bag_max > 0 ? Math.min(1, state.mower_bag / state.mower_bag_max) : 0;
  barMowerBag.style.width = `${Math.round(ratio * 100)}%`;
  barMowerBag.style.backgroundColor = ratio >= 1 ? "#dc2c2c" : ratio >= 0.75 ? "#e6a818" : "#40c858";

  statLeafBag.textContent = `SAC: ${state.leaf_bag}/${state.leaf_bag_max}`;
  statLeafBag.classList.toggle("full", leafFull);
  statWoodBag.textContent = `BOIS: ${state.wood_bag}/${state.wood_bag_max} (Stock:${state.stored_wood})`;
  statWoodBag.classList.toggle("full", woodFull);

  statCombo.classList.toggle("hidden", state.mow_combo < 3);
  statCombo.textContent = `SÉRIE x${state.mow_combo} !`;

  btnMusic.textContent = music.enabled ? "MUS" : "MUS OFF";
  btnMusic.className = `gbc-btn ${music.enabled && !sfx.muted ? "btn-green" : "btn-sub"}`;
  btnMute.textContent = sfx.muted ? "MUET" : "SON";
  btnMute.className = `gbc-btn ${sfx.muted ? "btn-sub" : "btn-green"}`;

  if (tool === "mower") {
    if (bagFull) {
      toolHintEl.textContent = "BAC PLEIN : passe sur l'herbe sans tondre, va sur la poubelle pour vider";
      toolHintEl.style.color = "#b82020";
    } else if (state.energy < 1) {
      toolHintEl.textContent = "PANNE D'ESSENCE : change d'outil [1-5 / ESPACE]";
      toolHintEl.style.color = "#b82020";
    } else {
      toolHintEl.textContent = "TONDEUSE : coupe herbe (-1 ess., +1 bac) | herbe très haute V→G (-1 ess., +1 bac)";
      toolHintEl.style.color = "#a82424";
    }
  } else if (tool === "scissors") {
    toolHintEl.textContent = "CISEAUX : taille buissons, haies, fleurs & ronces (0 essence)";
    toolHintEl.style.color = "#1860b0";
  } else if (tool === "rake_shovel") {
    toolHintEl.textContent = leafFull
      ? "SAC FEUILLES PLEIN : va vider sur la poubelle !"
      : "RÂTEAU + PELLE : ramasse feuilles (même sur herbe) → poubelle";
    toolHintEl.style.color = leafFull ? "#b82020" : "#9c5c10";
  } else if (tool === "chainsaw") {
    toolHintEl.textContent = "TRONÇONNEUSE : place-toi face à un arbre mort [T] pour le couper";
    toolHintEl.style.color = "#b84818";
  } else {
    toolHintEl.textContent = "BROUETTE : charge les tas de bois [D] puis dépose au stockage [S]";
    toolHintEl.style.color = "#2c6ca8";
  }
}

// --- Input Handlers (AZERTY, QWERTY, Numpad, Mouse Wheel, Touch D-Pad) ---

function detectToolHotkey(e) {
  const codeMap = {
    Digit1: 0, Numpad1: 0,
    Digit2: 1, Numpad2: 1,
    Digit3: 2, Numpad3: 2,
    Digit4: 3, Numpad4: 3,
    Digit5: 4, Numpad5: 4,
  };
  if (e.code in codeMap) return codeMap[e.code];
  const charMap = { "1": 0, "&": 0, "2": 1, "é": 1, "3": 2, '"': 2, "4": 3, "'": 3, "5": 4, "(": 4 };
  if (e.key in charMap) return charMap[e.key];
  return null;
}

window.addEventListener("keydown", (e) => {
  if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) return;

  if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) {
    e.preventDefault();
  }

  pressedKeys.add(e.code);
  pressedKeys.add(e.key.toLowerCase());
  const keyDir = keyToDir(e.code, e.key.toLowerCase());
  if (keyDir && status === "PLAYING") {
    clearAutoNav();
    queuedDir = keyDir;
  }

  music.unlockAndStart();

  if (e.key.toLowerCase() === "m") {
    sfx.toggleMute();
    updateHud();
    return;
  }
  if (e.key.toLowerCase() === "n") {
    music.toggleEnabled();
    updateHud();
    return;
  }

  if (status === "BRIEFING" && (e.code === "Enter" || e.code === "Space")) {
    briefingQueue.shift();
    showNextBriefingOrPlay();
    return;
  }
  if (status === "WON") {
    if (e.code === "Enter" || e.code === "Space") {
      if (state.is_daily) loadLevel(Math.min(activeProfile.level_idx, levels.length - 1));
      else loadLevel((levelIdx + 1) % levels.length);
    } else if (e.key.toLowerCase() === "r") restartCurrentLevel();
    else if (e.key.toLowerCase() === "b") {
      const before = { ...activeProfile.upgrades };
      modal.showShop(activeProfile, profiles, () => {
        applyUpgradeDeltasLive(before);
        showWinModal();
      });
    }
    return;
  }
  if (status === "LOST") {
    if (e.code === "Enter" || e.code === "Space" || e.key.toLowerCase() === "r") restartCurrentLevel();
    else if (e.code === "Escape") openPauseMenu();
    return;
  }
  if (status === "PAUSED") {
    if (e.code === "Escape" || e.key.toLowerCase() === "p") {
      modal.hide();
      music.setDucked(false);
      status = "PLAYING";
    } else if (e.key.toLowerCase() === "r") {
      restartCurrentLevel();
    }
    return;
  }
  if (status !== "PLAYING") return;

  if (e.code === "Escape" || e.key.toLowerCase() === "p") {
    openPauseMenu();
    return;
  }
  if (e.key.toLowerCase() === "r") {
    restartCurrentLevel();
    return;
  }
  const hk = detectToolHotkey(e);
  if (hk !== null) {
    selectTool(TOOLS[hk]);
    return;
  }
  if (e.code === "Space") {
    const step = e.shiftKey ? -1 : 1;
    selectTool(TOOLS[(TOOLS.indexOf(tool) + step + TOOLS.length) % TOOLS.length]);
  }
});

window.addEventListener("keyup", (e) => {
  pressedKeys.delete(e.code);
  pressedKeys.delete(e.key.toLowerCase());
});

window.addEventListener("blur", () => {
  pressedKeys.clear();
  touchDir = null;
});

window.addEventListener("wheel", (e) => {
  if (status !== "PLAYING") return;
  const step = e.deltaY > 0 ? 1 : -1;
  selectTool(TOOLS[(TOOLS.indexOf(tool) + step + TOOLS.length) % TOOLS.length]);
}, { passive: true });

window.addEventListener("pointerdown", () => {
  music.unlockAndStart();
});

btnMusic.onclick = () => {
  music.toggleEnabled();
  music.unlockAndStart();
  updateHud();
};
btnMute.onclick = () => {
  sfx.toggleMute();
  if (!sfx.muted) music.unlockAndStart();
  updateHud();
};
btnPause.onclick = () => openPauseMenu();
btnTouchToggle.onclick = () => {
  touchControls.classList.toggle("hidden");
  applyTouchModeUI();
};

// Auto-show touch controls on touch-capable screens
const isTouchDevice =
  "ontouchstart" in window ||
  navigator.maxTouchPoints > 0 ||
  window.matchMedia?.("(pointer: coarse)").matches;
if (isTouchDevice) {
  touchControls.classList.remove("hidden");
}

function hapticTick() {
  try {
    if (navigator.vibrate) navigator.vibrate(8);
  } catch {
    // Ignore on unsupported browsers
  }
}

const joyArrows = new Map();
document.querySelectorAll(".joy-arrow").forEach((el) => {
  joyArrows.set(el.dataset.dir, el);
});

function setTouchDirection(dir) {
  if (dir !== touchDir) {
    if (dir) {
      queuedDir = dir;
      hapticTick();
    }
    touchDir = dir;
    for (const [d, el] of joyArrows.entries()) {
      el.classList.toggle("active", d === dir);
    }
  }
}

function resetJoystickVisual() {
  joyZone.classList.remove("active");
  joyBase.style.left = "50%";
  joyBase.style.top = "50%";
  joyKnob.style.transform = "translate(-50%, -50%)";
}

function applyTouchModeUI() {
  const spec = TOUCH_MODES.find((m) => m.id === touchMode) || TOUCH_MODES[0];
  const compact = touchMode === "swipe";
  touchControls.classList.toggle("compact-mode", compact);
  touchControls.classList.toggle("wide-joy", !compact);
  const padVisible = !touchControls.classList.contains("hidden");
  document.body.classList.toggle("canvas-expanded", padVisible && compact);
  if (touchBtnMode) touchBtnMode.textContent = `MODE: ${spec.short}`;
  if (touchModeTip) {
    if (touchMode === "swipe" && swipeAutoDir) {
      const arrowMap = { UP: "▲ HAUT", DOWN: "▼ BAS", LEFT: "◀ GAUCHE", RIGHT: "▶ DROITE" };
      touchModeTip.textContent = `EN MARCHE : ${arrowMap[swipeAutoDir]} (tape = STOP)`;
    } else {
      touchModeTip.textContent = spec.tip;
    }
  }
  resetJoystickVisual();
}

function setTouchMode(modeId, ensureVisible = false) {
  if (!TOUCH_MODES.some((m) => m.id === modeId)) return;
  touchMode = modeId;
  clearAutoNav();
  setTouchDirection(null);
  try {
    localStorage.setItem(TOUCH_MODE_STORAGE_KEY, modeId);
  } catch {
    // Ignore
  }
  if (ensureVisible) touchControls.classList.remove("hidden");
  applyTouchModeUI();
}

applyTouchModeUI();

if (touchBtnMode) {
  touchBtnMode.onclick = () => {
    const idx = TOUCH_MODES.findIndex((m) => m.id === touchMode);
    const next = TOUCH_MODES[(idx + 1) % TOUCH_MODES.length];
    sfx.play("tool_switch");
    setTouchMode(next.id, true);
  };
}

// --- Virtual Floating Joystick ---
let activeJoyPointer = null;
let joyCenterX = 0;
let joyCenterY = 0;
const JOY_MAX_RADIUS = 38;
const JOY_DEADZONE = 11;

function updateJoystickFromPoint(clientX, clientY) {
  const dx = clientX - joyCenterX;
  const dy = clientY - joyCenterY;
  const dist = Math.hypot(dx, dy);
  const clamped = Math.min(dist, JOY_MAX_RADIUS);
  const ratio = dist > 0 ? clamped / dist : 0;
  const kx = dx * ratio;
  const ky = dy * ratio;
  joyKnob.style.transform = `translate(calc(-50% + ${kx.toFixed(1)}px), calc(-50% + ${ky.toFixed(1)}px))`;

  if (dist < JOY_DEADZONE) {
    setTouchDirection(null);
    return;
  }
  clearAutoNav();
  const dir = Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? "RIGHT" : "LEFT") : dy > 0 ? "DOWN" : "UP";
  setTouchDirection(dir);
}

joyZone.addEventListener("pointerdown", (e) => {
  e.preventDefault();
  music.unlockAndStart();
  activeJoyPointer = e.pointerId;
  joyZone.setPointerCapture?.(e.pointerId);
  joyZone.classList.add("active");
  const r = joyZone.getBoundingClientRect();
  // Floating joystick: center right under the thumb (clamped within pad margins)
  const pad = 48;
  const localX = Math.max(pad, Math.min(r.width - pad, e.clientX - r.left));
  const localY = Math.max(pad, Math.min(r.height - pad, e.clientY - r.top));
  joyBase.style.left = `${localX}px`;
  joyBase.style.top = `${localY}px`;
  joyCenterX = r.left + localX;
  joyCenterY = r.top + localY;
  updateJoystickFromPoint(e.clientX, e.clientY);
});

joyZone.addEventListener("pointermove", (e) => {
  if (e.pointerId !== activeJoyPointer) return;
  e.preventDefault();
  updateJoystickFromPoint(e.clientX, e.clientY);
});

const endJoyPointer = (e) => {
  if (e.pointerId !== activeJoyPointer) return;
  activeJoyPointer = null;
  setTouchDirection(null);
  resetJoystickVisual();
};
joyZone.addEventListener("pointerup", endJoyPointer);
joyZone.addEventListener("pointercancel", endJoyPointer);
joyZone.addEventListener("lostpointercapture", endJoyPointer);

// --- Continuous Swipe Control (works anywhere on the stage/garden area) ---
const stageWrapEl = document.querySelector(".stage-wrap") || canvas;
let swipePointer = null;
let swipeStartX = 0;
let swipeStartY = 0;
let swipeMoved = false;

stageWrapEl.addEventListener("pointerdown", (e) => {
  if (touchMode !== "swipe") return;
  if (e.pointerType === "mouse" && e.button !== 0) return;
  if (status !== "PLAYING") return;
  e.preventDefault();
  music.unlockAndStart();
  swipePointer = e.pointerId;
  swipeStartX = e.clientX;
  swipeStartY = e.clientY;
  swipeMoved = false;
  stageWrapEl.setPointerCapture?.(e.pointerId);
});

stageWrapEl.addEventListener("pointermove", (e) => {
  if (e.pointerId !== swipePointer || status !== "PLAYING" || touchMode !== "swipe") return;
  e.preventDefault();
  const dx = e.clientX - swipeStartX;
  const dy = e.clientY - swipeStartY;
  const dist = Math.hypot(dx, dy);
  if (dist < 16) return;
  swipeMoved = true;
  const dir = Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? "RIGHT" : "LEFT") : dy > 0 ? "DOWN" : "UP";
  if (dir !== swipeAutoDir) {
    swipeAutoDir = dir;
    queuedDir = dir;
    hapticTick();
    applyTouchModeUI();
  }
  // Re-anchor so user can chain multiple turns in one fluid gesture
  swipeStartX = e.clientX;
  swipeStartY = e.clientY;
});

const endSwipePointer = (e) => {
  if (e.pointerId !== swipePointer) return;
  swipePointer = null;
  if (touchMode === "swipe" && !swipeMoved && swipeAutoDir) {
    // Quick tap acts as instant STOP brake
    swipeAutoDir = null;
    queuedDir = null;
    hapticTick();
    applyTouchModeUI();
  }
};
stageWrapEl.addEventListener("pointerup", endSwipePointer);
stageWrapEl.addEventListener("pointercancel", endSwipePointer);
stageWrapEl.addEventListener("lostpointercapture", endSwipePointer);

// Pause audio cleanly when app goes to background on mobile
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    clearAutoNav();
    setTouchDirection(null);
    resetJoystickVisual();
    pressedKeys.clear();
    music.setSuspended(true);
  } else if (status === "PLAYING" || status === "MENU" || status === "BRIEFING") {
    music.setSuspended(false);
  }
});

// --- PWA Service Worker, Update Banner & Native Android Install Button ---
let waitingWorker = null;
function showUpdateBanner(sw) {
  waitingWorker = sw;
  updateBanner?.classList.remove("hidden");
}

if (btnApplyUpdate) {
  btnApplyUpdate.onclick = () => {
    if (waitingWorker) {
      waitingWorker.postMessage({ type: "SKIP_WAITING" });
    } else {
      window.location.reload();
    }
  };
}

if ("serviceWorker" in navigator) {
  let refreshing = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (refreshing) return;
    refreshing = true;
    window.location.reload();
  });

  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("./sw.js")
      .then((reg) => {
        if (reg.waiting) showUpdateBanner(reg.waiting);
        reg.addEventListener("updatefound", () => {
          const nw = reg.installing;
          if (!nw) return;
          nw.addEventListener("statechange", () => {
            if (nw.state === "installed" && navigator.serviceWorker.controller) {
              showUpdateBanner(nw);
            }
          });
        });
      })
      .catch(() => {
        // Non-fatal on restricted origins
      });
  });
}

let deferredInstallPrompt = null;
window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  deferredInstallPrompt = e;
  btnInstall?.classList.remove("hidden");
});

window.addEventListener("appinstalled", () => {
  deferredInstallPrompt = null;
  btnInstall?.classList.add("hidden");
});

if (btnInstall) {
  btnInstall.onclick = async () => {
    if (!deferredInstallPrompt) return;
    deferredInstallPrompt.prompt();
    try {
      await deferredInstallPrompt.userChoice;
    } catch {
      // Ignore
    }
    deferredInstallPrompt = null;
    btnInstall.classList.add("hidden");
  };
}

document.getElementById("touchBtnReset").onclick = () => {
  if (status === "PLAYING" || status === "LOST") restartCurrentLevel();
};
document.getElementById("touchBtnNextTool").onclick = () => {
  if (status === "PLAYING") {
    selectTool(TOOLS[(TOOLS.indexOf(tool) + 1) % TOOLS.length]);
  }
};

function keyToDir(code, lowerKey) {
  if (code === "ArrowUp" || lowerKey === "w" || lowerKey === "z") return "UP";
  if (code === "ArrowDown" || lowerKey === "s") return "DOWN";
  if (code === "ArrowLeft" || lowerKey === "a" || lowerKey === "q") return "LEFT";
  if (code === "ArrowRight" || lowerKey === "d") return "RIGHT";
  return null;
}

function nextSwipeAutoDirection() {
  if (!swipeAutoDir) return null;
  const dMap = { UP: [0, -1], DOWN: [0, 1], LEFT: [-1, 0], RIGHT: [1, 0] };
  const [dx, dy] = dMap[swipeAutoDir];
  const nx = state.player_tile[0] + dx;
  const ny = state.player_tile[1] + dy;
  const rows = state.grid.length;
  const cols = state.grid[0].length;
  if (nx < 0 || nx >= cols || ny < 0 || ny >= rows) {
    swipeAutoDir = null;
    applyTouchModeUI();
    return null;
  }
  const nextCell = state.grid[ny][nx];
  // Auto-stop safely before blocking walls, or flowers/brambles when using mower
  if (isCellBlocking(nextCell) || (tool === "mower" && (nextCell === "F" || nextCell === "R"))) {
    // If facing a dead tree with chainsaw, turn toward it to cut before stopping
    if (nextCell === "T" && tool === "chainsaw") {
      facing = swipeAutoDir;
      tryCutFacingDeadTree();
    }
    swipeAutoDir = null;
    applyTouchModeUI();
    return null;
  }
  return swipeAutoDir;
}

function currentInputDirection() {
  if (touchDir) return touchDir;
  if (pressedKeys.has("ArrowUp") || pressedKeys.has("w") || pressedKeys.has("z")) return "UP";
  if (pressedKeys.has("ArrowDown") || pressedKeys.has("s")) return "DOWN";
  if (pressedKeys.has("ArrowLeft") || pressedKeys.has("a") || pressedKeys.has("q")) return "LEFT";
  if (pressedKeys.has("ArrowRight") || pressedKeys.has("d")) return "RIGHT";
  if (queuedDir) {
    const d = queuedDir;
    queuedDir = null;
    return d;
  }
  const swipeDirNext = nextSwipeAutoDirection();
  if (swipeDirNext) return swipeDirNext;
  return null;
}

// --- Main Loop ---

function update(dt) {
  animTime += dt;
  if (status === "PLAYING") {
    updateComboTimer(state, dt);
    state.time_left -= dt;
    if (state.time_left <= 0) {
      state.time_left = 0;
      status = "LOST";
      music.setSuspended(true);
      sfx.play("lose");
      shake.trigger(5, 0.25);
      modal.showLose("Temps écoulé !", () => restartCurrentLevel(), () => openPauseMenu());
    }

    if (state.wet_slow_timer > 0) state.wet_slow_timer = Math.max(0, state.wet_slow_timer - dt);
    if (splashCooldown > 0) splashCooldown = Math.max(0, splashCooldown - dt);
    if (
      splashCooldown <= 0 &&
      isTileSprayed(state, state.player_tile[0], state.player_tile[1], animTime)
    ) {
      state.wet_slow_timer = 1.25;
      splashCooldown = 1.1;
      spawnCutAnimation(particles, state.player_tile[0], state.player_tile[1], "I", [0, 0]);
      sfx.play("splash", 0.35);
      addFloatingText(state.player_tile[0], state.player_tile[1], "ÉCLABOUSSÉ !", "#80e4ff");
    }

    if (tool === "mower" && state.energy >= 1) {
      smokeTimer -= dt;
      if (smokeTimer <= 0) {
        spawnMowerSmoke(particles, px, py, facing);
        smokeTimer = isMoving ? 0.14 : 0.24;
      }
    }

    critterTimer -= dt;
    if (critterTimer <= 0) {
      spawnRandomCritter();
      critterTimer = 2.2 + Math.random() * 2.0;
    }

    if (moveCooldown > 0) moveCooldown = Math.max(0, moveCooldown - dt);

    if (isMoving) {
      moveProgress += dt * getToolSpeed(state, tool);
      if (moveProgress >= 1) {
        px = targetPx;
        py = targetPy;
        startPx = px;
        startPy = py;
        isMoving = false;
        moveProgress = 0;
        if (isLevelWon(state)) {
          completeLevelWin();
        } else {
          if (tool === "scissors") moveCooldown = Math.max(moveCooldown, 0.14 / state.tool_speed_mult);
          tryCutFacingDeadTree();
        }
      } else {
        px = startPx + (targetPx - startPx) * moveProgress;
        py = startPy + (targetPy - startPy) * moveProgress;
      }
    } else if (moveCooldown <= 0) {
      const dir = currentInputDirection();
      if (dir) {
        queuedDir = null;
        facing = dir;
        const stepRes = resolveStep(state, dir, tool);
        applyLogicResult(stepRes);
        if (!stepRes.moved && swipeAutoDir) {
          clearAutoNav();
          applyTouchModeUI();
        }
      }
    }
    updateHud();
  }

  if (status !== "PAUSED" && status !== "MENU") {
    shake.update(dt);
    ambience.update(dt);
    for (const p of particles) p.update(dt);
    particles = particles.filter((p) => p.life > 0);
    for (const ft of floatingTexts) ft.update(dt);
    floatingTexts = floatingTexts.filter((ft) => ft.life > 0);
    for (const cr of critters) cr.update(dt);
    critters = critters.filter((cr) => cr.ttl > 0 && cr.x >= -24 && cr.x <= canvas.width + 24);
  }
}

function render() {
  const rows = state.grid.length;
  const cols = state.grid[0].length;
  const [sx, sy] = shake.getOffset();

  ctx.save();
  ctx.fillStyle = PALETTE.frame_dark;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.translate(sx, sy);

  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const code = state.grid[y][x];
      const nbrs = code === "#" || code === "0" ? getBorderNeighbors(state.grid, x, y) : null;
      const stripe = code === "g" ? state.mow_stripes.get(`${x},${y}`) || null : null;
      drawTileByCode(ctx, x, y, code, animTime, nbrs, stripe);
    }
  }

  drawWorldShadows(ctx, state.grid, state.multi_props, px, py);
  for (const p of state.multi_props) drawMultiProp(ctx, p.code, p.x, p.y, p.w, p.h, animTime);
  drawSprinklerSprays(ctx, state.sprinklers, animTime);
  if (status === "PLAYING") {
    drawLastTasksHighlight(ctx, getRemainingTaskTiles(state), animTime);
  }
  for (const cr of critters) cr.draw(ctx);

  drawAvatar(
    ctx,
    px,
    py,
    facing,
    tool,
    isMoving,
    moveProgress,
    animTime,
    activeProfile.avatar,
    state.leaf_bag,
    state.leaf_bag_max,
    state.wood_bag,
    state.wet_slow_timer
  );

  for (const p of particles) p.draw(ctx);
  ambience.draw(ctx);
  drawLanternHalos(ctx, state.grid, animTime, season.lanternStrength, season.isNight, px, py);
  for (const ft of floatingTexts) ft.draw(ctx);

  ctx.restore();
  updateToolBarVisuals();
}

function loop(ts) {
  const dt = Math.min((ts - lastTs) / 1000, 0.05);
  lastTs = ts;
  update(dt);
  render();
  requestAnimationFrame(loop);
}

// Start with Profile Selector & render first background level cleanly
loadLevel(Math.min(activeProfile.level_idx, levels.length - 1));
openProfileSelector();
requestAnimationFrame(loop);
