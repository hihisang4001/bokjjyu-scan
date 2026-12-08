import type { SoundKind } from '../types';

// 따뜻한 8비트 레트로 게임기(GBA/다마고치) Web Audio 사운드 엔진
class RetroSoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;

  public setEnabled(val: boolean): void {
    this.enabled = val;
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  private ensureContext(): AudioContext | null {
    if (!this.enabled) return null;
    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  private playChip(
    freq: number,
    duration: number,
    type: OscillatorType = 'square',
    volume = 0.045,
    delay = 0,
    endFreq?: number
  ): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public play(kind: SoundKind): void {
    if (!this.enabled) return;

    switch (kind) {
      case 'click':
        this.playChip(660, 0.045, 'square', 0.035, 0, 520);
        break;

      case 'scan':
        this.playChip(523.25, 0.06, 'square', 0.035, 0);
        this.playChip(783.99, 0.08, 'square', 0.035, 0.065);
        break;

      case 'heartbeat':
        // 귀여운 8비트 폴짝·하트 효과음
        this.playChip(587.33, 0.06, 'triangle', 0.075, 0);
        this.playChip(880, 0.1, 'triangle', 0.075, 0.07);
        break;

      case 'hammer':
        // 톡! 톡! 8비트 망치질
        this.playChip(440, 0.05, 'square', 0.04, 0, 220);
        this.playChip(520, 0.05, 'square', 0.04, 0.12, 240);
        break;

      case 'bubble':
        // 뽀글뽀글 8비트 상승음
        this.playChip(392, 0.07, 'triangle', 0.07, 0, 784);
        this.playChip(523, 0.08, 'triangle', 0.065, 0.09, 1046);
        break;

      case 'alert':
        this.playChip(659.25, 0.07, 'square', 0.032, 0);
        this.playChip(523.25, 0.09, 'square', 0.032, 0.085);
        break;

      case 'sparkle':
        this.playChip(659.25, 0.065, 'triangle', 0.065, 0);
        this.playChip(783.99, 0.065, 'triangle', 0.065, 0.065);
        this.playChip(1046.5, 0.11, 'triangle', 0.065, 0.13);
        break;

      case 'unlock':
        // 8비트 레벨업 팡파레!
        this.playChip(523.25, 0.08, 'square', 0.038, 0);
        this.playChip(659.25, 0.08, 'square', 0.038, 0.085);
        this.playChip(783.99, 0.09, 'square', 0.04, 0.17);
        this.playChip(1046.5, 0.22, 'triangle', 0.075, 0.27);
        break;
    }
  }
}

export const scannerSound = new RetroSoundEngine();
