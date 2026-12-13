import { ACHIEVEMENTS, SHOP_UPGRADE_MAP } from "./config.js?v=9";

const STORAGE_KEY = "poketonte_web_profiles_v1";

export function sanitizeProfileName(rawName) {
  const cleaned = String(rawName || "").trim().replace(/\s+/g, " ");
  return cleaned ? cleaned.slice(0, 16) : "Jardinier";
}

export function defaultAvatar() {
  return { head: 0, hat: 0, body: 0, legs: 0, gold_mower: false };
}

export function defaultUpgrades() {
  const up = {};
  for (const id of Object.keys(SHOP_UPGRADE_MAP)) up[id] = 0;
  return up;
}

export function defaultStats() {
  return {
    levels_won: 0,
    grass_mowed: 0,
    trees_cut: 0,
    best_combo: 0,
    challenges_won: 0,
    no_empty_fuel_wins: 0,
    daily_wins: 0,
  };
}

function cleanUpgrades(raw) {
  const up = defaultUpgrades();
  if (raw && typeof raw === "object") {
    for (const [id, spec] of Object.entries(SHOP_UPGRADE_MAP)) {
      const val = Number(raw[id] || 0);
      if (Number.isFinite(val)) {
        up[id] = Math.max(0, Math.min(spec.costs.length, Math.floor(val)));
      }
    }
  }
  return up;
}

function cleanStars(raw) {
  const out = {};
  if (raw && typeof raw === "object") {
    for (const [k, v] of Object.entries(raw)) {
      const idx = Number.parseInt(k, 10);
      const sv = Math.max(0, Math.min(3, Math.floor(Number(v) || 0)));
      if (!Number.isNaN(idx) && idx >= 0 && sv > 0) {
        out[String(idx)] = sv;
      }
    }
  }
  return out;
}

function cleanStats(raw) {
  const st = defaultStats();
  if (raw && typeof raw === "object") {
    for (const k of Object.keys(st)) {
      const v = Number(raw[k] || 0);
      if (Number.isFinite(v) && v > 0) st[k] = Math.floor(v);
    }
  }
  return st;
}

function cleanAchievements(raw) {
  if (!Array.isArray(raw)) return [];
  const valid = new Set(ACHIEVEMENTS.map((a) => a.id));
  const out = [];
  for (const id of raw) {
    if (typeof id === "string" && valid.has(id) && !out.includes(id)) out.push(id);
  }
  return out;
}

function cleanDaily(raw) {
  const out = { last_date: "", streak: 0, records: {} };
  if (raw && typeof raw === "object") {
    if (typeof raw.last_date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(raw.last_date)) {
      out.last_date = raw.last_date;
    }
    const st = Number(raw.streak || 0);
    if (Number.isFinite(st) && st > 0) out.streak = Math.floor(st);
    if (raw.records && typeof raw.records === "object") {
      for (const [dk, rec] of Object.entries(raw.records)) {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(dk) || !rec || typeof rec !== "object") continue;
        out.records[dk] = {
          bestTimeLeft: Math.max(0, Number(rec.bestTimeLeft || 0)),
          stars: Math.max(1, Math.min(3, Math.floor(Number(rec.stars || 1)))),
        };
      }
    }
  }
  return out;
}

export function makeProfileEntry({
  profile_name = "Jardinier",
  avatar = null,
  level_idx = 0,
  score = 0,
  coins = null,
  stars = null,
  upgrades = null,
  stats = null,
  achievements = null,
  daily = null,
} = {}) {
  const av = defaultAvatar();
  if (avatar && typeof avatar === "object") {
    for (const k of ["head", "hat", "body", "legs"]) {
      if (Number.isInteger(avatar[k])) av[k] = Math.max(0, avatar[k]);
    }
    av.gold_mower = Boolean(avatar.gold_mower);
  }
  const cleanScore = Math.max(0, Math.floor(Number(score) || 0));
  const cleanCoins =
    coins === null || coins === undefined
      ? cleanScore
      : Math.max(0, Math.floor(Number(coins) || 0));
  return {
    profile_name: sanitizeProfileName(profile_name),
    avatar: av,
    level_idx: Math.max(0, Math.floor(Number(level_idx) || 0)),
    score: cleanScore,
    coins: cleanCoins,
    stars: cleanStars(stars),
    upgrades: cleanUpgrades(upgrades),
    stats: cleanStats(stats),
    achievements: cleanAchievements(achievements),
    daily: cleanDaily(daily),
  };
}

export function loadProfilesStore() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.profiles) && parsed.profiles.length > 0) {
        return parsed.profiles.map((p) => makeProfileEntry(p));
      }
    }
  } catch {
    // Fallback if storage blocked
  }
  return [makeProfileEntry({ profile_name: "Jardinier" })];
}

export function saveProfilesStore(profiles) {
  const cleanList = profiles.map((p) => makeProfileEntry(p));
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ profiles: cleanList }));
  } catch {
    // Ignore quota/private mode errors
  }
}

export function totalProfileStars(profile) {
  return Object.values(cleanStars(profile?.stars)).reduce((a, b) => a + b, 0);
}

export function countThreeStarLevels(profile) {
  return Object.values(cleanStars(profile?.stars)).filter((s) => s >= 3).length;
}

export function getLevelStars(profile, levelIdx) {
  return cleanStars(profile?.stars)[String(levelIdx)] || 0;
}

export function recordLevelStars(profile, levelIdx, earnedStars) {
  const stars = cleanStars(profile.stars);
  const key = String(Math.floor(levelIdx));
  stars[key] = Math.max(stars[key] || 0, Math.max(0, Math.min(3, Math.floor(earnedStars))));
  profile.stars = stars;
  return stars[key];
}

export function getAchievementProgress(profile, spec) {
  const st = cleanStats(profile?.stats);
  switch (spec.metric) {
    case "total_stars":
      return totalProfileStars(profile);
    case "three_star_levels":
      return countThreeStarLevels(profile);
    default:
      return st[spec.metric] || 0;
  }
}

export function isCosmeticUnlocked(profile, unlockId) {
  if (!unlockId) return true;
  const ach = cleanAchievements(profile?.achievements);
  return ach.includes(unlockId);
}

export function evaluateAchievements(profile) {
  profile.stats = cleanStats(profile.stats);
  profile.achievements = cleanAchievements(profile.achievements);
  const newlyUnlocked = [];
  for (const spec of ACHIEVEMENTS) {
    if (profile.achievements.includes(spec.id)) continue;
    const val = getAchievementProgress(profile, spec);
    if (val >= spec.target) {
      profile.achievements.push(spec.id);
      profile.coins = (profile.coins || 0) + spec.rewardCoins;
      profile.score = (profile.score || 0) + spec.rewardCoins;
      newlyUnlocked.push(spec);
    }
  }
  return newlyUnlocked;
}

function previousDateKey(dateKey) {
  const [y, m, d] = dateKey.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() - 1);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
}

export function recordDailyWin(profile, dateKey, timeLeft, stars) {
  profile.daily = cleanDaily(profile.daily);
  profile.stats = cleanStats(profile.stats);
  const alreadyWonToday = Boolean(profile.daily.records[dateKey]);
  const prevRec = profile.daily.records[dateKey] || { bestTimeLeft: 0, stars: 0 };
  profile.daily.records[dateKey] = {
    bestTimeLeft: Math.max(prevRec.bestTimeLeft, Number(timeLeft.toFixed(1))),
    stars: Math.max(prevRec.stars, stars),
  };
  if (!alreadyWonToday) {
    profile.stats.daily_wins += 1;
    if (profile.daily.last_date === previousDateKey(dateKey)) {
      profile.daily.streak += 1;
    } else if (profile.daily.last_date !== dateKey) {
      profile.daily.streak = 1;
    }
    profile.daily.last_date = dateKey;
  }
  return { firstWinToday: !alreadyWonToday, streak: profile.daily.streak };
}

export function buyProfileUpgrade(profile, upgradeId) {
  const spec = SHOP_UPGRADE_MAP[upgradeId];
  if (!spec) return { ok: false, message: "Amélioration inconnue." };
  const upgrades = cleanUpgrades(profile.upgrades);
  const lvl = upgrades[upgradeId];
  if (lvl >= spec.costs.length) return { ok: false, message: "Niveau MAX atteint !" };
  const cost = spec.costs[lvl];
  const coins = Math.max(0, Math.floor(profile.coins || 0));
  if (coins < cost) return { ok: false, message: `Il manque ${cost - coins} pts !` };
  profile.coins = coins - cost;
  upgrades[upgradeId] = lvl + 1;
  profile.upgrades = upgrades;
  return { ok: true, message: `${spec.name} Niv.${lvl + 1} acheté !` };
}

export function computeLevelScoreGain(levelIdx, timeLeft, comboBonus = 0, starCount = 1, isChallenge = false) {
  const basePoints = 250 + levelIdx * 50;
  const speedBonus = Math.round(Math.max(0, timeLeft) * 25);
  const starBonus = Math.max(0, starCount - 1) * 150;
  const raw = basePoints + speedBonus + Math.floor(comboBonus) + starBonus;
  return isChallenge ? raw * 2 : raw;
}

// --- Portable Profile Export / Import (UTF-8 Base64 code or raw JSON file) ---

export function exportProfileCode(profile) {
  const clean = makeProfileEntry(profile);
  const json = JSON.stringify(clean);
  const bytes = new TextEncoder().encode(json);
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return "PKT1:" + btoa(bin);
}

export function importProfileCode(rawText) {
  const trimmed = String(rawText || "").trim();
  if (!trimmed) return { ok: false, error: "Code ou fichier vide." };
  try {
    let jsonText = trimmed;
    if (trimmed.startsWith("PKT1:")) {
      const b64 = trimmed.slice(5).replace(/\s+/g, "");
      const bin = atob(b64);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      jsonText = new TextDecoder().decode(bytes);
    }
    const parsed = JSON.parse(jsonText);
    const candidate = parsed && Array.isArray(parsed.profiles) ? parsed.profiles[0] : parsed;
    if (!candidate || typeof candidate !== "object" || !candidate.profile_name) {
      return { ok: false, error: "Format de sauvegarde PokéTonte invalide." };
    }
    return { ok: true, profile: makeProfileEntry(candidate) };
  } catch {
    return { ok: false, error: "Impossible de lire ce code ou fichier JSON." };
  }
}
