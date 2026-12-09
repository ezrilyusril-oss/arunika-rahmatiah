// Synthesized cheerful Web Audio SFX & optional ambient music (no external files needed)

class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted: boolean = false;
  private bgmInterval: number | null = null;
  private calmInterval: number | null = null;
  private bgmPlaying: boolean = false;

  private ensureContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setMuted(mute: boolean) {
    this.muted = mute;
    if (mute) {
      this.stopCalmMusic();
      this.stopBgm();
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume: number = 0.08,
    delay: number = 0
  ) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playPop() {
    this.playTone(520, 0.09, 'triangle', 0.09);
    this.playTone(680, 0.08, 'sine', 0.06, 0.04);
  }

  public playCoin() {
    this.playTone(880, 0.1, 'sine', 0.08);
    this.playTone(1174.66, 0.18, 'triangle', 0.09, 0.07);
  }

  public playSwipe() {
    this.playTone(420, 0.08, 'sine', 0.07);
    this.playTone(580, 0.09, 'triangle', 0.06, 0.03);
  }

  public playTapZap() {
    this.playTone(640, 0.07, 'square', 0.045);
    this.playTone(320, 0.07, 'triangle', 0.05, 0.03);
  }

  public playAlert() {
    this.playTone(300, 0.12, 'sawtooth', 0.04);
    this.playTone(250, 0.16, 'triangle', 0.05, 0.09);
  }

  public playStep() {
    this.playTone(330, 0.05, 'triangle', 0.05);
  }

  public playFanfare() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.22, 'triangle', 0.085, idx * 0.09);
    });
  }

  public startBgm() {
    if (this.muted || this.bgmPlaying || typeof window === 'undefined') return;
    this.bgmPlaying = true;
    const melody = [523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880, 783.99];
    let step = 0;
    this.bgmInterval = window.setInterval(() => {
      if (this.muted || !this.bgmPlaying) return;
      const freq = melody[step % melody.length];
      this.playTone(freq, 0.28, 'sine', 0.028);
      step += 1;
    }, 480);
  }

  public stopBgm() {
    this.bgmPlaying = false;
    if (this.bgmInterval !== null) {
      clearInterval(this.bgmInterval);
      this.bgmInterval = null;
    }
  }

  public isBgmPlaying(): boolean {
    return this.bgmPlaying;
  }

  public startCalmMusic() {
    if (this.muted || typeof window === 'undefined') return;
    this.stopCalmMusic();
    const chords = [
      [261.63, 329.63, 392.0],
      [293.66, 349.23, 440.0],
      [246.94, 329.63, 392.0],
      [220.0, 261.63, 329.63],
    ];
    let idx = 0;
    const playChord = () => {
      if (this.muted) return;
      chords[idx % chords.length].forEach((f, i) => {
        this.playTone(f, 2.6, 'sine', 0.024, i * 0.08);
      });
      idx += 1;
    };
    playChord();
    this.calmInterval = window.setInterval(playChord, 2800);
  }

  public stopCalmMusic() {
    if (this.calmInterval !== null) {
      clearInterval(this.calmInterval);
      this.calmInterval = null;
    }
  }
}

export const soundEngine = new SoundEngine();
