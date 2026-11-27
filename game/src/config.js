// Every tuning number and colour in one place. The playfield is a fixed 1280x720 logical
// area; the renderer scales it to the window, so no rule below depends on the screen size.
export const FIELD = { width: 1280, height: 720, groundY: 664 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

export const PLAYER = {
  width: 64,
  height: 58,
  /** Horizontal steering speed (the turkey runs across the yard). */
  speed: 520,
  /** Jump take-off velocity; gravity pulls back down. */
  jumpVelocity: 830,
  gravity: 2100,
  invulnerable: 1.6,
  /** Dash: burst speed, seconds of invulnerability, cooldown seconds. */
  dashSpeed: 620,
  dashTime: 0.32,
  dashCooldown: 2.2,
};

export const LIVES = 3;

/** Distance, in metres, the turkey must cover to reach the forest and escape. */
export const ESCAPE_DISTANCE = 1000;

/** The farmer starts this many metres behind; 0 means caught. */
export const FARMER = {
  startGap: 42,
  /** Metres per second the farmer gains on a turkey standing still. */
  gainRate: 1.4,
  gainPerLevel: 0.25,
  /** Gap lost when the turkey is hit, and gained per corn / dash. */
  hitLoss: 7,
  cornGain: 2,
  dashGain: 4,
  /** How close the farmer may get before the warning flashes. */
  warnGap: 12,
};

export const OVEN = {
  width: 96,
  height: 108,
  /** Metres of distance between oven spawns at level 1 (shrinks with level). */
  spacing: 240,
  spacingScale: 0.93,
  minSpacing: 130,
};

export const FENCE = { width: 74, height: 52, spacing: 170, spacingScale: 0.94, minSpacing: 110 };

export const KNIFE = {
  width: 26,
  height: 64,
  /** Falling speed; faster as levels rise. */
  speed: 300,
  speedPerLevel: 26,
  /** Metres of distance between knife drops at level 1. */
  spacing: 120,
  spacingScale: 0.93,
  minSpacing: 70,
};

export const CORN = {
  size: 30,
  points: 25,
  spacing: 95,
  spacingScale: 0.97,
  minSpacing: 60,
};

export const FEATHER = { size: 26, spacing: 420, spacingScale: 0.95, minSpacing: 260 };

/** Seconds of play per level is distance-based: a level every 150 m, up to level 10. */
export const LEVEL = { metres: 180, max: 10 };

/** How fast the yard scrolls past at level 1 (px/s); grows with level. */
export const SCROLL = { base: 300, perLevel: 20 };

/** How many world objects can exist at once; pools are allocated once, at boot. */
export const POOL_SIZE = 96;

export const PALETTE = {
  skyTop: '#7ec8f7',
  skyBottom: '#fde9b8',
  sun: '#ffd94d',
  cloud: '#ffffff',
  hillFar: '#8fbf6f',
  hillNear: '#6da34f',
  ground: '#b98a4e',
  groundDark: '#9c6f38',
  grass: '#5e9e3f',
  barn: '#b23a2e',
  barnRoof: '#7e2a20',
  barnTrim: '#f5ead6',
  fenceWood: '#8a5a2b',
  turkeyBody: '#8a5230',
  turkeyDark: '#6b3d22',
  turkeyTail: ['#a0522d', '#d2691e', '#e8a33c', '#c94f32'],
  turkeyHead: '#e8e0d0',
  turkeyBeak: '#f2a541',
  wattle: '#e5534b',
  farmerShirt: '#3f6fb5',
  farmerOveralls: '#2f4d7a',
  farmerSkin: '#f0c08a',
  farmerHat: '#d9b23c',
  ovenBody: '#4a4a55',
  ovenDoor: '#2b2b33',
  flame: ['#ff9d00', '#ff6a00', '#ffd23c'],
  knifeBlade: '#dfe5ec',
  knifeHandle: '#5b3a1e',
  corn: '#f2c94c',
  cornHusk: '#5e9e3f',
  feather: '#f5ead6',
  panel: 'rgba(20, 16, 10, 0.72)',
  panelBorder: '#f2c94c',
  text: '#fff8e7',
  muted: '#e8d9b0',
  danger: '#ff5a4e',
  good: '#7ee787',
};

export const FONT = '"Trebuchet MS", "Segoe UI", system-ui, sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'gobbles-great-escape.best';
