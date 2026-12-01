// The day/night clock: one cycle is a full day, split into daylight, dusk,
// night and dawn. Everything that cares about light — the sky tint, the
// wolf spawns, the win condition — reads this one module.
import { CONFIG } from './config.js';

export function createDayNight() {
  const clock = {
    day: 1,
    time: 0.08 * CONFIG.dayLengthSeconds, // start a little after dawn
    get cycle() {
      return this.time / CONFIG.dayLengthSeconds;
    },
    get isDay() {
      return this.cycle < CONFIG.dayFraction;
    },
    get isNight() {
      const c = this.cycle;
      return c >= CONFIG.dayFraction + CONFIG.duskFraction && c < 0.97;
    },
    get isDusk() {
      const c = this.cycle;
      return c >= CONFIG.dayFraction && c < CONFIG.dayFraction + CONFIG.duskFraction;
    },
    // 0 at noon, 1 at midnight: how dark the world is right now.
    get darkness() {
      const c = this.cycle;
      const dayEnd = CONFIG.dayFraction;
      const duskEnd = dayEnd + CONFIG.duskFraction;
      if (c < dayEnd) return 0;
      if (c < duskEnd) return (c - dayEnd) / CONFIG.duskFraction;
      if (c < 0.97) return 1;
      return 1 - (c - 0.97) / 0.03;
    },
    // A friendly label for the HUD clock.
    get phaseName() {
      if (this.isDay) return 'Day';
      if (this.isDusk) return 'Dusk';
      if (this.isNight) return 'Night';
      return 'Dawn';
    },
    // "Day 2 — Night" style label.
    get label() {
      return `Day ${this.day} — ${this.phaseName}`;
    },
  };

  // Advance the clock; returns true when a new day dawns.
  clock.update = (dt) => {
    clock.time += dt;
    if (clock.time >= CONFIG.dayLengthSeconds) {
      clock.time -= CONFIG.dayLengthSeconds;
      clock.day += 1;
      return true;
    }
    return false;
  };

  // Jump the clock (used by screenshot presets).
  clock.setTime = (day, fraction) => {
    clock.day = day;
    clock.time = fraction * CONFIG.dayLengthSeconds;
  };

  return clock;
}
