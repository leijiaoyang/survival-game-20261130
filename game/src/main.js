// Emberfall Isle — the entry point. Wires the modules together, runs the
// game loop, and owns the state machine: title → playing → paused →
// won / lost. The game is won by surviving until dawn of day 4; it is lost
// when health reaches zero. Nothing here loads over the network.
import { CONFIG } from './config.js';
import { createInput } from './input.js';
import { createWorld } from './world.js';
import { createPlayer } from './player.js';
import { createGatherer } from './gather.js';
import { createCrafter } from './craft.js';
import { createWolves } from './enemies.js';
import { createDayNight } from './daynight.js';
import { createSounds } from './audio.js';
import { createHud } from './hud.js';
import { createRenderer } from './render.js';
import { applyShotPreset } from './shots.js';
import { hashSeed } from './random.js';

const canvas = document.getElementById('game');
const statusLine = document.getElementById('status');
const params = new URLSearchParams(window.location.search);
const seed = hashSeed(params.get('seed') ?? 'emberfall');
const shot = params.get('shot');

const input = createInput(canvas);
const sounds = createSounds();
const world = createWorld(seed);
const player = createPlayer(world);
const clock = createDayNight();
const hud = createHud();
const floaters = [];
const wolves = createWolves(world, player, sounds, floaters);
const gatherer = createGatherer(world, player, sounds, floaters);
const crafter = createCrafter(player, sounds, floaters, (text) => hud.announce(text));
const renderer = createRenderer(canvas);

const game = {
  state: 'title',
  world,
  player,
  clock,
  wolves,
  gatherer,
  crafter,
  hud,
  input,
  floaters,
  stats: { wood: 0, stone: 0, berries: 0, wolves: 0 },
  bestDays: Number(window.localStorage?.getItem('emberfall-best-days') ?? 0) || 0,
  time: 0,
};

function resize() {
  const scale = Math.min(window.innerWidth / CONFIG.viewWidth, window.innerHeight / CONFIG.viewHeight);
  canvas.width = CONFIG.viewWidth;
  canvas.height = CONFIG.viewHeight;
  canvas.style.width = `${Math.floor(CONFIG.viewWidth * scale)}px`;
  canvas.style.height = `${Math.floor(CONFIG.viewHeight * scale)}px`;
}
window.addEventListener('resize', resize);
resize();

// The canvas works in logical coordinates; the mouse needs world ones.
function updateMouseWorld() {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  const screenX = (input.mouseX - 0) * scaleX;
  const screenY = (input.mouseY - 0) * scaleY;
  const camera = {
    x: Math.max(0, Math.min(world.width - CONFIG.viewWidth, player.x - CONFIG.viewWidth / 2)),
    y: Math.max(0, Math.min(world.height - CONFIG.viewHeight, player.y - CONFIG.viewHeight / 2)),
  };
  input.mouseWorldX = camera.x + screenX;
  input.mouseWorldY = camera.y + screenY;
}

function startGame() {
  sounds.ensure();
  game.state = 'playing';
  hud.announce('Day 1 — gather wood and stone before dark!');
  statusLine.textContent = 'Playing Emberfall Isle. Gather, build, survive three nights.';
}

function endGame(won) {
  game.state = won ? 'won' : 'lost';
  const days = Math.max(0, clock.day - 1);
  if (days > game.bestDays) {
    game.bestDays = days;
    try {
      window.localStorage?.setItem('emberfall-best-days', String(days));
    } catch {
      // Private browsing or a blocked store: the best-days line just resets.
    }
  }
  sounds.play(won ? 'win' : 'lose');
  statusLine.textContent = won ? 'Rescued! You survived three nights.' : 'The isle keeps you. Press Enter to play again.';
}

function handleClick() {
  if (!input.clicked) return;
  // HUD first: crafting buttons and belt slots eat the click.
  const button = hud.buttonAt(input.clickX, input.clickY);
  if (button) {
    crafter.tryBuildKey(button.key);
    return;
  }
  const slot = hud.slotAt(input.clickX, input.clickY);
  if (slot) {
    if (slot.name === 'Berries') player.eat('berries') && sounds.play('eat');
    if (slot.name === 'Meat') player.eat('meat') && sounds.play('eat');
    return;
  }
  // Otherwise the click is a walk order in the world.
  input.moveTarget = { x: input.mouseWorldX, y: input.mouseWorldY };
}

function update(dt) {
  game.time += dt;
  // A screenshot preset is a frozen moment: the staged state must not
  // decay, walk off or be cleared before the picture is taken.
  if (game.freezeShot) return;
  hud.update(dt);
  for (const fl of floaters) fl.life -= dt;
  game.floaters = floaters.filter((fl) => fl.life > 0);

  if (game.state === 'title') {
    if (input.wasPressed('enter') || input.clicked) startGame();
    return;
  }
  if (game.state === 'won' || game.state === 'lost') {
    if (input.wasPressed('enter') || input.clicked) {
      // A fresh run: rebuild the world from the same seed.
      location.reload();
    }
    return;
  }
  if (input.wasPressed('p')) {
    game.state = game.state === 'paused' ? 'playing' : 'paused';
    statusLine.textContent = game.state === 'paused' ? 'Paused.' : 'Playing Emberfall Isle.';
  }
  if (input.wasPressed('m')) {
    const muted = sounds.toggleMute();
    hud.announce(muted ? 'Sound off' : 'Sound on');
  }
  if (game.state === 'paused') return;

  updateMouseWorld();
  handleClick();

  // Crafting keys and eating keys.
  if (input.wasPressed('1')) crafter.tryBuildKey('1');
  if (input.wasPressed('2')) crafter.tryBuildKey('2');
  if (input.wasPressed('3')) crafter.tryBuildKey('3');
  if (input.wasPressed('q') && player.eat('berries')) sounds.play('eat');
  if (input.wasPressed('e') && player.eat('meat')) sounds.play('eat');

  const dawned = clock.update(dt);
  if (dawned) {
    wolves.clearDay();
    hud.announce(`Day ${clock.day} — ${clock.day > CONFIG.daysToWin ? 'the boat is coming!' : 'another night survived.'}`);
    if (clock.day > CONFIG.daysToWin) {
      endGame(true);
      return;
    }
  }
  sounds.setNight(clock.isNight);

  player.nearFire = player.campfires.some(
    (f) => Math.hypot(f.x - player.x, f.y - player.y) < CONFIG.campfireLightRadius,
  );
  player.update(dt, input, clock);
  world.update(dt);
  gatherer.update(dt, input);
  wolves.update(dt, clock, input);

  // Tally the run for the end screen.
  game.stats.wood = Math.max(game.stats.wood, player.inventory.wood);
  game.stats.stone = Math.max(game.stats.stone, player.inventory.stone);
  game.stats.berries = Math.max(game.stats.berries, player.inventory.berries);
  game.stats.wolves = wolves.drivenOff;

  if (player.health <= 0) {
    endGame(false);
  }
}

let last = performance.now();
// A handle for playtesting and debugging from the browser console.
window.emberfall = game;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  renderer.draw(game, game.time);
  input.endFrame();
  requestAnimationFrame(frame);
}

// A screenshot preset skips the title screen and stages a moment, frozen
// in place so the picture shows exactly the state it claims.
if (shot) {
  applyShotPreset(game, shot);
  game.state = 'playing';
  game.freezeShot = true;
  statusLine.textContent = `Emberfall Isle, ${shot} scene.`;
}

requestAnimationFrame(frame);
