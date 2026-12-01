// The survivor: where they stand, how fast they move, their health and
// hunger, and the little inventory on their belt. Movement is keyboard
// (WASD / arrows) or click-to-move; gathering and fighting are handled by
// their own modules and only read the player's position and stats.
import { CONFIG } from './config.js';

export function createPlayer(world) {
  const player = {
    x: world.centerX - 120,
    y: world.centerY + 40,
    facing: 1, // -1 left, 1 right: which way the sprite looks
    moving: false,
    walkPhase: 0,
    health: CONFIG.playerMaxHealth,
    hunger: CONFIG.playerMaxHunger,
    inventory: { wood: 0, stone: 0, berries: 0, meat: 0 },
    torches: 0,
    hasTorchLit: false,
    // Structures the player has built (shared with craft.js).
    campfires: [],
    shelters: [],
    swingTimer: 0, // hatchet swing animation, seconds left
    hurtTimer: 0, // red flash after taking a hit
    eatTimer: 0,
  };

  player.update = (dt, input, clock) => {
    const mv = input.moveVector();
    player.moving = mv.x !== 0 || mv.y !== 0;
    if (player.moving) {
      player.facing = mv.x !== 0 ? Math.sign(mv.x) : player.facing;
      player.walkPhase += dt * 10;
      const nx = player.x + mv.x * CONFIG.playerSpeed * dt;
      const ny = player.y + mv.y * CONFIG.playerSpeed * dt;
      if (world.isWalkable(nx, player.y, CONFIG.playerRadius)) player.x = nx;
      if (world.isWalkable(player.x, ny, CONFIG.playerRadius)) player.y = ny;
      input.moveTarget = null;
    } else if (input.moveTarget) {
      const dx = input.moveTarget.x - player.x;
      const dy = input.moveTarget.y - player.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 8) {
        input.moveTarget = null;
      } else {
        player.facing = dx !== 0 ? Math.sign(dx) : player.facing;
        player.moving = true;
        player.walkPhase += dt * 10;
        const step = (CONFIG.playerSpeed * dt) / dist;
        const nx = player.x + dx * step;
        const ny = player.y + dy * step;
        if (world.isWalkable(nx, player.y, CONFIG.playerRadius)) player.x = nx;
        if (world.isWalkable(player.x, ny, CONFIG.playerRadius)) player.y = ny;
      }
    }

    // Hunger always drains; an empty belly starts eating health.
    player.hunger = Math.max(0, player.hunger - CONFIG.hungerDrainPerSecond * dt);
    if (player.hunger <= 0) {
      player.health = Math.max(0, player.health - CONFIG.starveDamagePerSecond * dt);
    }
    // A lit campfire nearby slowly heals.
    if (player.nearFire) {
      player.health = Math.min(CONFIG.playerMaxHealth, player.health + CONFIG.firesideHealPerSecond * dt);
    }
    if (player.swingTimer > 0) player.swingTimer -= dt;
    if (player.hurtTimer > 0) player.hurtTimer -= dt;
    if (player.eatTimer > 0) player.eatTimer -= dt;
    // The torch only burns at night.
    player.hasTorchLit = player.torches > 0 && clock.isNight;
  };

  player.takeDamage = (amount) => {
    player.health = Math.max(0, player.health - amount);
    player.hurtTimer = 0.35;
  };

  // Eat one berry (or meat) from the belt; returns what was eaten or null.
  player.eat = (kind) => {
    if (kind === 'berries' && player.inventory.berries > 0) {
      player.inventory.berries -= 1;
      player.hunger = Math.min(CONFIG.playerMaxHunger, player.hunger + CONFIG.berryFood);
      player.eatTimer = 0.5;
      return 'berries';
    }
    if (kind === 'meat' && player.inventory.meat > 0) {
      player.inventory.meat -= 1;
      player.hunger = Math.min(CONFIG.playerMaxHunger, player.hunger + CONFIG.meatFood);
      player.eatTimer = 0.5;
      return 'meat';
    }
    return null;
  };

  player.addToInventory = (kind, amount) => {
    player.inventory[kind] = (player.inventory[kind] ?? 0) + amount;
  };

  player.gatheredTotal = () => player.inventory.wood + player.inventory.stone + player.inventory.berries;

  return player;
}
