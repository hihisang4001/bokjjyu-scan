import type { SoundKind } from '../types';

// 따뜻한 8비트 레트로 효과음 + 동물의숲식 말소리 + 잔잔한 오르골 BGM 엔진
class RetroSoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;
  private bgmEnabled = false;
  private bgmTimer: number | null = null;
  private bgmStep = 0;

  // 잔잔하고 포근한 8비트 오르골 자장가 멜로디 (Hz, 0 = 쉼표)
  private readonly BGM_MELODY: number[] = [
    523.25, 659.25, 783.99, 659.25, // C5 E5 G5 E5
    880.0, 783.99, 659.25, 0, // A5 G5 E5 -
    698.46, 659.25, 587.33, 523.25, // F5 E5 D5 C5
    587.33, 659.25, 523.25, 0, // D5 E5 C5 -
    783.99, 880.0, 1046.5, 880.0, // G5 A5 C6 A5
    783.99, 659.25, 587.33, 0, // G5 E5 D5 -
    523.25, 587.33, 659.25, 783.99, // C5 D5 E5 G5
    659.25, 587.33, 523.25, 0, // E5 D5 C5 -
  ];

  private readonly BGM_BASS: number[] = [
    261.63, 0, 329.63, 0,
    220.0, 0, 329.63, 0,
    174.61, 0, 261.63, 0,
    196.0, 0, 261.63, 0,
    261.63, 0, 392.0, 0,
    220.0, 0, 329.63, 0,
    174.61, 0, 196.0, 0,
    261.63, 0, 261.63, 0,
  ];

  public setEnabled(val: boolean): void {
    this.enabled = val;
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public isBgmEnabled(): boolean {
    return this.bgmEnabled;
  }

  private ensureContext(forceForBgm = false): AudioContext | null {
    if (!forceForBgm && !this.enabled) return null;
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
    type: OscillatorType = 'triangle',
    volume = 0.05,
    delay = 0,
    endFreq?: number,
    forceForBgm = false
  ): void {
    const ctx = this.ensureContext(forceForBgm);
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
    gain.gain.linearRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.03);
  }

  public setBgmEnabled(val: boolean): void {
    this.bgmEnabled = val;
    if (this.bgmTimer !== null) {
      window.clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
    if (!val) return;

    this.ensureContext(true);
    const playStep = () => {
      if (!this.bgmEnabled || document.hidden) return;
      const idx = this.bgmStep % this.BGM_MELODY.length;
      const note = this.BGM_MELODY[idx];
      const bass = this.BGM_BASS[idx];
      if (note > 0) {
        // 부드러운 오르골 메인 음 + 살짝 높은 배음
        this.playTone(note, 0.42, 'sine', 0.028, 0, undefined, true);
        this.playTone(note * 2, 0.22, 'triangle', 0.009, 0.01, undefined, true);
      }
      if (bass > 0) {
        this.playTone(bass, 0.46, 'triangle', 0.016, 0, undefined, true);
      }
      this.bgmStep += 1;
    };

    playStep();
    this.bgmTimer = window.setInterval(playStep, 430);
  }

  // 동물의숲 / 스타듀밸리식 귀여운 도트 대사 말소리 ("도도도독")
  public playTalkBlips(charCount = 16): void {
    if (!this.enabled) return;
    const steps = Math.max(4, Math.min(9, Math.round(charCount / 4)));
    const scale = [523.25, 587.33, 659.25, 698.46, 783.99];
    for (let i = 0; i < steps; i++) {
      const f = scale[(i * 2 + Math.floor(Math.random() * 2)) % scale.length];
      this.playTone(f, 0.045, 'triangle', 0.04, i * 0.068, f * 1.08);
    }
  }

  public play(kind: SoundKind): void {
    if (!this.enabled) return;

    switch (kind) {
      case 'click':
        this.playTone(680, 0.045, 'square', 0.032, 0, 520);
        break;

      case 'scan':
        this.playTone(523.25, 0.06, 'triangle', 0.06, 0);
        this.playTone(659.25, 0.06, 'triangle', 0.06, 0.06);
        this.playTone(783.99, 0.1, 'triangle', 0.065, 0.12);
        break;

      case 'heartbeat':
        this.playTone(587.33, 0.07, 'triangle', 0.075, 0);
        this.playTone(880, 0.12, 'triangle', 0.075, 0.075);
        this.playTone(1046.5, 0.14, 'sine', 0.055, 0.16);
        break;

      case 'pet':
        // 쓰다듬기: 포근하고 달콤한 하프 아르페지오!
        this.playTone(523.25, 0.11, 'sine', 0.06, 0);
        this.playTone(659.25, 0.12, 'sine', 0.06, 0.07);
        this.playTone(783.99, 0.13, 'sine', 0.06, 0.14);
        this.playTone(1046.5, 0.22, 'triangle', 0.065, 0.21);
        break;

      case 'munch':
        // 간식 냠냠 먹방 3연타 + 맛있어 띠링!
        this.playTone(320, 0.065, 'square', 0.036, 0, 480);
        this.playTone(350, 0.065, 'square', 0.036, 0.15, 520);
        this.playTone(380, 0.065, 'square', 0.036, 0.3, 560);
        this.playTone(783.99, 0.1, 'triangle', 0.07, 0.46);
        this.playTone(1046.5, 0.18, 'triangle', 0.075, 0.56);
        break;

      case 'peekaboo':
        // 똑똑... 까꿍!!
        this.playTone(440, 0.06, 'triangle', 0.06, 0);
        this.playTone(440, 0.06, 'triangle', 0.06, 0.12);
        this.playTone(783.99, 0.09, 'square', 0.038, 0.95);
        this.playTone(1046.5, 0.12, 'triangle', 0.08, 1.05);
        this.playTone(1318.5, 0.24, 'sine', 0.07, 1.16);
        break;

      case 'hammer':
        // 톡! 톡! 팅! (나무 망치질 + 별 반짝임)
        this.playTone(420, 0.055, 'square', 0.04, 0, 210);
        this.playTone(480, 0.055, 'square', 0.04, 0.14, 230);
        this.playTone(540, 0.055, 'square', 0.04, 0.28, 250);
        this.playTone(1174.6, 0.14, 'triangle', 0.055, 0.35);
        break;

      case 'crane':
        // 크레인 전력 충전 지잉~ + 띠링!
        this.playTone(260, 0.26, 'sawtooth', 0.025, 0, 580);
        this.playTone(659.25, 0.08, 'triangle', 0.065, 0.28);
        this.playTone(880, 0.14, 'triangle', 0.07, 0.37);
        break;

      case 'bubble':
        // 뽀글뽀글뽀글 4연타 물방울!
        this.playTone(340, 0.075, 'sine', 0.075, 0, 660);
        this.playTone(440, 0.075, 'sine', 0.075, 0.09, 820);
        this.playTone(540, 0.08, 'sine', 0.07, 0.18, 980);
        this.playTone(680, 0.1, 'sine', 0.065, 0.28, 1180);
        break;

      case 'siren':
        // 귀여운 8비트 삐뽀-삐뽀
        this.playTone(784, 0.11, 'square', 0.028, 0);
        this.playTone(587, 0.11, 'square', 0.028, 0.12);
        this.playTone(784, 0.11, 'square', 0.028, 0.24);
        this.playTone(587, 0.12, 'square', 0.028, 0.36);
        break;

      case 'kick':
        // 뿅! 팡! 발차기 점프음
        this.playTone(240, 0.12, 'triangle', 0.085, 0, 740);
        this.playTone(987.77, 0.14, 'square', 0.032, 0.12, 1318.5);
        break;

      case 'warmth':
        // 따뜻한 보일러/포근한 3화음
        this.playTone(440, 0.24, 'sine', 0.048, 0);
        this.playTone(554.37, 0.24, 'sine', 0.042, 0.05);
        this.playTone(659.25, 0.3, 'triangle', 0.05, 0.1);
        break;

      case 'alert':
        // 어이쿠! 귀여운 감리관 알림
        this.playTone(700, 0.08, 'square', 0.03, 0, 560);
        this.playTone(520, 0.1, 'square', 0.03, 0.1, 440);
        break;

      case 'sparkle':
        this.playTone(659.25, 0.07, 'triangle', 0.06, 0);
        this.playTone(783.99, 0.07, 'triangle', 0.06, 0.07);
        this.playTone(987.77, 0.08, 'triangle', 0.06, 0.14);
        this.playTone(1318.5, 0.16, 'sine', 0.06, 0.21);
        break;

      case 'unlock':
        this.playTone(523.25, 0.09, 'square', 0.036, 0);
        this.playTone(659.25, 0.09, 'square', 0.036, 0.09);
        this.playTone(783.99, 0.1, 'square', 0.038, 0.18);
        this.playTone(1046.5, 0.26, 'triangle', 0.075, 0.28);
        break;

      case 'milestone':
        // 교감 하트 10단위 달성 팡파레!
        this.playTone(523.25, 0.09, 'triangle', 0.07, 0);
        this.playTone(659.25, 0.09, 'triangle', 0.07, 0.08);
        this.playTone(783.99, 0.09, 'triangle', 0.07, 0.16);
        this.playTone(1046.5, 0.12, 'triangle', 0.075, 0.24);
        this.playTone(1318.5, 0.3, 'sine', 0.075, 0.36);
        break;
    }
  }

  /**
   * 미니게임용 맑은 8비트 오르골 단일 음표 재생 (비눗방울 톡톡 / 리듬 태교)
   */
  public playNote(freq: number, duration = 0.24, volume = 0.055): void {
    if (!this.enabled) return;
    this.playTone(freq, duration, 'sine', volume, 0);
    this.playTone(freq * 2, duration * 0.5, 'triangle', volume * 0.28, 0.01);
  }

  /**
   * 선물 개봉 팝업용 8비트 두구두구두구 드럼롤 효과음! (약 1.05초)
   */
  public playDrumroll(): void {
    if (!this.enabled) return;
    const hitTimes = [
      0.0, 0.11, 0.21, 0.3, 0.38, 0.46, 0.53, 0.6, 0.66, 0.72, 0.78, 0.83, 0.88, 0.93,
    ];
    hitTimes.forEach((delay, idx) => {
      const prog = idx / (hitTimes.length - 1);
      const baseFreq = idx % 2 === 0 ? 150 + prog * 95 : 195 + prog * 115;
      const vol = 0.028 + prog * 0.036;
      this.playTone(baseFreq, 0.06, 'triangle', vol, delay, baseFreq * 0.65);
      this.playTone(baseFreq * 2.1, 0.035, 'square', vol * 0.26, delay, baseFreq * 1.3);
    });
  }
}

export const scannerSound = new RetroSoundEngine();
