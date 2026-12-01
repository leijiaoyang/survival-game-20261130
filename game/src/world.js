// The island: one seeded generation of trees, rocks, berry bushes, grass
// tufts, flowers and a pond, laid out on an ellipse of sand and grass.
// Nodes are the things the player gathers; the world also answers the two
// questions the game keeps asking: "is this spot walkable?" and "what is
// the nearest gatherable thing here?"
import { CONFIG } from './config.js';
import { makeRandom, randomInt } from './random.js';

export function createWorld(seed) {
  const rng = makeRandom(seed);
  const world = {
    width: CONFIG.worldWidth,
    height: CONFIG.worldHeight,
    centerX: CONFIG.worldWidth / 2,
    centerY: CONFIG.worldHeight / 2,
    // The island is an ellipse; outside it is sea.
    islandRX: CONFIG.worldWidth / 2 - 90,
    islandRY: CONFIG.worldHeight / 2 - 90,
    pond: { x: CONFIG.worldWidth * 0.68, y: CONFIG.worldHeight * 0.62, rx: 190, ry: 120 },
    trees: [],
    rocks: [],
    bushes: [],
    tufts: [],
    flowers: [],
  };

  const onIsland = (x, y) => {
    const dx = (x - world.centerX) / world.islandRX;
    const dy = (y - world.centerY) / world.islandRY;
    return dx * dx + dy * dy < 0.92;
  };
  const inPond = (x, y) => {
    const dx = (x - world.pond.x) / world.pond.rx;
    const dy = (y - world.pond.y) / world.pond.ry;
    return dx * dx + dy * dy < 1;
  };
  const scatter = () => {
    for (let tries = 0; tries < 40; tries++) {
      const x = 140 + rng() * (world.width - 280);
      const y = 140 + rng() * (world.height - 280);
      if (onIsland(x, y) && !inPond(x, y)) return { x, y };
    }
    return { x: world.centerX, y: world.centerY };
  };

  // Trees: pines and round oaks, scattered but never on the pond or beach.
  for (let i = 0; i < 46; i++) {
    const p = scatter();
    world.trees.push({
      kind: 'tree', x: p.x, y: p.y, pine: rng() < 0.55,
      size: 0.85 + rng() * 0.5, hitsLeft: CONFIG.treeHits, sway: rng() * Math.PI * 2,
    });
  }
  for (let i = 0; i < 20; i++) {
    const p = scatter();
    world.rocks.push({
      kind: 'rock', x: p.x, y: p.y,
      size: 0.8 + rng() * 0.6, hitsLeft: CONFIG.rockHits, rot: rng() * Math.PI,
    });
  }
  for (let i = 0; i < 16; i++) {
    const p = scatter();
    world.bushes.push({
      kind: 'bush', x: p.x, y: p.y,
      size: 0.9 + rng() * 0.4, hitsLeft: CONFIG.bushHits,
      hasBerries: true, regrowIn: 0,
    });
  }
  for (let i = 0; i < 220; i++) {
    const p = scatter();
    world.tufts.push({ x: p.x, y: p.y, size: 0.7 + rng() * 0.7, shade: rng() });
  }
  for (let i = 0; i < 60; i++) {
    const p = scatter();
    world.flowers.push({
      x: p.x, y: p.y,
      color: ['#f2d06b', '#e88bb0', '#ffffff', '#c99df2'][randomInt(rng, 0, 3)],
    });
  }

  world.allNodes = () => [...world.trees, ...world.rocks, ...world.bushes];

  // A spot is walkable when it is on the island, out of the pond, and not
  // inside a tree trunk or a rock.
  world.isWalkable = (x, y, radius) => {
    if (!onIsland(x, y) || inPond(x, y)) return false;
    for (const t of world.trees) {
      if (Math.hypot(x - t.x, y - t.y) < 16 * t.size + radius) return false;
    }
    for (const r of world.rocks) {
      if (Math.hypot(x - r.x, y - r.y) < 20 * r.size + radius) return false;
    }
    return true;
  };

  // The nearest node with something left to gather, within reach.
  world.nearestNode = (x, y, maxDist) => {
    let best = null;
    let bestDist = maxDist;
    for (const node of world.allNodes()) {
      if (node.kind === 'bush' && !node.hasBerries) continue;
      if (node.hitsLeft <= 0) continue;
      const d = Math.hypot(node.x - x, node.y - y);
      if (d < bestDist) {
        bestDist = d;
        best = node;
      }
    }
    return best;
  };

  // Berry bushes grow their fruit back a while after being stripped.
  world.update = (dt) => {
    for (const b of world.bushes) {
      if (!b.hasBerries) {
        b.regrowIn -= dt;
        if (b.regrowIn <= 0) {
          b.hasBerries = true;
          b.hitsLeft = CONFIG.bushHits;
        }
      }
    }
  };

  return world;
}
