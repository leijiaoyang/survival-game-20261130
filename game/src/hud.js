// The HUD, drawn in the same flat storybook style as the world: health
// and hunger bars, the day clock, the belt of gathered goods, and the
// crafting buttons with their costs. It also owns the toast messages and
// the clickable button rectangles (the game maps mouse clicks through them).
import { CONFIG, PALETTE } from './config.js';

export function createHud() {
  const hud = {
    message: '',
    messageTimer: 0,
    buttons: [], // { x, y, w, h, key, label } in canvas coordinates
  };

  hud.announce = (text) => {
    hud.message = text;
    hud.messageTimer = 3.2;
  };

  hud.update = (dt) => {
    if (hud.messageTimer > 0) hud.messageTimer -= dt;
  };

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function bar(ctx, x, y, w, h, frac, color, label, icon) {
    ctx.fillStyle = PALETTE.hudPanel;
    roundRect(ctx, x, y, w, h, 9);
    ctx.fill();
    ctx.strokeStyle = PALETTE.hudEdge;
    ctx.lineWidth = 2;
    ctx.stroke();
    const inner = 4;
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    roundRect(ctx, x + inner + 26, y + inner, w - inner * 2 - 26, h - inner * 2, 6);
    ctx.fill();
    ctx.fillStyle = color;
    const fillW = Math.max(0, (w - inner * 2 - 26) * Math.min(1, Math.max(0, frac)));
    if (fillW > 0) {
      roundRect(ctx, x + inner + 26, y + inner, fillW, h - inner * 2, 6);
      ctx.fill();
    }
    ctx.fillStyle = PALETTE.hudText;
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(icon, x + 9, y + h / 2 + 1);
    ctx.textAlign = 'right';
    ctx.fillText(label, x + w - 8, y + h / 2 + 1);
    ctx.textAlign = 'left';
  }

  function drawClock(ctx, clock, cx, cy) {
    // A round day dial: sky by day, deep blue by night, a sun or moon hand.
    ctx.fillStyle = clock.isNight ? '#141c33' : clock.isDusk ? '#e8a06b' : '#8ec9ee';
    ctx.beginPath();
    ctx.arc(cx, cy, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.hudEdge;
    ctx.lineWidth = 2;
    ctx.stroke();
    const angle = (clock.cycle - 0.25) * Math.PI * 2;
    const hx = cx + Math.cos(angle) * 22;
    const hy = cy + Math.sin(angle) * 22;
    ctx.fillStyle = clock.isNight ? '#f4e3b2' : '#ffd23e';
    ctx.beginPath();
    ctx.arc(hx, hy, 8, 0, Math.PI * 2);
    ctx.fill();
    if (clock.isNight) {
      ctx.fillStyle = PALETTE.hudPanel;
      ctx.beginPath();
      ctx.arc(hx + 4, hy - 2, 7, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = PALETTE.hudText;
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(`Day ${clock.day}`, cx, cy + 50);
    ctx.fillStyle = PALETTE.hudText;
    ctx.font = '12px Georgia, serif';
    ctx.fillText(clock.phaseName, cx, cy + 66);
    ctx.textAlign = 'left';
  }

  hud.draw = (ctx, game) => {
    const { player, clock, crafter, wolves } = game;
    const W = CONFIG.viewWidth;
    const H = CONFIG.viewHeight;

    // Top-left: health and hunger.
    bar(ctx, 16, 14, 250, 30, player.health / CONFIG.playerMaxHealth, PALETTE.health, `${Math.ceil(player.health)}`, '♥');
    bar(ctx, 16, 50, 250, 30, player.hunger / CONFIG.playerMaxHunger, PALETTE.hunger, `${Math.ceil(player.hunger)}`, '🍖');

    // Top-centre: the day dial.
    drawClock(ctx, clock, W / 2, 48);

    // Top-right: the goal reminder.
    ctx.fillStyle = PALETTE.hudPanel;
    roundRect(ctx, W - 296, 14, 280, 66, 10);
    ctx.fill();
    ctx.strokeStyle = PALETTE.hudEdge;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = PALETTE.hudText;
    ctx.font = 'bold 14px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText('Survive 3 nights — the boat comes', W - 284, 32);
    ctx.fillStyle = PALETTE.hudMuted;
    ctx.font = '13px Georgia, serif';
    const shelterDone = player.shelters.length > 0;
    const fireDone = player.campfires.length > 0;
    ctx.fillText(`${shelterDone ? '✓' : '○'} Shelter built    ${fireDone ? '✓' : '○'} Campfire lit`, W - 284, 54);
    const threat = wolves.nearestThreat();
    ctx.fillStyle = threat ? '#ff9d9d' : PALETTE.hudMuted;
    ctx.fillText(threat ? `⚠ Wolf ${Math.round(Math.hypot(threat.x - player.x, threat.y - player.y) / 10)}m away` : 'No wolves near', W - 284, 72);

    // Toast message below the dial.
    if (hud.messageTimer > 0) {
      ctx.globalAlpha = Math.min(1, hud.messageTimer);
      ctx.font = 'bold 16px Georgia, serif';
      const tw = ctx.measureText(hud.message).width;
      ctx.fillStyle = PALETTE.hudPanel;
      roundRect(ctx, W / 2 - tw / 2 - 14, 136, tw + 28, 32, 10);
      ctx.fill();
      ctx.strokeStyle = PALETTE.hudEdge;
      ctx.stroke();
      ctx.fillStyle = PALETTE.hudText;
      ctx.textAlign = 'center';
      ctx.fillText(hud.message, W / 2, 153);
      ctx.globalAlpha = 1;
      ctx.textAlign = 'left';
    }

    // Bottom-left: the belt — everything gathered, with counts.
    const belt = [
      ['🪵', 'Wood', player.inventory.wood],
      ['🪨', 'Stone', player.inventory.stone],
      ['🫐', 'Berries', player.inventory.berries],
      ['🥩', 'Meat', player.inventory.meat],
      ['🔥', 'Torch', player.torches],
    ];
    const slotW = 86;
    const beltX = 16;
    const beltY = H - 64;
    hud.slots = [];
    belt.forEach(([icon, name, count], i) => {
      const x = beltX + i * (slotW + 8);
      ctx.fillStyle = PALETTE.hudPanel;
      roundRect(ctx, x, beltY, slotW, 48, 10);
      ctx.fill();
      ctx.strokeStyle = PALETTE.hudEdge;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.font = '20px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(icon, x + 22, beltY + 30);
      ctx.fillStyle = PALETTE.hudText;
      ctx.font = 'bold 15px Georgia, serif';
      ctx.fillText(String(count), x + 52, beltY + 22);
      ctx.fillStyle = PALETTE.hudMuted;
      ctx.font = '11px Georgia, serif';
      ctx.fillText(name, x + 52, beltY + 38);
      hud.slots.push({ x, y: beltY, w: slotW, h: 48, name });
    });
    // Eat hint above the belt, on a dark pill so it reads day and night.
    ctx.font = '12px Georgia, serif';
    const eatHint = 'Q eat berries · E eat meat · click a slot to eat';
    const eatW = ctx.measureText(eatHint).width;
    ctx.fillStyle = PALETTE.hudPanel;
    roundRect(ctx, beltX - 6, beltY - 22, eatW + 12, 18, 8);
    ctx.fill();
    ctx.fillStyle = PALETTE.hudText;
    ctx.textAlign = 'left';
    ctx.fillText(eatHint, beltX, beltY - 9);

    // Bottom-right: the crafting buttons, with costs, greyed when unaffordable.
    hud.buttons = [];
    const btnW = 150;
    const btnH = 48;
    const btnX = W - 16 - btnW;
    Object.keys(CONFIG.recipes).forEach((name, i) => {
      const recipe = CONFIG.recipes[name];
      const y = H - 64 - i * (btnH + 8);
      const afford = crafter.canAfford(name);
      ctx.globalAlpha = afford ? 1 : 0.55;
      ctx.fillStyle = PALETTE.hudPanel;
      roundRect(ctx, btnX, y, btnW, btnH, 10);
      ctx.fill();
      ctx.strokeStyle = crafter.lastBuilt === name ? '#ffd23e' : PALETTE.hudEdge;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = PALETTE.hudText;
      ctx.font = 'bold 14px Georgia, serif';
      ctx.textAlign = 'left';
      ctx.fillText(`[${recipe.key}] ${recipe.label}`, btnX + 10, y + 19);
      ctx.fillStyle = PALETTE.hudMuted;
      ctx.font = '12px Georgia, serif';
      const cost = Object.entries(recipe)
        .filter(([k]) => k !== 'label' && k !== 'key')
        .map(([k, v]) => `${v} ${k}`)
        .join(' + ');
      ctx.fillText(cost, btnX + 10, y + 37);
      ctx.globalAlpha = 1;
      hud.buttons.push({ x: btnX, y, w: btnW, h: btnH, key: recipe.key, label: recipe.label });
    });

    // Controls hint, centred just above the belt, on a dark pill.
    ctx.font = '12px Georgia, serif';
    const controlsHint = 'WASD / arrows move · click to walk & gather · Space swing · P pause · M mute';
    const controlsW = ctx.measureText(controlsHint).width;
    ctx.fillStyle = PALETTE.hudPanel;
    roundRect(ctx, W / 2 - controlsW / 2 - 8, beltY - 22, controlsW + 16, 18, 8);
    ctx.fill();
    ctx.fillStyle = PALETTE.hudText;
    ctx.textAlign = 'center';
    ctx.fillText(controlsHint, W / 2, beltY - 9);
    ctx.textAlign = 'left';
  };

  // Which HUD button (if any) sits under a canvas point?
  hud.buttonAt = (x, y) => hud.buttons.find((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) ?? null;
  hud.slotAt = (x, y) => (hud.slots ?? []).find((s) => x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h) ?? null;

  return hud;
}
