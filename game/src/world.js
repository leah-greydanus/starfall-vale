// The vale itself: one big scrolling map with named landmarks, roads between
// them, villagers who hint at shard locations, and slimes that guard the wilds.

export const WORLD_W = 3200;
export const WORLD_H = 2200;

// A tiny seeded generator, so every visitor walks the same vale and the
// screenshots always show the world the code actually builds.
export function seededRandom(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export const LANDMARKS = [
  { name: 'Ember Village', x: 500, y: 450 },
  { name: 'Old Bridge', x: 1050, y: 1050 },
  { name: 'Mirror Lake', x: 2400, y: 1500 },
  { name: 'Pine Forest', x: 2650, y: 480 },
  { name: 'Windmill Hill', x: 700, y: 1750 },
  { name: 'Stone Circle', x: 1750, y: 350 },
  { name: 'South Meadow', x: 1600, y: 1900 },
];

// Dirt roads joining the landmarks: the route a new player can follow on foot.
export const ROADS = [
  [[120, 450], [500, 450], [1050, 1050], [1600, 1500], [2400, 1500]],
  [[500, 450], [500, 1200], [700, 1750], [1600, 1900], [2400, 1500]],
  [[500, 450], [1200, 400], [1750, 350], [2650, 480]],
  [[1750, 350], [2100, 950], [2400, 1500]],
];

export const HOUSES = [
  [350, 300], [650, 300], [350, 600], [680, 580], [2550, 350], [620, 1620],
];

export function buildWorld(seed) {
  const rand = seededRandom(seed);
  const trees = [];
  for (let i = 0; i < 340; i++) {
    // Half the trees crowd into the pine forest, the rest scatter the vale.
    const inForest = i % 2 === 0;
    trees.push({
      x: inForest ? 2250 + rand() * 850 : rand() * WORLD_W,
      y: inForest ? 120 + rand() * 700 : rand() * WORLD_H,
      r: 18 + rand() * 22,
      pine: inForest,
    });
  }
  const flowers = [];
  for (let i = 0; i < 220; i++) {
    flowers.push({ x: rand() * WORLD_W, y: rand() * WORLD_H, hue: Math.floor(rand() * 4) });
  }
  // One shard near each landmark, the rest out in the wilds between them.
  const shardSpots = [
    [560, 250], [1050, 900], [2820, 1500], [2650, 300], [700, 1520], [1750, 180],
    [1600, 2050], [1300, 650], [2050, 1050], [300, 1150], [2950, 950], [1150, 1850],
  ];
  const shards = shardSpots.map(([x, y]) => ({ x, y, got: false }));
  const villagers = [
    { x: 540, y: 440, name: 'Mira', line: 'Slimes shy away from bright stars. Grab shards, hero!' },
    { x: 1600, y: 1120, name: 'Old Bram', line: 'Cross my bridge, then follow the road east to Mirror Lake.' },
    { x: 2700, y: 520, name: 'Pip', line: 'I saw sparkles deep in the pine forest, north of here!' },
    { x: 760, y: 1700, name: 'Sella', line: 'The windmill hill shard glints at dawn. Mind the slimes.' },
  ];
  const slimes = [];
  for (let i = 0; i < 18; i++) {
    slimes.push({
      x: 250 + rand() * (WORLD_W - 500),
      y: 250 + rand() * (WORLD_H - 500),
      angle: rand() * Math.PI * 2,
      wobble: rand() * Math.PI * 2,
    });
  }
  return { trees, flowers, shards, villagers, slimes };
}

export function nearestLandmark(x, y) {
  let best = LANDMARKS[0];
  let bestDist = Infinity;
  for (const mark of LANDMARKS) {
    const d = Math.hypot(x - mark.x, y - mark.y);
    if (d < bestDist) { bestDist = d; best = mark; }
  }
  return bestDist < 520 ? best.name : 'The Wilds';
}

export function nearestShard(shards, x, y) {
  let best = null;
  let bestDist = Infinity;
  for (const shard of shards) {
    if (shard.got) continue;
    const d = Math.hypot(x - shard.x, y - shard.y);
    if (d < bestDist) { bestDist = d; best = shard; }
  }
  return best;
}
