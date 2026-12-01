// Crafting: turn gathered wood and stone into the things that keep the
// survivor alive. A campfire lights the night and holds the wolves back, a
// shelter is the win condition's other half, and a torch is light the
// survivor carries. Recipes live in CONFIG; this module only spends the
// cost, places the build, and says why a build failed.
import { CONFIG } from './config.js';

export function createCrafter(player, sounds, floaters, announce) {
  const crafter = {
    // The build the player last tried, for the HUD to highlight.
    lastBuilt: null,
  };

  crafter.canAfford = (name) => {
    const recipe = CONFIG.recipes[name];
    return Object.entries(recipe).every(
      ([kind, cost]) => kind === 'label' || kind === 'key' || (player.inventory[kind] ?? 0) >= cost,
    );
  };

  crafter.missing = (name) => {
    const recipe = CONFIG.recipes[name];
    return Object.entries(recipe)
      .filter(([kind, cost]) => kind !== 'label' && kind !== 'key' && (player.inventory[kind] ?? 0) < cost)
      .map(([kind, cost]) => `${cost - (player.inventory[kind] ?? 0)} more ${kind}`);
  };

  function spend(name) {
    const recipe = CONFIG.recipes[name];
    for (const [kind, cost] of Object.entries(recipe)) {
      if (kind === 'label' || kind === 'key') continue;
      player.inventory[kind] -= cost;
    }
  }

  // Build at a free spot just in front of the player; returns true on success.
  crafter.build = (name) => {
    if (!crafter.canAfford(name)) {
      announce(`Need ${crafter.missing(name).join(', ')} to build a ${CONFIG.recipes[name].label}.`);
      sounds.play('deny');
      return false;
    }
    const angle = player.facing >= 0 ? 0 : Math.PI;
    const bx = player.x + Math.cos(angle) * 56;
    const by = player.y + 26;
    if (name === 'campfire') {
      // One campfire is enough; a second one just wastes wood.
      if (player.campfires.length >= 2) {
        announce('Two campfires are plenty — save the wood for a shelter.');
        sounds.play('deny');
        return false;
      }
      spend(name);
      player.campfires.push({ x: bx, y: by, lit: true, flicker: 0 });
      announce('Campfire built! Its light keeps the wolves at bay.');
    } else if (name === 'shelter') {
      if (player.shelters.length >= 1) {
        announce('Your shelter already stands — spend the night by the fire.');
        sounds.play('deny');
        return false;
      }
      spend(name);
      player.shelters.push({ x: bx, y: by });
      announce('Shelter built! Survive the nights and the boat will come.');
    } else if (name === 'torch') {
      spend(name);
      player.torches += 1;
      announce('Torch crafted — it burns bright when night falls.');
    }
    crafter.lastBuilt = name;
    sounds.play('craft');
    floaters.push({ x: player.x, y: player.y - 44, text: `Built ${CONFIG.recipes[name].label}!`, life: 1.6, color: '#ffd23e' });
    return true;
  };

  // Keys 1/2/3 and the HUD buttons both call this.
  crafter.tryBuildKey = (key) => {
    const name = Object.keys(CONFIG.recipes).find((n) => CONFIG.recipes[n].key === key);
    if (name) crafter.build(name);
  };

  return crafter;
}
