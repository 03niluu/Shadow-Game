import { GameSettings } from './types';

class ShadowboundAudio {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private droneGain: GainNode | null = null;
  private droneOscs: OscillatorNode[] = [];
  private muted = false;
  private volume = 0.65;
  private lastStepTime = 0;

  public configure(settings: GameSettings): void {
    this.muted = settings.muted;
    this.volume = settings.volume;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(
        this.muted ? 0 : this.volume * 0.45,
        this.ctx.currentTime,
        0.04
      );
    }
  }

  public unlock(): void {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : this.volume * 0.45;
      this.masterGain.connect(this.ctx.destination);
      this.startAmbientDrone();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
  }

  private startAmbientDrone(): void {
    if (!this.ctx || !this.masterGain || this.droneOscs.length > 0) return;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 260;

    this.droneGain = this.ctx.createGain();
    this.droneGain.gain.value = 0.08;

    filter.connect(this.droneGain);
    this.droneGain.connect(this.masterGain);

    // Dark fantasy Dorian fifth drone (D2 + A2 + F3 subtle shimmer)
    const freqs = [73.42, 110.0, 146.83];
    for (let i = 0; i < freqs.length; i++) {
      const osc = this.ctx.createOscillator();
      osc.type = i === 0 ? 'triangle' : 'sine';
      osc.frequency.value = freqs[i];
      osc.detune.value = i === 1 ? -4 : i === 2 ? 5 : 0;
      const g = this.ctx.createGain();
      g.gain.value = i === 2 ? 0.25 : 0.45;
      osc.connect(g);
      g.connect(filter);
      osc.start();
      this.droneOscs.push(osc);
    }
  }

  private playTone(
    freqStart: number,
    freqEnd: number,
    duration: number,
    type: OscillatorType,
    gainPeak: number,
    delay = 0
  ): void {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const t = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, t);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), t + duration);

    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(gainPeak, t + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(t);
    osc.stop(t + duration + 0.02);
  }

  public playFootstep(): void {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    if (now - this.lastStepTime < 0.24) return;
    this.lastStepTime = now;
    const jitter = 0.88 + Math.random() * 0.24;
    this.playTone(135 * jitter, 58, 0.06, 'triangle', 0.11);
  }

  public playJump(): void {
    this.playTone(190, 410, 0.14, 'sine', 0.18);
    this.playTone(120, 240, 0.12, 'triangle', 0.1);
  }

  public playLand(heavy = false): void {
    this.playTone(heavy ? 110 : 140, 42, heavy ? 0.14 : 0.08, 'triangle', heavy ? 0.24 : 0.14);
  }

  public playShadowToggle(active: boolean): void {
    if (active) {
      this.playTone(165, 330, 0.22, 'sine', 0.2);
      this.playTone(247, 494, 0.28, 'triangle', 0.14, 0.04);
    } else {
      this.playTone(310, 140, 0.18, 'sine', 0.14);
    }
  }

  public playMirrorRotate(): void {
    this.playTone(520, 740, 0.09, 'triangle', 0.16);
    this.playTone(280, 210, 0.07, 'sine', 0.12, 0.03);
  }

  public playSwitchActivate(): void {
    this.playTone(293.66, 440, 0.2, 'triangle', 0.2);
    this.playTone(440, 587.33, 0.26, 'sine', 0.18, 0.08);
  }

  public playOrbCollect(): void {
    this.playTone(587.33, 880, 0.14, 'sine', 0.2);
    this.playTone(880, 1174.66, 0.2, 'sine', 0.14, 0.06);
  }

  public playCheckpoint(): void {
    const notes = [293.66, 369.99, 440, 587.33];
    notes.forEach((n, idx) => {
      this.playTone(n, n * 1.01, 0.35, 'sine', 0.16, idx * 0.07);
    });
  }

  public playLumiHint(): void {
    this.playTone(784, 1046.5, 0.18, 'sine', 0.16);
    this.playTone(1046.5, 1318.5, 0.24, 'sine', 0.12, 0.08);
  }

  public playEnemyAlert(): void {
    this.playTone(185, 92, 0.26, 'sawtooth', 0.13);
  }

  public playEnemyBurn(): void {
    this.playTone(420, 190, 0.12, 'sawtooth', 0.09);
  }

  public playEnemyBanish(): void {
    this.playTone(340, 95, 0.32, 'sawtooth', 0.18);
    this.playTone(587, 880, 0.34, 'sine', 0.16, 0.05);
  }

  public playPlayerHurt(): void {
    this.playTone(160, 52, 0.24, 'sawtooth', 0.26);
    this.playTone(110, 45, 0.28, 'triangle', 0.22, 0.02);
  }

  public playCrystalClaim(): void {
    const chord = [293.66, 440, 587.33, 739.99, 880];
    chord.forEach((n, idx) => {
      this.playTone(n, n * 1.005, 0.65, 'sine', 0.17, idx * 0.08);
    });
  }

  public playUiClick(): void {
    this.playTone(480, 620, 0.06, 'sine', 0.12);
  }
}

export const audio = new ShadowboundAudio();
