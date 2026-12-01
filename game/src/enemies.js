// Wolves: the night's threat. They slip out of the dark at dusk, circle
// toward the survivor, and lunge when close. A lit campfire's glow holds
// them at its edge and a lit torch keeps them wary; a hatchet swing (Space
// or a click on the wolf) drives one off, and three hits send it running
// — and leave meat behind. At dawn the survivors of the night melt away.
import { CONFIG } from './config.js';

export function createWolves(world, player, sounds, floaters) {
  const pack = {
    list: [],
    spawnedTonight: 0,
    nightCounted: 0,
    drivenOff: 0, // wolves the survivor's hatchet sent running
  };

  function spawnOne() {
    const angle = Math.random() * Math.PI * 2;
    const dist = 620 + Math.random() * 160;
    const x = player.x + Math.cos(angle) * dist;
    const y = player.y + Math.sin(angle) * dist;
    pack.list.push({
      x: Math.max(60, Math.min(world.width - 60, x)),
      y: Math.max(60, Math.min(world.height - 60, y)),
      health: CONFIG.wolfHealth,
      attackTimer: 0,
      lunge: 0,
      phase: Math.random() * Math.PI * 2,
      fleeing: false,
    });
    sounds.play('growl');
  }

  pack.update = (dt, clock, input) => {
    // A fresh night brings a fresh pack.
    if (clock.isNight && clock.day !== pack.nightCounted) {
      pack.nightCounted = clock.day;
      pack.spawnedTonight = 0;
    }
    if (clock.isNight && pack.spawnedTonight < CONFIG.wolfSpawnPerNight) {
      pack.spawnedTonight += 1;
      spawnOne();
    }
    // Wolves melt away at dawn; main.js calls pack.clearDay() then.

    const fireAt = (x, y) => player.campfires.some(
      (f) => Math.hypot(f.x - x, f.y - y) < CONFIG.campfireLightRadius,
    );

    for (const wolf of pack.list) {
      wolf.phase += dt * 2;
      if (wolf.attackTimer > 0) wolf.attackTimer -= dt;
      if (wolf.lunge > 0) wolf.lunge -= dt;
      const dx = player.x - wolf.x;
      const dy = player.y - wolf.y;
      const dist = Math.hypot(dx, dy) || 1;
      const nearFire = fireAt(wolf.x, wolf.y);
      const torchLit = player.hasTorchLit;

      if (wolf.fleeing) {
        wolf.x -= (dx / dist) * CONFIG.wolfSpeed * 1.6 * dt;
        wolf.y -= (dy / dist) * CONFIG.wolfSpeed * 1.6 * dt;
        continue;
      }
      // A wolf will not step into firelight; it paces the edge instead.
      if (nearFire && dist > CONFIG.campfireLightRadius - 30) {
        // Circle the fire, looking for an opening.
        const tangent = Math.atan2(dy, dx) + Math.PI / 2;
        wolf.x += Math.cos(tangent) * CONFIG.wolfSpeed * 0.6 * dt;
        wolf.y += Math.sin(tangent) * CONFIG.wolfSpeed * 0.6 * dt;
      } else if (torchLit && dist < 130) {
        // A burning torch makes a wolf hesitate and keep its distance.
        wolf.x -= (dx / dist) * CONFIG.wolfSpeed * 0.5 * dt;
        wolf.y -= (dy / dist) * CONFIG.wolfSpeed * 0.5 * dt;
      } else if (dist > 46) {
        wolf.x += (dx / dist) * CONFIG.wolfSpeed * dt;
        wolf.y += (dy / dist) * CONFIG.wolfSpeed * dt;
      } else if (wolf.attackTimer <= 0) {
        wolf.attackTimer = CONFIG.wolfAttackCooldown;
        wolf.lunge = 0.25;
        player.takeDamage(CONFIG.wolfAttackDamage);
        sounds.play('hurt');
        floaters.push({ x: player.x, y: player.y - 40, text: `-${CONFIG.wolfAttackDamage}`, life: 1, color: '#ff6b6b' });
      }
    }

    // The survivor's hatchet: Space, or a click on a wolf in reach.
    const swinging = input.wasPressed(' ') || (input.clicked && input.mouseWorldX !== undefined);
    if (swinging && player.swingTimer <= 0) {
      player.swingTimer = 0.28;
      for (const wolf of pack.list) {
        const reach = input.clicked
          ? Math.hypot(wolf.x - (input.mouseWorldX ?? player.x), wolf.y - (input.mouseWorldY ?? player.y))
          : Math.hypot(wolf.x - player.x, wolf.y - player.y);
        const inRange = input.clicked ? reach < 46 : reach < 74;
        if (!inRange) continue;
        wolf.health -= 1;
        wolf.fleeing = wolf.health <= 0;
        sounds.play('hit');
        floaters.push({ x: wolf.x, y: wolf.y - 30, text: 'Whack!', life: 0.8, color: '#ffffff' });
        if (wolf.health <= 0) {
          pack.drivenOff += 1;
          player.addToInventory('meat', CONFIG.wolfMeatYield);
          floaters.push({ x: wolf.x, y: wolf.y - 52, text: `+${CONFIG.wolfMeatYield} Meat`, life: 1.4, color: '#ffe9a8' });
        }
        break;
      }
    }

    // Fled wolves that ran far off are gone for good.
    pack.list = pack.list.filter(
      (w) => !(w.fleeing && Math.hypot(w.x - player.x, w.y - player.y) > 700),
    );
  };

  pack.clearDay = () => {
    pack.list = [];
    pack.spawnedTonight = 0;
  };

  pack.nearestThreat = () => {
    let best = null;
    let bestDist = Infinity;
    for (const w of pack.list) {
      const d = Math.hypot(w.x - player.x, w.y - player.y);
      if (d < bestDist) {
        bestDist = d;
        best = w;
      }
    }
    return best;
  };

  return pack;
}
