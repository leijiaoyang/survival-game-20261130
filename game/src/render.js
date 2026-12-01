// Rendering: everything the eye sees, drawn on one canvas in flat warm
// shapes — the island, the pond, the campfire's glow, the survivor, the
// wolves, and the night that falls over it all. The camera follows the
// player; darkness is a tint over the world with pools of light cut out
// around every flame.
import { CONFIG, PALETTE } from './config.js';

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function drawTree(ctx, t, time) {
    const sway = Math.sin(time * 1.2 + t.sway) * 2;
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.beginPath();
    ctx.ellipse(t.x + 4, t.y + 8, 20 * t.size, 7 * t.size, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.treeTrunk;
    ctx.fillRect(t.x - 4 * t.size, t.y - 14 * t.size, 8 * t.size, 22 * t.size);
    if (t.pine) {
      ctx.fillStyle = PALETTE.pine;
      for (let i = 0; i < 3; i++) {
        const w = (34 - i * 9) * t.size;
        const y = t.y - (12 + i * 16) * t.size;
        ctx.beginPath();
        ctx.moveTo(t.x + sway * (i + 1) * 0.4 - w / 2, y);
        ctx.lineTo(t.x + sway * (i + 1) * 0.4, y - 26 * t.size);
        ctx.lineTo(t.x + sway * (i + 1) * 0.4 + w / 2, y);
        ctx.closePath();
        ctx.fill();
      }
    } else {
      ctx.fillStyle = PALETTE.oak;
      ctx.beginPath();
      ctx.arc(t.x + sway, t.y - 30 * t.size, 24 * t.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(t.x - 16 * t.size + sway, t.y - 18 * t.size, 15 * t.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(t.x + 16 * t.size + sway, t.y - 18 * t.size, 15 * t.size, 0, Math.PI * 2);
      ctx.fill();
    }
    if (t.hitsLeft < CONFIG.treeHits) {
      // Chopped trees show their wounds.
      ctx.fillStyle = '#fff3c4';
      ctx.font = `bold ${13 * t.size}px Georgia, serif`;
      ctx.textAlign = 'center';
      ctx.fillText('✕'.repeat(CONFIG.treeHits - t.hitsLeft), t.x, t.y - 46 * t.size);
    }
  }

  function drawRock(ctx, r) {
    ctx.save();
    ctx.translate(r.x, r.y);
    ctx.rotate(r.rot);
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.beginPath();
    ctx.ellipse(3, 8, 20 * r.size, 7 * r.size, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.rock;
    ctx.beginPath();
    ctx.moveTo(-20 * r.size, 6);
    ctx.lineTo(-12 * r.size, -14 * r.size);
    ctx.lineTo(6 * r.size, -18 * r.size);
    ctx.lineTo(20 * r.size, -2);
    ctx.lineTo(14 * r.size, 8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.rockDark;
    ctx.beginPath();
    ctx.moveTo(-6 * r.size, -12 * r.size);
    ctx.lineTo(6 * r.size, -18 * r.size);
    ctx.lineTo(12 * r.size, -4);
    ctx.lineTo(-2 * r.size, 2);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawBush(ctx, b) {
    ctx.fillStyle = 'rgba(0,0,0,0.15)';
    ctx.beginPath();
    ctx.ellipse(b.x + 3, b.y + 6, 18 * b.size, 6 * b.size, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3f8f3a';
    ctx.beginPath();
    ctx.arc(b.x, b.y - 6 * b.size, 16 * b.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(b.x - 12 * b.size, b.y - 2 * b.size, 11 * b.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(b.x + 12 * b.size, b.y - 2 * b.size, 11 * b.size, 0, Math.PI * 2);
    ctx.fill();
    if (b.hasBerries) {
      ctx.fillStyle = PALETTE.berry;
      for (const [ox, oy] of [[-8, -12], [6, -14], [0, -4], [-14, -4], [12, -6]]) {
        ctx.beginPath();
        ctx.arc(b.x + ox * b.size, b.y + oy * b.size, 3.4 * b.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function drawCampfire(ctx, fire, time) {
    const flicker = 1 + Math.sin(time * 9 + fire.flicker) * 0.12 + Math.sin(time * 23) * 0.06;
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    ctx.beginPath();
    ctx.ellipse(fire.x, fire.y + 10, 26, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    // Stone ring.
    ctx.fillStyle = PALETTE.rock;
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(fire.x + Math.cos(a) * 20, fire.y + Math.sin(a) * 8, 5, 0, Math.PI * 2);
      ctx.fill();
    }
    // Crossed logs.
    ctx.strokeStyle = '#6b4423';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(fire.x - 14, fire.y + 4);
    ctx.lineTo(fire.x + 14, fire.y - 4);
    ctx.moveTo(fire.x + 14, fire.y + 4);
    ctx.lineTo(fire.x - 14, fire.y - 4);
    ctx.stroke();
    // Flame: three teardrops, the outer one flickering.
    const flame = (h, w, color) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(fire.x, fire.y - 8 - h * flicker);
      ctx.quadraticCurveTo(fire.x + w, fire.y - 4, fire.x, fire.y + 4);
      ctx.quadraticCurveTo(fire.x - w, fire.y - 4, fire.x, fire.y - 8 - h * flicker);
      ctx.fill();
    };
    flame(26, 11, PALETTE.fire);
    flame(18, 7, PALETTE.fireCore);
    flame(10, 4, '#fff3c4');
    // Rising embers.
    ctx.fillStyle = '#ffcf5e';
    for (let i = 0; i < 3; i++) {
      const rise = ((time * 30 + i * 17) % 40);
      ctx.globalAlpha = 1 - rise / 40;
      ctx.beginPath();
      ctx.arc(fire.x + Math.sin(time * 3 + i * 2) * 8, fire.y - 30 - rise, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawShelter(ctx, s) {
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    ctx.beginPath();
    ctx.ellipse(s.x, s.y + 12, 46, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    // A lean-to: a slanted thatch roof on two posts, with a bedroll inside.
    ctx.fillStyle = '#8a5a2b';
    ctx.fillRect(s.x - 34, s.y - 26, 6, 38);
    ctx.fillRect(s.x + 28, s.y - 26, 6, 38);
    ctx.fillStyle = '#c9a35c';
    ctx.beginPath();
    ctx.moveTo(s.x - 42, s.y - 22);
    ctx.lineTo(s.x + 42, s.y - 22);
    ctx.lineTo(s.x + 30, s.y - 52);
    ctx.lineTo(s.x - 30, s.y - 52);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#a87f3e';
    ctx.lineWidth = 2;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(s.x + i * 14, s.y - 24);
      ctx.lineTo(s.x + i * 11, s.y - 50);
      ctx.stroke();
    }
    ctx.fillStyle = '#7d5a3a';
    ctx.fillRect(s.x - 24, s.y - 22, 48, 10);
    ctx.fillStyle = '#e8d28a';
    ctx.beginPath();
    ctx.ellipse(s.x - 8, s.y - 10, 16, 6, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawPlayer(ctx, player, time) {
    const bob = player.moving ? Math.sin(player.walkPhase) * 2.5 : Math.sin(time * 2) * 1;
    const x = player.x;
    const y = player.y + bob * 0.4;
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath();
    ctx.ellipse(x, player.y + 14, 16, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    // Legs, stepping when walking.
    ctx.strokeStyle = '#3a3f4a';
    ctx.lineWidth = 5;
    const step = player.moving ? Math.sin(player.walkPhase) * 5 : 0;
    ctx.beginPath();
    ctx.moveTo(x - 4, y + 2);
    ctx.lineTo(x - 4 + step, y + 14);
    ctx.moveTo(x + 4, y + 2);
    ctx.lineTo(x + 4 - step, y + 14);
    ctx.stroke();
    // Orange jacket — the survivor is easy to spot in the green.
    ctx.fillStyle = '#e8762a';
    ctx.beginPath();
    ctx.roundRect(x - 11, y - 12, 22, 18, 7);
    ctx.fill();
    ctx.fillStyle = '#f4e3b2';
    ctx.fillRect(x - 11, y - 2, 22, 3);
    // Head and straw hat.
    ctx.fillStyle = '#f2c89b';
    ctx.beginPath();
    ctx.arc(x, y - 19, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d9b25f';
    ctx.beginPath();
    ctx.ellipse(x, y - 24, 14, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x, y - 25, 7, Math.PI, 0);
    ctx.fill();
    // The hatchet, swinging when the player works.
    const swing = player.swingTimer > 0 ? Math.sin((0.28 - player.swingTimer) / 0.28 * Math.PI) * -1.4 : -0.3;
    ctx.save();
    ctx.translate(x + player.facing * 12, y - 4);
    ctx.rotate(player.facing * (0.5 + swing));
    ctx.strokeStyle = '#7a5230';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(player.facing * 12, -8);
    ctx.stroke();
    ctx.fillStyle = '#b9c0c7';
    ctx.beginPath();
    ctx.moveTo(player.facing * 12, -14);
    ctx.lineTo(player.facing * 20, -8);
    ctx.lineTo(player.facing * 12, -4);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    // Hurt flash.
    if (player.hurtTimer > 0) {
      ctx.globalAlpha = player.hurtTimer * 1.6;
      ctx.fillStyle = '#ff3b30';
      ctx.beginPath();
      ctx.arc(x, y - 8, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
    // Torch flame when lit.
    if (player.hasTorchLit) {
      const f = 1 + Math.sin(time * 11) * 0.15;
      ctx.fillStyle = PALETTE.fire;
      ctx.beginPath();
      ctx.moveTo(x - player.facing * 14, y - 22 - 12 * f);
      ctx.quadraticCurveTo(x - player.facing * 14 + 6, y - 18, x - player.facing * 14, y - 12);
      ctx.quadraticCurveTo(x - player.facing * 14 - 6, y - 18, x - player.facing * 14, y - 22 - 12 * f);
      ctx.fill();
    }
  }

  function drawWolf(ctx, wolf, time) {
    const bob = Math.sin(time * 6 + wolf.phase) * 1.5;
    const dx = wolf.fleeing ? -1 : 1;
    const x = wolf.x;
    const y = wolf.y + bob * 0.4;
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath();
    ctx.ellipse(x, y + 10, 18, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#6e6e78';
    // Body, tail, head and ears — a grey shape you can tell from the trees.
    ctx.beginPath();
    ctx.ellipse(x, y, 20, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x - 18, y - 2);
    ctx.quadraticCurveTo(x - 32, y - 8 - Math.sin(time * 3 + wolf.phase) * 3, x - 30, y + 2);
    ctx.quadraticCurveTo(x - 22, y + 4, x - 18, y + 4);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x + 18, y - 6, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x + 12, y - 12);
    ctx.lineTo(x + 14, y - 20);
    ctx.lineTo(x + 18, y - 13);
    ctx.moveTo(x + 20, y - 13);
    ctx.lineTo(x + 24, y - 20);
    ctx.lineTo(x + 25, y - 11);
    ctx.fill();
    // Snout and glowing eyes.
    ctx.fillStyle = '#565660';
    ctx.beginPath();
    ctx.moveTo(x + 24, y - 8);
    ctx.lineTo(x + 32, y - 4);
    ctx.lineTo(x + 24, y - 1);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = wolf.fleeing ? '#ffd23e' : '#ff5a3c';
    ctx.beginPath();
    ctx.arc(x + 19, y - 8, 2.2, 0, Math.PI * 2);
    ctx.arc(x + 24, y - 8, 2.2, 0, Math.PI * 2);
    ctx.fill();
    // Legs.
    ctx.strokeStyle = '#565660';
    ctx.lineWidth = 3.5;
    const step = Math.sin(time * 8 + wolf.phase) * 4;
    ctx.beginPath();
    ctx.moveTo(x - 12, y + 6);
    ctx.lineTo(x - 12 + step, y + 12);
    ctx.moveTo(x + 12, y + 6);
    ctx.lineTo(x + 12 - step, y + 12);
    ctx.stroke();
    // Health pips above a hurt wolf.
    if (wolf.health < CONFIG.wolfHealth) {
      ctx.fillStyle = '#ff6b6b';
      for (let i = 0; i < wolf.health; i++) {
        ctx.beginPath();
        ctx.arc(x - 8 + i * 8, y - 28, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function drawNight(ctx, game, camera, time) {
    const { clock, player } = game;
    const darkness = clock.darkness;
    if (darkness <= 0.02) return;
    // The dark is painted on a scratch canvas first: cutting light out of
    // it with destination-out must not erase the world underneath.
    const scratch = drawNight.scratch ?? (drawNight.scratch = document.createElement('canvas'));
    scratch.width = CONFIG.viewWidth;
    scratch.height = CONFIG.viewHeight;
    const sctx = scratch.getContext('2d');
    sctx.clearRect(0, 0, CONFIG.viewWidth, CONFIG.viewHeight);
    // Dusk is a purple wash; night is a deep blue one.
    sctx.fillStyle = clock.isDusk ? PALETTE.duskOverlay : PALETTE.nightOverlay;
    sctx.globalAlpha = darkness;
    sctx.fillRect(0, 0, CONFIG.viewWidth, CONFIG.viewHeight);
    sctx.globalAlpha = 1;
    // Cut pools of warm light out of the dark around every flame.
    sctx.globalCompositeOperation = 'destination-out';
    const lights = [];
    for (const f of player.campfires) lights.push([f.x - camera.x, f.y - camera.y, CONFIG.campfireLightRadius * (0.9 + Math.sin(time * 7) * 0.05)]);
    if (player.hasTorchLit) lights.push([player.x - camera.x, player.y - camera.y, CONFIG.torchLightRadius]);
    lights.push([player.x - camera.x, player.y - camera.y, CONFIG.playerLightRadius]);
    for (const [lx, ly, r] of lights) {
      const g = sctx.createRadialGradient(lx, ly, r * 0.15, lx, ly, r);
      g.addColorStop(0, 'rgba(0,0,0,1)');
      g.addColorStop(0.7, 'rgba(0,0,0,0.85)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      sctx.fillStyle = g;
      sctx.beginPath();
      sctx.arc(lx, ly, r, 0, Math.PI * 2);
      sctx.fill();
    }
    ctx.save();
    ctx.drawImage(scratch, camera.x, camera.y);
    ctx.restore();
    // The firelight itself glows back over the dark.
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const f of player.campfires) {
      const g = ctx.createRadialGradient(f.x, f.y, 4, f.x, f.y, 120);
      g.addColorStop(0, 'rgba(255, 157, 46, 0.20)');
      g.addColorStop(1, 'rgba(255, 157, 46, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(f.x, f.y, 120, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function panel(ctx, x, y, w, h) {
    ctx.fillStyle = 'rgba(16, 20, 14, 0.86)';
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 16);
    ctx.fill();
    ctx.strokeStyle = PALETTE.hudEdge;
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }

  function drawTitle(ctx, game) {
    const W = CONFIG.viewWidth;
    const H = CONFIG.viewHeight;
    ctx.save();
    ctx.fillStyle = '#1d2b1a';
    ctx.fillRect(0, 0, W, H);
    // A painted backdrop: sun, sea, island silhouette.
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#ffd98a');
    sky.addColorStop(0.5, '#ffb26b');
    sky.addColorStop(1, '#7fb069');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#ffdf6b';
    ctx.beginPath();
    ctx.arc(W - 180, 130, 62, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#4f9fd8';
    ctx.fillRect(0, H - 190, W, 190);
    ctx.fillStyle = '#6fae4e';
    ctx.beginPath();
    ctx.ellipse(W / 2, H - 120, 560, 130, 0, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#2f7d43';
    for (const [tx, ty, s] of [[330, 560, 1.4], [430, 600, 1.1], [880, 580, 1.3], [970, 620, 1]]) {
      ctx.beginPath();
      ctx.moveTo(tx - 34 * s, ty);
      ctx.lineTo(tx, ty - 90 * s);
      ctx.lineTo(tx + 34 * s, ty);
      ctx.closePath();
      ctx.fill();
    }
    panel(ctx, W / 2 - 340, 92, 680, 300);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd23e';
    ctx.font = 'bold 64px Georgia, serif';
    ctx.fillText('EMBERFALL ISLE', W / 2, 168);
    ctx.fillStyle = PALETTE.hudText;
    ctx.font = 'italic 21px Georgia, serif';
    ctx.fillText('Shipwrecked. Hungry. Not alone after dark.', W / 2, 206);
    ctx.font = '16px Georgia, serif';
    ctx.fillStyle = PALETTE.hudMuted;
    ctx.fillText('Gather wood, stone and berries · Build a campfire and a shelter', W / 2, 246);
    ctx.fillText('Eat to stay fed · Keep the fire lit — the wolves come at night', W / 2, 272);
    ctx.fillText('Survive 3 nights and the rescue boat will find you.', W / 2, 298);
    ctx.fillStyle = '#ffd23e';
    ctx.font = 'bold 24px Georgia, serif';
    ctx.fillText(game.bestDays > 0 ? `Best so far: ${game.bestDays} day${game.bestDays === 1 ? '' : 's'} survived — click or press Enter to play` : 'Click or press Enter to play', W / 2, 348);
    panel(ctx, W / 2 - 330, 420, 660, 150);
    ctx.fillStyle = PALETTE.hudText;
    ctx.font = 'bold 17px Georgia, serif';
    ctx.fillText('How to play', W / 2, 448);
    ctx.font = '15px Georgia, serif';
    ctx.fillStyle = PALETTE.hudMuted;
    const lines = [
      'WASD / arrows — walk    ·    Click — walk there, or gather what you touch',
      'Hold Space near a tree, rock or berry bush — chop, mine, pick',
      '1 Campfire (4 wood + 3 stone) · 2 Shelter (8 wood + 4 stone) · 3 Torch (2 wood)',
      'Q eat berries · E eat meat · P pause · M mute',
    ];
    lines.forEach((line, i) => ctx.fillText(line, W / 2, 478 + i * 24));
    ctx.restore();
  }

  function drawEnd(ctx, game, won) {
    const W = CONFIG.viewWidth;
    const H = CONFIG.viewHeight;
    ctx.save();
    ctx.fillStyle = won ? 'rgba(20, 46, 24, 0.82)' : 'rgba(30, 12, 12, 0.82)';
    ctx.fillRect(0, 0, W, H);
    panel(ctx, W / 2 - 320, H / 2 - 150, 640, 300);
    ctx.textAlign = 'center';
    ctx.fillStyle = won ? '#ffd23e' : '#ff9d9d';
    ctx.font = 'bold 52px Georgia, serif';
    ctx.fillText(won ? 'RESCUED!' : 'THE ISLE KEEPS YOU', W / 2, H / 2 - 84);
    ctx.fillStyle = PALETTE.hudText;
    ctx.font = '20px Georgia, serif';
    ctx.fillText(
      won
        ? `You survived ${game.clock.day - 1} nights — the boat saw your fire and came.`
        : `You lasted ${game.clock.day - 1} night${game.clock.day - 1 === 1 ? '' : 's'} on Emberfall Isle.`,
      W / 2, H / 2 - 38,
    );
    ctx.font = '16px Georgia, serif';
    ctx.fillStyle = PALETTE.hudMuted;
    ctx.fillText(`Wood ${game.stats.wood} · Stone ${game.stats.stone} · Berries ${game.stats.berries} · Wolves driven off ${game.stats.wolves}`, W / 2, H / 2 + 2);
    ctx.fillText(`Built: ${game.player.campfires.length} campfire${game.player.campfires.length === 1 ? '' : 's'} · ${game.player.shelters.length} shelter${game.player.shelters.length === 1 ? '' : 's'}`, W / 2, H / 2 + 30);
    ctx.fillStyle = '#ffd23e';
    ctx.font = 'bold 22px Georgia, serif';
    ctx.fillText('Click or press Enter to play again', W / 2, H / 2 + 84);
    ctx.restore();
  }

  const renderer = {
    draw(game, time) {
      const { world, player, clock, wolves, floaters, gatherer, state } = game;
      ctx.clearRect(0, 0, CONFIG.viewWidth, CONFIG.viewHeight);
      if (state === 'title') {
        drawTitle(ctx, game);
        return;
      }

      // Camera follows the player, clamped to the island.
      const camera = {
        x: Math.max(0, Math.min(world.width - CONFIG.viewWidth, player.x - CONFIG.viewWidth / 2)),
        y: Math.max(0, Math.min(world.height - CONFIG.viewHeight, player.y - CONFIG.viewHeight / 2)),
      };
      ctx.save();
      ctx.translate(-camera.x, -camera.y);

      // Sea, sand, grass.
      ctx.fillStyle = '#3a86c2';
      ctx.fillRect(camera.x - 20, camera.y - 20, CONFIG.viewWidth + 40, CONFIG.viewHeight + 40);
      ctx.fillStyle = PALETTE.sand;
      ctx.beginPath();
      ctx.ellipse(world.centerX, world.centerY, world.islandRX + 70, world.islandRY + 70, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PALETTE.grass;
      ctx.beginPath();
      ctx.ellipse(world.centerX, world.centerY, world.islandRX, world.islandRY, 0, 0, Math.PI * 2);
      ctx.fill();
      // Grass shading patches.
      ctx.fillStyle = PALETTE.grassLight;
      for (let i = 0; i < 26; i++) {
        const a = i * 2.399;
        const r = (i * 97) % world.islandRX;
        ctx.beginPath();
        ctx.ellipse(world.centerX + Math.cos(a) * r, world.centerY + Math.sin(a) * r * 0.7, 120, 70, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      // Pond.
      ctx.fillStyle = PALETTE.water;
      ctx.beginPath();
      ctx.ellipse(world.pond.x, world.pond.y, world.pond.rx, world.pond.ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PALETTE.waterDeep;
      ctx.beginPath();
      ctx.ellipse(world.pond.x, world.pond.y, world.pond.rx * 0.6, world.pond.ry * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.5)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(world.pond.x - 30, world.pond.y - 20, 60, 18, -0.3, 0.3, 2.2);
      ctx.stroke();

      for (const tuft of world.tufts) {
        ctx.strokeStyle = tuft.shade > 0.5 ? PALETTE.grassDark : PALETTE.grassLight;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(tuft.x, tuft.y);
        ctx.lineTo(tuft.x - 3, tuft.y - 8 * tuft.size);
        ctx.moveTo(tuft.x + 3, tuft.y);
        ctx.lineTo(tuft.x + 5, tuft.y - 9 * tuft.size);
        ctx.stroke();
      }
      for (const f of world.flowers) {
        ctx.fillStyle = f.color;
        ctx.beginPath();
        ctx.arc(f.x, f.y, 3, 0, Math.PI * 2);
        ctx.fill();
      }

      // Everything that stands on the ground, drawn back-to-front.
      const drawables = [];
      for (const t of world.trees) if (t.hitsLeft > 0) drawables.push({ y: t.y, draw: () => drawTree(ctx, t, time) });
      for (const r of world.rocks) if (r.hitsLeft > 0) drawables.push({ y: r.y, draw: () => drawRock(ctx, r) });
      for (const b of world.bushes) drawables.push({ y: b.y, draw: () => drawBush(ctx, b) });
      for (const s of player.shelters) drawables.push({ y: s.y, draw: () => drawShelter(ctx, s) });
      for (const f of player.campfires) drawables.push({ y: f.y, draw: () => drawCampfire(ctx, f, time) });
      for (const w of wolves.list) drawables.push({ y: w.y, draw: () => drawWolf(ctx, w, time) });
      drawables.push({ y: player.y, draw: () => drawPlayer(ctx, player, time) });
      drawables.sort((a, b) => a.y - b.y);
      for (const d of drawables) d.draw();

      // Gathering progress ring over the node being worked.
      if (gatherer.active && gatherer.target) {
        const t = gatherer.target;
        const frac = gatherer.progress / CONFIG.gatherSecondsPerHit;
        ctx.strokeStyle = 'rgba(0,0,0,0.4)';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.arc(t.x, t.y - 52, 14, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = '#ffd23e';
        ctx.beginPath();
        ctx.arc(t.x, t.y - 52, 14, -Math.PI / 2, -Math.PI / 2 + frac * Math.PI * 2);
        ctx.stroke();
      }

      // Floating labels ("+2 Wood", "-10", "Built Campfire!").
      ctx.textAlign = 'center';
      for (const fl of floaters) {
        ctx.globalAlpha = Math.min(1, fl.life);
        ctx.font = 'bold 17px Georgia, serif';
        ctx.fillStyle = fl.color;
        ctx.fillText(fl.text, fl.x, fl.y - (1.4 - fl.life) * 24);
      }
      ctx.globalAlpha = 1;

      // Click-to-move marker.
      if (game.input.moveTarget) {
        ctx.strokeStyle = 'rgba(255,255,255,0.8)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(game.input.moveTarget.x, game.input.moveTarget.y, 8 + Math.sin(time * 6) * 2, 0, Math.PI * 2);
        ctx.stroke();
      }

      drawNight(ctx, game, camera, time);
      ctx.restore();

      if (state === 'playing' || state === 'paused') {
        game.hud.draw(ctx, game);
        if (state === 'paused') {
          ctx.fillStyle = 'rgba(10, 14, 10, 0.55)';
          ctx.fillRect(0, 0, CONFIG.viewWidth, CONFIG.viewHeight);
          panel(ctx, CONFIG.viewWidth / 2 - 200, CONFIG.viewHeight / 2 - 70, 400, 140);
          ctx.textAlign = 'center';
          ctx.fillStyle = PALETTE.hudText;
          ctx.font = 'bold 40px Georgia, serif';
          ctx.fillText('PAUSED', CONFIG.viewWidth / 2, CONFIG.viewHeight / 2 - 8);
          ctx.font = '16px Georgia, serif';
          ctx.fillStyle = PALETTE.hudMuted;
          ctx.fillText('Press P to carry on', CONFIG.viewWidth / 2, CONFIG.viewHeight / 2 + 30);
          ctx.textAlign = 'left';
        }
      }
      if (state === 'won') drawEnd(ctx, game, true);
      if (state === 'lost') drawEnd(ctx, game, false);
    },
  };

  return renderer;
}
