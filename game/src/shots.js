// Screenshot presets: ?shot=start|gather|build|night (with &seed=N) drops
// the game straight into a staged moment, so each screenshot is a real
// render of the game's own code in the state it claims to show. The
// presets only set up state through the same fields the game itself uses.
export function applyShotPreset(game, name) {
  const { player, clock, world, wolves } = game;

  // Every preset starts on foot, mid-island, in daylight, unless it says otherwise.
  const putPlayerNear = (x, y) => {
    player.x = x;
    player.y = y;
  };
  const campfireAt = (x, y) => {
    player.campfires.push({ x, y, lit: true, flicker: 0 });
  };
  const nearestTree = () => {
    let best = null;
    let bestD = Infinity;
    for (const t of world.trees) {
      const d = Math.hypot(t.x - player.x, t.y - player.y);
      if (d < bestD) {
        bestD = d;
        best = t;
      }
    }
    return best;
  };

  if (name === 'start') {
    // The cover: a bright morning, the camp already going, the survivor
    // stocked and a wolf prowling at the treeline.
    clock.setTime(1, 0.12);
    player.inventory = { wood: 6, stone: 4, berries: 3, meat: 0 };
    putPlayerNear(world.centerX - 60, world.centerY + 60);
    campfireAt(world.centerX + 40, world.centerY + 110);
    wolves.list.push({ x: world.centerX + 330, y: world.centerY - 60, health: 3, attackTimer: 0, lunge: 0, phase: 1, fleeing: false });
    game.hud.announce('Day 1 — gather wood and stone, build before dark!');
  } else if (name === 'gather') {
    // Mid-chop: the survivor works a pine, wood already in the belt.
    clock.setTime(1, 0.28);
    player.inventory = { wood: 3, stone: 1, berries: 2, meat: 0 };
    putPlayerNear(world.centerX - 200, world.centerY - 40);
    const tree = nearestTree();
    if (tree) {
      putPlayerNear(tree.x - 52, tree.y + 30);
      tree.hitsLeft = 2;
      game.gatherer.target = tree;
      game.gatherer.active = true;
      game.gatherer.progress = 0.28;
      player.swingTimer = 0.2;
    }
    game.floaters.push({ x: player.x + 40, y: player.y - 50, text: '+2 Wood', life: 1.2, color: '#ffe9a8' });
    game.hud.announce('Chopping wood — hold Space near a tree!');
  } else if (name === 'build') {
    // The camp, built: shelter and campfire standing, berries in the belt,
    // the crafting menu showing what each build costs.
    clock.setTime(1, 0.42);
    player.inventory = { wood: 5, stone: 6, berries: 4, meat: 1 };
    putPlayerNear(world.centerX - 40, world.centerY + 30);
    campfireAt(world.centerX + 60, world.centerY + 90);
    player.shelters.push({ x: world.centerX - 150, y: world.centerY + 40 });
    game.hud.announce('Shelter built! One more day and the boat comes.');
  } else if (name === 'night') {
    // Night: the dark is down, the fire and the torch are the only light,
    // and three wolves are closing in.
    clock.setTime(2, 0.78);
    player.inventory = { wood: 4, stone: 2, berries: 2, meat: 1 };
    player.torches = 1;
    player.hasTorchLit = true;
    player.health = 82;
    player.hunger = 54;
    putPlayerNear(world.centerX - 40, world.centerY + 50);
    campfireAt(world.centerX + 50, world.centerY + 100);
    wolves.list.push(
      { x: world.centerX + 210, y: world.centerY - 30, health: 3, attackTimer: 0, lunge: 0, phase: 0.5, fleeing: false },
      { x: world.centerX - 190, y: world.centerY + 150, health: 2, attackTimer: 0, lunge: 0, phase: 2, fleeing: false },
      { x: world.centerX + 120, y: world.centerY + 260, health: 3, attackTimer: 0, lunge: 0, phase: 4, fleeing: false },
    );
    game.hud.announce('Night 2 — stay in the firelight!');
  }
}
