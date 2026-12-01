// Gathering: chop wood, mine stone, pick berries. The player stands near a
// node and holds Space (or holds the mouse on it) and the hatchet swings;
// each finished swing takes one hit off the node and, when the node is
// spent, its yield lands in the inventory with a floating "+2 Wood" label.
// A stripped bush is not dead — its berries grow back.
import { CONFIG } from './config.js';

export function createGatherer(world, player, sounds, floaters) {
  const gatherer = {
    target: null, // the node being worked right now
    progress: 0, // seconds of swinging on the current hit
    active: false,
  };

  function yieldOf(node) {
    if (node.kind === 'tree') return { kind: 'wood', amount: CONFIG.treeWoodYield, label: `+${CONFIG.treeWoodYield} Wood` };
    if (node.kind === 'rock') return { kind: 'stone', amount: CONFIG.rockStoneYield, label: `+${CONFIG.rockStoneYield} Stone` };
    return { kind: 'berries', amount: CONFIG.bushBerryYield, label: `+${CONFIG.bushBerryYield} Berries` };
  }

  function finishNode(node) {
    const gain = yieldOf(node);
    player.addToInventory(gain.kind, gain.amount);
    floaters.push({ x: node.x, y: node.y - 30, text: gain.label, life: 1.4, color: '#ffe9a8' });
    sounds.play(gain.kind === 'berries' ? 'pickup' : 'gather');
    if (node.kind === 'bush') {
      node.hasBerries = false;
      node.regrowIn = CONFIG.bushRegrowSeconds;
    }
  }

  gatherer.update = (dt, input) => {
    const holding = input.isDown(' ') || input.mouseDown;
    // Find what is in reach: the node the mouse is on wins, else the
    // nearest node to the player.
    let target = null;
    if (input.mouseDown) {
      // (Mouse world position is filled in by main.js each frame.)
      const mx = input.mouseWorldX ?? player.x;
      const my = input.mouseWorldY ?? player.y;
      const node = world.nearestNode(mx, my, 40);
      if (node && Math.hypot(node.x - player.x, node.y - player.y) <= CONFIG.gatherReach) target = node;
    }
    if (!target) target = world.nearestNode(player.x, player.y, CONFIG.gatherReach);

    if (!holding || !target) {
      gatherer.target = null;
      gatherer.progress = 0;
      gatherer.active = false;
      return;
    }
    gatherer.active = true;
    if (gatherer.target !== target) {
      gatherer.target = target;
      gatherer.progress = 0;
    }
    gatherer.progress += dt;
    player.swingTimer = 0.28;
    if (gatherer.progress >= CONFIG.gatherSecondsPerHit) {
      gatherer.progress = 0;
      target.hitsLeft -= 1;
      sounds.play(target.kind === 'tree' ? 'chop' : target.kind === 'rock' ? 'mine' : 'pickup');
      floaters.push({ x: target.x, y: target.y - 44, text: '✦', life: 0.5, color: '#ffffff' });
      if (target.hitsLeft <= 0) finishNode(target);
    }
  };

  return gatherer;
}
