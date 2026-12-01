// Emberfall Isle — tuning constants. One place for every number the game
// balances on, so a playtest tweak never means hunting through the code.
export const CONFIG = {
  // Canvas (logical pixels; the page scales it to the window).
  viewWidth: 1280,
  viewHeight: 800,

  // The island the player is stranded on.
  worldWidth: 2600,
  worldHeight: 1900,

  // The survivor.
  playerRadius: 15,
  playerSpeed: 185,
  playerMaxHealth: 100,
  playerMaxHunger: 100,
  // Hunger drains from full to empty in about 4 minutes of play.
  hungerDrainPerSecond: 100 / 240,
  starveDamagePerSecond: 2.5,
  // Resting by a lit campfire slowly mends the survivor.
  firesideHealPerSecond: 1.2,

  // Gathering: how many hits a node takes and what it yields.
  gatherReach: 78,
  treeHits: 3,
  treeWoodYield: 2,
  rockHits: 4,
  rockStoneYield: 2,
  bushHits: 2,
  bushBerryYield: 3,
  // A stripped bush grows its berries back after this long.
  bushRegrowSeconds: 45,
  gatherSecondsPerHit: 0.45,

  // Crafting recipes: what each build costs and what it gives.
  recipes: {
    campfire: { wood: 4, stone: 3, label: 'Campfire', key: '1' },
    shelter: { wood: 8, stone: 4, label: 'Shelter', key: '2' },
    torch: { wood: 2, label: 'Torch', key: '3' },
  },
  // Eating one berry restores this much hunger.
  berryFood: 30,
  // A slain wolf drops this much meat; eating it restores this much.
  wolfMeatYield: 2,
  meatFood: 45,

  // The day/night rhythm: one full day is 120 seconds.
  dayLengthSeconds: 120,
  dayFraction: 0.55, // first 55% of the cycle is daylight
  duskFraction: 0.12, // then dusk, then night until dawn
  daysToWin: 3, // survive until dawn of day 4 and the rescue boat comes

  // Wolves: how they hunt.
  wolfSpeed: 95,
  wolfAttackDamage: 10,
  wolfAttackCooldown: 1.1,
  wolfHealth: 3, // hits from the survivor's hatchet
  wolfSpawnPerNight: 3,
  // Wolves will not step inside a lit campfire's glow.
  campfireLightRadius: 210,
  torchLightRadius: 130,
  playerLightRadius: 60,

  // Sounds are tiny WebAudio blips; this is the master gain.
  soundVolume: 0.35,
};

// The island palette: one flat, warm storybook look shared by the world
// and the HUD, so the interface feels painted from the same scene.
export const PALETTE = {
  grass: '#6fae4e',
  grassDark: '#5d9c42',
  grassLight: '#82bd60',
  sand: '#e8d28a',
  water: '#4f9fd8',
  waterDeep: '#3a86c2',
  treeTrunk: '#7a5230',
  pine: '#2f7d43',
  pineDark: '#256b38',
  oak: '#4c9a3f',
  rock: '#9aa0a6',
  rockDark: '#7c8288',
  berry: '#d94f4f',
  fire: '#ff9d2e',
  fireCore: '#ffd23e',
  nightOverlay: 'rgba(8, 14, 44, 0.78)',
  duskOverlay: 'rgba(64, 32, 80, 0.35)',
  hudPanel: 'rgba(20, 26, 18, 0.82)',
  hudEdge: '#f4e3b2',
  hudText: '#fdf6dd',
  hudMuted: '#c9bd93',
  health: '#e5484d',
  hunger: '#f5a623',
  wood: '#b07a3f',
  stone: '#9aa0a6',
};
