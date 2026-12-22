'use client';

/**
 * Lightweight Web Audio synthesizer for subtle UI clicks, elevator chimes,
 * footsteps, and arrival feedback. Off by default; zero external sound files.
 */
class AudioManagerImpl {
  constructor() {
    this.ctx = null;
    this.enabled = false;
    this.volume = 0.35;
    this.lastStepAt = 0;
  }

  configure({ enabled, volume }) {
    this.enabled = Boolean(enabled);
    if (typeof volume === 'number') this.volume = Math.max(0, Math.min(1, volume));
  }

  _ensureCtx() {
    if (!this.enabled || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      this.ctx = new Ctx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  playTone(freq, duration = 0.08, type = 'sine', gainScale = 0.14) {
    const ctx = this._ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(this.volume * gainScale, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  playClick() {
    this.playTone(580, 0.045, 'triangle', 0.1);
  }

  playInteract() {
    this.playTone(520, 0.07, 'sine', 0.14);
    setTimeout(() => this.playTone(760, 0.09, 'sine', 0.12), 50);
  }

  playElevatorChime() {
    this.playTone(659.25, 0.22, 'sine', 0.18);
    setTimeout(() => this.playTone(880, 0.3, 'sine', 0.16), 140);
  }

  playArrive() {
    this.playTone(523.25, 0.14, 'sine', 0.16);
    setTimeout(() => this.playTone(659.25, 0.14, 'sine', 0.16), 90);
    setTimeout(() => this.playTone(783.99, 0.24, 'sine', 0.18), 180);
  }

  playFootstep(sprinting = false) {
    const now = performance.now();
    const interval = sprinting ? 290 : 420;
    if (now - this.lastStepAt < interval) return;
    this.lastStepAt = now;
    this.playTone(sprinting ? 145 : 120, 0.035, 'triangle', 0.05);
  }
}

export const AudioManager = new AudioManagerImpl();
