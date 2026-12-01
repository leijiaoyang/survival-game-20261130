// Sound: every effect is synthesised with WebAudio, so the game ships no
// audio files at all. A tiny helper builds short blips, thunks and chimes
// out of oscillators and noise; music is a soft two-note evening drone
// that only plays at night. M toggles mute.
export function createSounds() {
  const sounds = {
    muted: false,
    ctx: null,
    nightDrone: null,
  };

  sounds.ensure = () => {
    if (!sounds.ctx) {
      try {
        sounds.ctx = new (window.AudioContext || window.webkitAudioContext)();
      } catch {
        sounds.ctx = null;
      }
    }
    if (sounds.ctx && sounds.ctx.state === 'suspended') sounds.ctx.resume();
    return sounds.ctx;
  };

  function tone(freq, dur, type, vol, slideTo) {
    const ctx = sounds.ensure();
    if (!ctx || sounds.muted) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + dur);
    gain.gain.setValueAtTime(vol, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + dur);
  }

  function noise(dur, vol, lowpass) {
    const ctx = sounds.ensure();
    if (!ctx || sounds.muted) return;
    const len = Math.floor(ctx.sampleRate * dur);
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowpass;
    const gain = ctx.createGain();
    gain.gain.value = vol;
    src.connect(filter).connect(gain).connect(ctx.destination);
    src.start();
  }

  sounds.play = (name) => {
    if (sounds.muted) return;
    switch (name) {
      case 'chop': noise(0.09, 0.5, 900); tone(140, 0.08, 'triangle', 0.25, 70); break;
      case 'mine': tone(320, 0.07, 'square', 0.12, 180); noise(0.05, 0.3, 2400); break;
      case 'pickup': tone(660, 0.09, 'sine', 0.22, 990); break;
      case 'gather': tone(520, 0.1, 'sine', 0.2, 780); break;
      case 'craft': tone(392, 0.12, 'sine', 0.22); setTimeout(() => tone(523, 0.16, 'sine', 0.22), 90); setTimeout(() => tone(659, 0.2, 'sine', 0.2), 180); break;
      case 'deny': tone(180, 0.14, 'square', 0.12, 120); break;
      case 'eat': tone(440, 0.08, 'sine', 0.2, 330); setTimeout(() => tone(520, 0.1, 'sine', 0.18), 100); break;
      case 'hurt': tone(220, 0.2, 'sawtooth', 0.22, 90); break;
      case 'hit': noise(0.07, 0.4, 1600); tone(200, 0.07, 'triangle', 0.2, 120); break;
      case 'growl': tone(70, 0.5, 'sawtooth', 0.16, 55); break;
      case 'win': [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, 0.25, 'sine', 0.22), i * 130)); break;
      case 'lose': [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.3, 'triangle', 0.18), i * 160)); break;
      default: break;
    }
  };

  // A low night drone, started once, faded by the caller through setNight.
  sounds.setNight = (isNight) => {
    const ctx = sounds.ensure();
    if (!ctx) return;
    if (isNight && !sounds.nightDrone) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = 55;
      gain.gain.value = sounds.muted ? 0 : 0.05;
      osc.connect(gain).connect(ctx.destination);
      osc.start();
      sounds.nightDrone = { osc, gain };
    } else if (!isNight && sounds.nightDrone) {
      const { osc, gain } = sounds.nightDrone;
      gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 1);
      setTimeout(() => { try { osc.stop(); } catch { /* already stopped */ } }, 1100);
      sounds.nightDrone = null;
    }
    if (sounds.nightDrone) sounds.nightDrone.gain.gain.value = sounds.muted ? 0 : 0.05;
  };

  sounds.toggleMute = () => {
    sounds.muted = !sounds.muted;
    if (sounds.nightDrone) sounds.nightDrone.gain.gain.value = sounds.muted ? 0 : 0.05;
    return sounds.muted;
  };

  return sounds;
}
