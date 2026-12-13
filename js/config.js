export const TILE_SIZE = 32;
export const TARGET_LEVEL_COUNT = 100;

export const PALETTE = {
  frame_dark: "#182018",
  frame_mid: "#587858",
  frame_light: "#e0f0d8",
  hud_bg: "#e8f4e0",
  hud_text: "#182018",
  hud_sub: "#405840",
  quit_bg: "#c43434",

  path_base: "#d4ba84",
  path_light: "#e8d2a0",
  path_shadow: "#ac905c",
  alley_stone: "#b8b4ae",
  alley_hi: "#d8d4ce",
  gravel_a: "#a6a098",
  gravel_b: "#8a847c",
  stepping_wood: "#9a6636",
  slab_light: "#ceccc6",

  wood_post: "#84542c",
  wood_rail: "#a6703c",
  wood_hi: "#c69058",
  wood_dark: "#543218",
  low_wall: "#948e88",

  very_tall_bg: "#2c7626",
  very_tall_dark: "#144416",
  very_tall_mid: "#42a230",
  very_tall_hi: "#86d648",
  tall_bg: "#409434",
  tall_bg_alt: "#489e3a",
  tall_blade_dark: "#1e5c22",
  tall_blade_mid: "#5cc444",
  tall_blade_hi: "#b0f266",
  mowed_bg: "#76c452",
  mowed_bg_alt: "#7ecc58",
  mowed_stripe_a: "#6ebc4c",
  mowed_stripe_b: "#86d45e",
  mowed_blade_dark: "#448a2e",
  mowed_blade_hi: "#a8e876",

  bin_body: "#488054",
  bin_lid: "#305c3a",
  bin_rim: "#a4d8a8",

  bush_dark: "#1e5e26",
  bush_mid: "#40a23a",
  bush_hi: "#92e054",
  hedge_dark: "#22582c",
  hedge_mid: "#38903e",
  hedge_hi: "#7ece58",

  leaf_sack_empty: "#987648",
  leaf_sack_full: "#d6842a",
  leaf_sack_tie: "#704c26",

  dead_bark: "#605448",
  dead_bark_dark: "#403830",
  dead_branch: "#7a6c5c",
  log_wood: "#a87038",
  log_end: "#e0b880",
  storage_base: "#92764c",
  storage_frame: "#704a26",

  bramble_stem: "#6c3e26",
  bramble_berry: "#ac3040",
  bramble_thorn: "#ecc484",

  leaf_a: "#d87828",
  leaf_b: "#f0b038",
  leaf_c: "#885024",

  flower_foliage_dark: "#24742c",
  flower_stem: "#3a9c3e",
  flower_foliage_hi: "#74ce4e",
  flower_red: "#e84058",
  flower_yellow: "#f8c838",
  flower_pink: "#f078b0",
  flower_core: "#fff4a0",

  fuel_can_red: "#e0302c",
  fuel_can_dark: "#a01c1c",
  fuel_can_hi: "#f86c5c",
  fuel_cap: "#f8c838",
  sprinkler_metal: "#98a8b8",
  sprinkler_spray: "#7cd8ff",
  battery_case: "#f0f8f0",
  battery_bar: "#f8c838",

  house_wall: "#ece2cc",
  house_roof: "#a8382c",
  house_window: "#74c4e8",
  shed_wall: "#a46c38",
  shed_roof: "#5c382c",
  greenhouse_glass: "#a8e4ee",
  fountain_stone: "#a8aeb4",
  water_blue: "#409cda",
  water_hi: "#a8e2fc",
  pond_water: "#388aa8",
  stone_gray: "#848a92",
  deck_plank: "#b6824a",
  play_metal: "#d84c38",
  slide_yellow: "#f4b024",
  bbq_iron: "#34383e",
  ember_red: "#e44c2c",
  veggie_soil: "#62422a",
  lantern_glow: "#fce060",
  tennis_court: "#349470",
  petanque_sand: "#b8a47e",
  sand_pit: "#ecd692",

  mower_body: "#e0302c",
  mower_deck: "#981c1c",
  mower_engine: "#b8c2cc",
  mower_trim: "#20262c",
  mower_wheel_big: "#181c20",
  mower_wheel_small: "#484e56",
  smoke_col: "#dae0e4",
  scissor_blade: "#e4eef8",
  scissor_shadow: "#8c9eb2",
  scissor_grip: "#2888d8",
  rake_handle: "#946030",
  rake_head: "#c4d0dc",
  shovel_blade: "#b2becc",
  saw_metal: "#d8e0e8",
  saw_body: "#e47c24",
  barrow_tray: "#3094d8",
  barrow_rim: "#98d4f8",
  barrow_wheel: "#1c2026",

  beer_bottle_green: "#2c9844",
  beer_bottle_dark: "#18602a",
  beer_cap: "#ecc838",
  beer_label: "#f4f2e2",
};

export const MULTI_TILE_SPECS = [
  ["HOUSE", "Maison (3x2)", 3, 2, true, "Grande maison avec toit, fenêtres et porte."],
  ["BIG_SHED", "Grosse cabane (2x2)", 2, 2, true, "Grande cabane de jardin en bois avec double porte."],
  ["BIG_POOL", "Grande piscine (3x2)", 3, 2, true, "Grande piscine bleue avec margelle et bouée."],
  ["TENNIS_COURT", "Court de tennis (4x2)", 4, 2, false, "Court de tennis en terre battue avec joueurs animés."],
  ["PETANQUE_COURT", "Terrain pétanque (3x1)", 3, 1, true, "Terrain de pétanque clos de bordures en bois."],
  ["BIG_DECK", "Grande terrasse (3x2)", 3, 2, false, "Terrasse en lames de bois avec rambarde."],
  ["BIG_GREENHOUSE", "Serre double (2x2)", 2, 2, true, "Grande serre vitrée sur 4 cases."],
  ["KOI_POND", "Bassin à carpes (2x2)", 2, 2, true, "Bassin d'eau avec carpes koï et nénuphars."],
  ["KIDS_PLAYGROUND", "Aire de jeux (3x2)", 3, 2, false, "Portique, balançoire, toboggan et bac à sable."],
  ["BBQ_PATIO", "Coin barbecue (2x2)", 2, 2, true, "Comptoir d'été avec grill et table pique-nique."],
  ["BIG_VEGGIE_GARDEN", "Grand potager (3x2)", 3, 2, true, "Potager multi-planches : choux, carottes, tomates."],
  ["PERGOLA", "Pergola fleurie (2x2)", 2, 2, false, "Pergola en bois avec lianes fleuries."],
  ["GAZEBO", "Kiosque (2x2)", 2, 2, true, "Kiosque de jardin à toit pagode."],
  ["WIDE_POND", "Étang large (3x2)", 3, 2, true, "Grand étang naturel avec poissons et nénuphars."],
  ["WIDE_STONE_PATH", "Allée large (3x1)", 3, 1, false, "Large allée de dalles reliées."],
  ["LONG_HEDGE", "Haie longue (4x1)", 4, 1, true, "Grande haie continue sur 4 cases."],
];

export const MULTI_TILE_MAP = Object.fromEntries(MULTI_TILE_SPECS.map((s) => [s[0], s]));

export const NON_WALKABLE_CELLS = new Set([
  "#", "T", "K", "O", "3", "7", "C", "0", "A", "M", "Q", "J", "N", "Z",
]);

export const HEAD_STYLES = [
  ["Classique", "#f8c89c", "human"],
  ["Femme Brune", "#ecb88e", "woman_brown"],
  ["Femme Blonde", "#fad4ac", "woman_blonde"],
  ["Redneck US", "#ec8a6c", "redneck"],
  ["Rude Barbu", "#e0a880", "bearded"],
  ["Alien", "#74e45c", "alien"],
  ["Robot GBC", "#b0c0d4", "robot"],
];

export const HAT_STYLES = [
  ["Casquette Rouge", "#d83030", "#f4f8f4", "cap", null],
  ["Trucker US", "#244e9c", "#f4f6f8", "trucker", null],
  ["Bob Redneck", "#f4e070", "#cc302c", "bob", null],
  ["Chapeau Cowboy", "#945c2e", "#d4a85c", "cowboy", null],
  ["Chapeau Fleuri", "#ec70a4", "#f8d440", "sunhat", null],
  ["Bandeau Ninja", "#2c3040", "#e04040", "band", null],
  ["Antenne Tech", "#30a8d8", "#f8c838", "antenna", null],
  ["Chapeau de Paille ★", "#ecd278", "#c84030", "straw", "mow_250"],
  ["Couronne d'Or ★", "#f8d038", "#e84848", "crown", "stars_30"],
];

export const BODY_STYLES = [
  ["Veste Bleue", "#3068c0", "#f4f8f4", "jacket", null],
  ["Marcel Redneck", "#f8f8f2", "#2c9844", "tank_beauf", null],
  ["Carreaux US", "#c43034", "#284076", "plaid", null],
  ["Débardeur Rose", "#e4548e", "#fce0ec", "top_woman", null],
  ["Furtif Noir", "#2c303a", "#707c90", "jacket", null],
  ["Énergie Orange", "#e0702c", "#283038", "jacket", null],
  ["Tenue Champion ★", "#f8c838", "#203060", "champion", "challenges_3"],
];

export const LEGS_STYLES = [
  ["Jean Foncé", "#283858", "pants"],
  ["Short Redneck", "#345c9c", "short_beauf"],
  ["Salopette", "#2c60a8", "overalls"],
  ["Jupe / Short", "#487cc4", "short_woman"],
  ["Pantalon Noir", "#24262c", "pants"],
];

export const FUN_PRESETS = [
  ["Dresseur Rétro", { head: 0, hat: 0, body: 0, legs: 0 }],
  ["Redneck US", { head: 3, hat: 1, body: 1, legs: 1 }],
  ["Jardinière GBC", { head: 1, hat: 4, body: 3, legs: 3 }],
  ["Cowboy Carreaux", { head: 4, hat: 3, body: 2, legs: 2 }],
];

export const TOOLS = ["mower", "scissors", "rake_shovel", "chainsaw", "wheelbarrow"];

export const TOOL_META = [
  {
    id: "mower",
    key: "1",
    short: "Tondeuse",
    name: "Tondeuse",
    accent: "#a82424",
    desc: "Coupe herbe (G) en 1 passe (-1 ess., +1 bac) et réduit l'herbe très haute (V→G, -1 ess., +1 bac). Danger sur fleurs & ronces !",
  },
  {
    id: "scissors",
    key: "2",
    short: "Ciseaux",
    name: "Ciseaux",
    accent: "#1860b0",
    desc: "Taille buissons (U), haies (H), fleurs (F), ronces (R) et coupe l'herbe sans essence.",
  },
  {
    id: "rake_shovel",
    key: "3",
    short: "Râteau",
    name: "Râteau + Pelle",
    accent: "#9c5c10",
    desc: "Ramasse les feuilles (L / GL) dans le sac (visible sur l'avatar) à vider sur la poubelle (W).",
  },
  {
    id: "chainsaw",
    key: "4",
    short: "Tronçonn.",
    name: "Tronçonneuse",
    accent: "#b84818",
    desc: "Coupe automatiquement un arbre mort (T) lorsqu'on se place en face → tas de bois (D).",
  },
  {
    id: "wheelbarrow",
    key: "5",
    short: "Brouette",
    name: "Brouette",
    accent: "#2c6ca8",
    desc: "Charge les tas de bois (D) et les transporte jusqu'à l'espace de stockage bois (S).",
  },
];

export const INTRO_TIPS = {
  V: {
    title: "NOUVEL ÉLÉMENT : HERBE TRÈS HAUTE",
    lines: [
      "Coupe-la une première fois pour en faire de l'herbe normale (+1 bac).",
      "Puis tonds-la une seconde fois (+1 bac) pour la raser !",
    ],
  },
  W: {
    title: "NOUVEL ÉLÉMENT : LA POUBELLE",
    lines: [
      "Pour vider le bac de la tondeuse ou ton sac de feuilles, va sur la poubelle.",
      "Tonds toute l'herbe, taille les fleurs et ramasse les feuilles mortes pour gagner.",
    ],
  },
  U: {
    title: "NOUVEL ÉLÉMENT : BUISSONS",
    lines: [
      "Taille tous les buissons touffus avec les CISEAUX [2] pour terminer le niveau.",
      "Un aspect taillé propre apparaît une fois coupés.",
    ],
  },
  H: {
    title: "NOUVEL ÉLÉMENT : HAIES",
    lines: [
      "Taille toutes les haies négligées avec les CISEAUX [2] pour terminer le niveau.",
      "Un aspect net apparaît une fois taillées.",
    ],
  },
  T: {
    title: "NOUVEL ÉLÉMENT : ARBRE MORT & BROUETTE",
    lines: [
      "Place-toi face à l'arbre mort avec la TRONÇONNEUSE [4] pour le couper en tas de bois.",
      "Charge le bois avec la BROUETTE [5], puis dépose-le au STOCKAGE bois (S).",
    ],
  },
  F: {
    title: "NOUVEL ÉLÉMENT : FLEURS TOUFFUES",
    lines: [
      "Coupe tous les massifs fleuris avec les CISEAUX [2].",
      "Attention : la TONDEUSE fait perdre si elle passe dessus !",
    ],
  },
  R: {
    title: "NOUVEL ÉLÉMENT : RONCES",
    lines: [
      "Utilise les CISEAUX [2] pour dégager les ronces (0 essence).",
      "La tondeuse fait perdre si elle passe dans les ronces.",
    ],
  },
  L: {
    title: "NOUVEL OUTIL : RÂTEAU + PELLE",
    lines: [
      "Ramasse les feuilles mortes avec RÂTEAU + PELLE [3] : ton sac se remplit.",
      "Enlève les feuilles sur l'herbe avant de la tondre, et vide ton sac à la poubelle.",
    ],
  },
  E: {
    title: "NOUVEL ÉLÉMENT : BIDON D'ESSENCE",
    lines: [
      "Ajoute +12 essence tondeuse quand ton réservoir a baissé (il n'est pas gaspillé s'il est plein).",
    ],
  },
  I: {
    title: "NOUVEL ÉLÉMENT : ARROSEUR OSCILLANT",
    lines: [
      "L'arroseur pulvérise de l'eau en croix par cycles réguliers.",
      "Passer dans le jet ne fait pas perdre, mais t'éclabousse et te ralentit brièvement !",
    ],
  },
};

export const ELEMENT_CATALOG = [
  ["V", "Herbe très haute", "À couper ×2 (compte ×2 dans le bac)"],
  ["G", "Herbe à tondre", "À tondre → devient herbe rase (g)"],
  ["GL", "Herbe + Feuilles", "Enlever les feuilles avant de tondre"],
  ["L", "Feuilles mortes", "À ramasser avec Râteau + Pelle"],
  ["F", "Fleurs touffues", "À couper aux ciseaux (danger tondeuse)"],
  ["R", "Ronces", "À couper aux ciseaux (danger tondeuse)"],
  ["U", "Buisson négligé", "À tailler aux ciseaux (obligatoire)"],
  ["H", "Haie négligée", "À tailler aux ciseaux (obligatoire)"],
  ["T", "Arbre mort", "À couper en face à la tronçonneuse → bois"],
  ["D", "Tas de bois", "À charger avec la brouette"],
  ["S", "Stockage bois", "Dépose le bois transporté à la brouette"],
  ["W", "Poubelle", "Vide le bac tondeuse et le sac de feuilles"],
  ["E", "Bidon d'essence", "Recharge +12 essence tondeuse si besoin"],
  ["I", "Arroseur oscillant", "Jet d'eau cyclique : ralentit 1,2s si éclaboussé"],
  ["P", "Allée pavée", "Décor : chemin de pavés"],
  ["5", "Allée gravier", "Décor : chemin de gravier fin"],
  ["6", "Pas japonais bois", "Décor : rondins sur pelouse"],
  ["9", "Dalles claires", "Décor : dalles de jardin claires"],
  ["K", "Cabane de jardin", "Décor : cabane en bois"],
  ["3", "Serre vitrée", "Décor : petite serre de jardin"],
  ["O", "Fontaine", "Décor : fontaine d'eau animée"],
  ["Q", "Pierres", "Décor : rochers de jardin"],
  ["8", "Galets", "Décor : petits galets décoratifs"],
  ["Y", "Jeu enfants", "Décor : portique et mini toboggan"],
  ["J", "Banc jardin", "Décor : banc en bois et fonte"],
  ["C", "Barbecue", "Décor : grill extérieur fumant"],
  ["N", "Potager", "Décor : bac de culture"],
  ["Z", "Lanterne", "Décor : lampadaire de jardin"],
  ["0", "Muret bas", "Décor : muret de pierre"],
  ["#", "Clôture", "Décor : barrière en bois"],
  ...MULTI_TILE_SPECS.map((s) => [s[0], s[1], s[5]]),
];

export const DIRS = {
  DOWN: [0, 1],
  UP: [0, -1],
  LEFT: [-1, 0],
  RIGHT: [1, 0],
};

export const SHOP_UPGRADES = [
  {
    id: "bag",
    name: "Grand Bac Tondeuse",
    desc: "+6 capacité de bac tondeuse par niveau.",
    costs: [500, 1200, 2400],
    bonus_per_lvl: 6,
  },
  {
    id: "battery",
    name: "Réservoir Essence XL",
    desc: "+10 essence tondeuse initiale et max par niveau.",
    costs: [500, 1200, 2400],
    bonus_per_lvl: 10,
  },
  {
    id: "tools",
    name: "Outils Pro",
    desc: "+18% vitesse ciseaux, râteau et brouette par niveau.",
    costs: [600, 1400, 2600],
    bonus_per_lvl: 0.18,
  },
  {
    id: "leaf_bag",
    name: "Grand Sac & Brouette",
    desc: "+4 sac de feuilles et +2 brouette bois par niveau.",
    costs: [400, 1000, 2000],
    bonus_per_lvl: 4,
  },
];

export const SHOP_UPGRADE_MAP = Object.fromEntries(SHOP_UPGRADES.map((u) => [u.id, u]));

export const ACHIEVEMENTS = [
  {
    id: "first_win",
    icon: "🌱",
    name: "Premier Jardin",
    desc: "Terminer votre premier niveau.",
    metric: "levels_won",
    target: 1,
    rewardCoins: 100,
    unlockLabel: null,
  },
  {
    id: "mow_100",
    icon: "🌿",
    name: "Tondeur Assidu",
    desc: "Tondre 100 cases d'herbe au total.",
    metric: "grass_mowed",
    target: 100,
    rewardCoins: 150,
    unlockLabel: null,
  },
  {
    id: "mow_250",
    icon: "👒",
    name: "Roi du Gazon",
    desc: "Tondre 250 cases d'herbe au total.",
    metric: "grass_mowed",
    target: 250,
    rewardCoins: 300,
    unlockLabel: "Débloque : Chapeau de Paille",
  },
  {
    id: "combo_15",
    icon: "🔥",
    name: "Tonte Turbo",
    desc: "Réaliser une série de tonte x15.",
    metric: "best_combo",
    target: 15,
    rewardCoins: 250,
    unlockLabel: null,
  },
  {
    id: "trees_15",
    icon: "🪓",
    name: "Bûcheron Rétro",
    desc: "Couper 15 arbres morts à la tronçonneuse.",
    metric: "trees_cut",
    target: 15,
    rewardCoins: 250,
    unlockLabel: null,
  },
  {
    id: "perfect_5",
    icon: "⭐",
    name: "Perfectionniste",
    desc: "Obtenir 3★ sur 5 niveaux différents.",
    metric: "three_star_levels",
    target: 5,
    rewardCoins: 300,
    unlockLabel: null,
  },
  {
    id: "stars_30",
    icon: "👑",
    name: "Maître Jardinier",
    desc: "Cumuler 30★ sur les niveaux.",
    metric: "total_stars",
    target: 30,
    rewardCoins: 500,
    unlockLabel: "Débloque : Couronne d'Or + Tondeuse Dorée",
  },
  {
    id: "challenges_3",
    icon: "🏆",
    name: "Champion des Défis",
    desc: "Réussir 3 niveaux Défi (10, 20, 30...) ou Jardins du Jour.",
    metric: "challenges_won",
    target: 3,
    rewardCoins: 450,
    unlockLabel: "Débloque : Tenue Champion",
  },
  {
    id: "no_empty_5",
    icon: "⛽",
    name: "As de l'Essence",
    desc: "Finir 5 niveaux sans jamais tomber en panne d'essence.",
    metric: "no_empty_fuel_wins",
    target: 5,
    rewardCoins: 250,
    unlockLabel: null,
  },
  {
    id: "daily_1",
    icon: "📅",
    name: "Jardinier du Jour",
    desc: "Terminer un Jardin du Jour.",
    metric: "daily_wins",
    target: 1,
    rewardCoins: 300,
    unlockLabel: null,
  },
];

export const ACHIEVEMENT_MAP = Object.fromEntries(ACHIEVEMENTS.map((a) => [a.id, a]));
