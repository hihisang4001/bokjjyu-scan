import type { SoundKind } from '../types';

class ScannerSoundEngine {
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

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.08,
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
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.012);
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
        this.playTone(760, 0.045, 'triangle', 0.06, 0, 520);
        break;

      case 'scan':
        this.playTone(620, 0.07, 'sine', 0.065, 0, 880);
        this.playTone(940, 0.11, 'sine', 0.055, 0.08, 1180);
        break;

      case 'heartbeat':
        // 부드러운 두근-두근 펄스
        this.playTone(98, 0.11, 'sine', 0.14, 0, 58);
        this.playTone(86, 0.13, 'sine', 0.11, 0.17, 48);
        break;

      case 'hammer':
        // 톡! 톡! 귀여운 망치질 효과음
        this.playTone(540, 0.055, 'triangle', 0.08, 0, 260);
        this.playTone(620, 0.055, 'triangle', 0.08, 0.14, 290);
        break;

      case 'bubble':
        // 뽀글-뽀글 물방울 상승음
        this.playTone(340, 0.09, 'sine', 0.07, 0, 680);
        this.playTone(460, 0.1, 'sine', 0.065, 0.11, 920);
        break;

      case 'alert':
        // 부드러운 감리관 알림 삐-삐
        this.playTone(720, 0.075, 'sine', 0.06, 0);
        this.playTone(580, 0.09, 'sine', 0.055, 0.095);
        break;

      case 'sparkle':
        // 따뜻한 반짝 3음
        this.playTone(660, 0.08, 'sine', 0.055, 0);
        this.playTone(880, 0.09, 'sine', 0.055, 0.07);
        this.playTone(1046, 0.13, 'sine', 0.05, 0.14);
        break;

      case 'unlock':
        // 주수 해금 팡파레 4화음
        this.playTone(523.25, 0.11, 'triangle', 0.07, 0);
        this.playTone(659.25, 0.11, 'triangle', 0.07, 0.1);
        this.playTone(783.99, 0.12, 'triangle', 0.075, 0.2);
        this.playTone(1046.5, 0.28, 'sine', 0.08, 0.31);
        break;
    }
  }
}

export const scannerSound = new ScannerSoundEngine();
