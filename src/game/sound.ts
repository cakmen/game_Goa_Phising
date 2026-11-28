class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;
  private lastStepTime = 0;

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(mute: boolean): void {
    this.muted = mute;
  }

  public toggleMute(): boolean {
    this.muted = !this.muted;
    return this.muted;
  }

  private ensureContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      try {
        this.ctx = new AudioCtx();
      } catch {
        return null;
      }
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.12,
    slideToFreq?: number,
    delay = 0,
  ): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideToFreq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideToFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playFootstep(): void {
    const now = performance.now();
    if (now - this.lastStepTime < 260) return;
    this.lastStepTime = now;
    const jitter = 0.92 + Math.random() * 0.16;
    this.playTone(130 * jitter, 0.06, 'triangle', 0.04, 80);
  }

  public playJump(): void {
    const jitter = 0.94 + Math.random() * 0.12;
    this.playTone(260 * jitter, 0.16, 'sine', 0.1, 480 * jitter);
  }

  public playCrystalPickup(): void {
    this.playTone(660, 0.12, 'triangle', 0.12, 880, 0);
    this.playTone(990, 0.18, 'sine', 0.11, 1320, 0.06);
  }

  public playInteractOpen(): void {
    this.playTone(440, 0.1, 'sine', 0.09, 587);
  }

  public playCorrect(): void {
    this.playTone(523.25, 0.14, 'triangle', 0.12, undefined, 0);
    this.playTone(659.25, 0.14, 'triangle', 0.12, undefined, 0.09);
    this.playTone(783.99, 0.24, 'triangle', 0.13, undefined, 0.18);
  }

  public playHurt(): void {
    this.playTone(190, 0.18, 'sawtooth', 0.11, 95, 0);
    this.playTone(140, 0.22, 'square', 0.07, 75, 0.08);
  }

  public playPortalUnlock(): void {
    this.playTone(392, 0.2, 'sine', 0.11, undefined, 0);
    this.playTone(523.25, 0.2, 'sine', 0.11, undefined, 0.12);
    this.playTone(659.25, 0.24, 'triangle', 0.12, undefined, 0.24);
    this.playTone(1046.5, 0.45, 'sine', 0.13, undefined, 0.36);
  }

  public playVictory(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.26, 'triangle', 0.13, undefined, idx * 0.11);
    });
  }
}

export const soundEngine = new SoundEngine();
