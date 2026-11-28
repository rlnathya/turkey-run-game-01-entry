// Turkey Run — tuning constants and stage definitions.
// One clear job: every number the game balances on lives here, so the
// game logic files read plain names instead of magic numbers.

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const GROUND_Y = 600;

export const TURKEY_X = 250;
export const PX_PER_METER = 18;

export const ESCAPE_DISTANCE = 2000; // meters to the forest: reach it and you are free
export const START_LIVES = 5;
export const START_GAP = 14; // meters between the turkey and the farmer
export const MAX_GAP = 30;

export const GRAVITY = 2800;
export const JUMP_SPEED = 1020;
export const DOUBLE_JUMP_SPEED = 920;

export const BASE_SCROLL = 350; // px per second at the start line
export const SCROLL_PER_METER = 0.12; // the run gets faster the further you get
export const MAX_SCROLL = 600;

export const GAP_SHRINK_BASE = 0.33; // meters per second the farmer gains, calm chase
export const GAP_SHRINK_PER_STAGE = 0.06;
export const SPRINT_MULTIPLIER = 2.4;
export const SPRINT_SECONDS = 2.1;
export const SPRINT_EVERY_MIN = 10;
export const SPRINT_EVERY_MAX = 15;

export const HIT_GAP_LOSS = 1.6; // meters the farmer gains when you stumble
export const STUMBLE_SECONDS = 0.8;
export const CORN_GAP_GAIN = 0.5;
export const FEATHER_GAP_GAIN = 1.6;
export const CLEAN_DODGE_GAP_GAIN = 0.35;
export const HIDE_GAP_GAIN = 7.0;
export const HIDE_SECONDS = 2.6;

// Gobble Dash: a short burst of speed with brief invulnerability, then a
// cooldown. Corn eaten in quick succession builds a score combo.
export const DASH_SECONDS = 1.2;
export const DASH_SPEED_MULTIPLIER = 1.6;
export const DASH_COOLDOWN = 6;
export const DASH_INVULN_SECONDS = 1.4;
export const COMBO_WINDOW = 3.0; // seconds between corn pickups to keep the chain
export const COMBO_STEP = 0.1; // +10% score per chained corn, capped below
export const COMBO_MAX_BONUS = 1.0; // combo tops out at double score

// The last 200 m: the farmer stops holding back and hunts with the dog.
export const CLIMAX_FROM = 1800;
export const CLIMAX_SHRINK_MULTIPLIER = 1.7;
export const CLIMAX_SPRINT_EVERY_MIN = 6;
export const CLIMAX_SPRINT_EVERY_MAX = 9;

// Boss arenas: the farmer's net at the end of the kitchen (~1000 m) and
// the chef's cleaver on the dawn road (~1850 m). Each boss is three
// telegraphed waves — dodge all three and the boss goes down.
export const BOSS1_AT = 1000;
export const BOSS2_AT = 1850;
export const BOSS_BONUS = 500;
export const BOSS_GAP_GAIN = 2;

// Power-ups: a feather shield that eats one hit, and a corn magnet that
// pulls treats toward Tom for a few seconds.
export const MAGNET_SECONDS = 8;
export const MAGNET_RADIUS = 320;
export const SHIELD_SCORE = 25;
export const MAGNET_SCORE = 25;

// The oven telegraphs before it bites: it glows and hisses for this long
// after appearing, and only then does its fire become dangerous.
export const OVEN_WARMUP_SECONDS = 0.6;
export const OVEN_WIDTH = 100;

export const CORN_SCORE = 10;
export const FEATHER_SCORE = 50;
export const DODGE_SCORE = 5;
export const PIE_SCORE = 25;

export const SPAWN_EVERY_START = 1.65; // seconds between hazards, early run
export const SPAWN_EVERY_END = 0.85; // seconds between hazards, deep in the run
export const PICKUP_EVERY = 2.4;

// Costumes Tom can wear. The first is his everyday headband look; the
// rest are picked on the story screen before the run starts.
export const COSTUMES = [
  { id: 'headband', name: 'HEADBAND HERO', blurb: 'The classic look' },
  { id: 'pilgrim', name: 'PILGRIM TOM', blurb: 'A tall black hat' },
  { id: 'chef', name: 'CHEF TOM', blurb: 'Join the cook instead' },
  { id: 'hero', name: 'CAPE CRUSADER', blurb: 'A red cape. Obviously faster.' },
];

// The run crosses six places, each harder than the last: the farmyard,
// the cornfield, the farmer's kitchen, the Thanksgiving table itself at
// dusk, the apple orchard at first light, and the dawn road to the forest.
export const STAGES = [
  {
    id: 'farmyard',
    name: 'THE FARMYARD',
    from: 0,
    skyTop: '#f7b267',
    skyMid: '#f4845f',
    skyBottom: '#e3646e',
    ground: '#7a4a21',
    groundTop: '#a4713a',
    hazards: ['fence', 'haybale', 'trap', 'dog', 'line'],
    weights: [0.28, 0.22, 0.15, 0.18, 0.17],
  },
  {
    id: 'cornfield',
    name: 'THE CORNFIELD',
    from: 420,
    skyTop: '#f4845f',
    skyMid: '#d95d6e',
    skyBottom: '#8e4a7a',
    ground: '#6b3d1c',
    groundTop: '#96602f',
    hazards: ['fence', 'haybale', 'trap', 'dog', 'pumpkin', 'knife', 'line'],
    weights: [0.20, 0.15, 0.12, 0.14, 0.14, 0.12, 0.13],
  },
  {
    id: 'kitchen',
    name: "THE FARMER'S KITCHEN",
    from: 950,
    skyTop: '#5d3a5e',
    skyMid: '#7a4a56',
    skyBottom: '#a85f4e',
    ground: '#4a2c22',
    groundTop: '#6e4433',
    hazards: ['oven', 'knife', 'pumpkin', 'trap', 'dog', 'fence', 'pin'],
    weights: [0.28, 0.16, 0.15, 0.11, 0.09, 0.11, 0.10],
  },
  {
    id: 'table',
    name: 'THE THANKSGIVING TABLE',
    from: 1150,
    skyTop: '#1e1440',
    skyMid: '#6b2d5e',
    skyBottom: '#e07b39',
    ground: '#5d2f1a',
    groundTop: '#8a4a26',
    hazards: ['oven', 'knife', 'pumpkin', 'trap', 'dog', 'fence', 'line', 'pin'],
    weights: [0.24, 0.14, 0.16, 0.13, 0.12, 0.07, 0.07, 0.07],
  },
  {
    id: 'orchard',
    name: 'THE ORCHARD',
    from: 1500,
    skyTop: '#e8804a',
    skyMid: '#f2a65a',
    skyBottom: '#f7d08a',
    ground: '#5d3a1a',
    groundTop: '#8a5a30',
    hazards: ['apple', 'pin', 'fence', 'trap', 'dog', 'pumpkin'],
    weights: [0.24, 0.18, 0.16, 0.12, 0.14, 0.16],
  },
  {
    id: 'dawn',
    name: 'THE DAWN ESCAPE',
    from: 1750,
    skyTop: '#7fa8c9',
    skyMid: '#f2b880',
    skyBottom: '#f7d08a',
    ground: '#4a5d23',
    groundTop: '#6b8a3a',
    hazards: ['pin', 'fence', 'trap', 'dog', 'line', 'pumpkin', 'knife'],
    weights: [0.22, 0.16, 0.12, 0.16, 0.12, 0.12, 0.10],
  },
];

export function stageFor(distanceMeters) {
  let stage = STAGES[0];
  for (const candidate of STAGES) {
    if (distanceMeters >= candidate.from) stage = candidate;
  }
  return stage;
}

export function stageIndexFor(distanceMeters) {
  return STAGES.indexOf(stageFor(distanceMeters));
}
