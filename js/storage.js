import { SHOP_UPGRADE_MAP } from "./config.js";

const STORAGE_KEY = "poketonte_web_profiles_v1";

export function sanitizeProfileName(rawName) {
  const cleaned = String(rawName || "").trim().replace(/\s+/g, " ");
  return cleaned ? cleaned.slice(0, 16) : "Jardinier";
}

export function defaultAvatar() {
  return { head: 0, hat: 0, body: 0, legs: 0 };
}

export function defaultUpgrades() {
  const up = {};
  for (const id of Object.keys(SHOP_UPGRADE_MAP)) up[id] = 0;
  return up;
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

export function makeProfileEntry({
  profile_name = "Jardinier",
  avatar = null,
  level_idx = 0,
  score = 0,
  coins = null,
  stars = null,
  upgrades = null,
} = {}) {
  const av = defaultAvatar();
  if (avatar && typeof avatar === "object") {
    for (const k of ["head", "hat", "body", "legs"]) {
      if (Number.isInteger(avatar[k])) av[k] = Math.max(0, avatar[k]);
    }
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

export function computeLevelScoreGain(levelIdx, timeLeft, comboBonus = 0, starCount = 1) {
  const basePoints = 250 + levelIdx * 50;
  const speedBonus = Math.round(Math.max(0, timeLeft) * 25);
  const starBonus = Math.max(0, starCount - 1) * 150;
  return basePoints + speedBonus + Math.floor(comboBonus) + starBonus;
}
