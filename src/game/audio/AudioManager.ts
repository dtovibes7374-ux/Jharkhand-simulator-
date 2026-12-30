import type { HornType } from '../GameState';

export interface SoundMixerSettings {
  master: number;
  engine: number;
  env: number;
  voice: number;
  music: number;
  muted: boolean;
}

export class AudioManager {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private engineBus: GainNode | null = null;
  private envBus: GainNode | null = null;
  private musicBus: GainNode | null = null;

  private engineOsc: OscillatorNode | null = null;
  private engineSubOsc: OscillatorNode | null = null;
  private engineGain: GainNode | null = null;
  private engineFilter: BiquadFilterNode | null = null;

  private rainGain: GainNode | null = null;
  private ambienceGain: GainNode | null = null;
  private windGain: GainNode | null = null;
  private waterfallGain: GainNode | null = null;
  private waterfallSprayGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private musicTimer = 0;
  private storyMusicEl: HTMLAudioElement | null = null;
  private currentMusicMood: string | null = null;
  private dialogueDuckActive = false;
  private voicesCacheLoaded = false;

  private mixer: SoundMixerSettings = {
    master: 0.8,
    engine: 0.78,
    env: 0.65,
    voice: 0.9,
    music: 0.42,
    muted: false,
  };
  private initialized = false;
  private lastStepTime = 0;
  private lastReverseBeep = 0;
  private lastBirdTime = 0;
  private lastWfBirdTime = 0;
  private lastThunderTime = 0;

  public unlock() {
    if (this.initialized) {
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return;
    }
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.mixer.muted ? 0 : this.mixer.master;
      this.masterGain.connect(this.ctx.destination);

      this.engineBus = this.ctx.createGain();
      this.engineBus.gain.value = this.mixer.engine;
      this.engineBus.connect(this.masterGain);

      this.envBus = this.ctx.createGain();
      this.envBus.gain.value = this.mixer.env;
      this.envBus.connect(this.masterGain);

      this.musicBus = this.ctx.createGain();
      this.musicBus.gain.value = this.mixer.music;
      this.musicBus.connect(this.masterGain);

      // Vehicle engine synth (car / bike / heavy diesel truck)
      this.engineGain = this.ctx.createGain();
      this.engineGain.gain.value = 0;
      this.engineFilter = this.ctx.createBiquadFilter();
      this.engineFilter.type = 'lowpass';
      this.engineFilter.frequency.value = 280;

      this.engineOsc = this.ctx.createOscillator();
      this.engineOsc.type = 'sawtooth';
      this.engineOsc.frequency.value = 55;

      this.engineSubOsc = this.ctx.createOscillator();
      this.engineSubOsc.type = 'triangle';
      this.engineSubOsc.frequency.value = 28;

      this.engineOsc.connect(this.engineFilter);
      this.engineSubOsc.connect(this.engineFilter);
      this.engineFilter.connect(this.engineGain);
      this.engineGain.connect(this.engineBus);
      this.engineOsc.start();
      this.engineSubOsc.start();

      // Shared white noise buffer
      const bufferLen = this.ctx.sampleRate * 2;
      const noiseBuf = this.ctx.createBuffer(1, bufferLen, this.ctx.sampleRate);
      const data = noiseBuf.getChannelData(0);
      for (let i = 0; i < bufferLen; i++) data[i] = Math.random() * 2 - 1;

      // Rain loop
      const rainSrc = this.ctx.createBufferSource();
      rainSrc.buffer = noiseBuf;
      rainSrc.loop = true;
      const rainFilter = this.ctx.createBiquadFilter();
      rainFilter.type = 'bandpass';
      rainFilter.frequency.value = 1400;
      rainFilter.Q.value = 0.6;
      this.rainGain = this.ctx.createGain();
      this.rainGain.gain.value = 0;
      rainSrc.connect(rainFilter);
      rainFilter.connect(this.rainGain);
      this.rainGain.connect(this.envBus);
      rainSrc.start();

      // City/market ambience loop
      const ambSrc = this.ctx.createBufferSource();
      ambSrc.buffer = noiseBuf;
      ambSrc.loop = true;
      const ambFilter = this.ctx.createBiquadFilter();
      ambFilter.type = 'lowpass';
      ambFilter.frequency.value = 340;
      this.ambienceGain = this.ctx.createGain();
      this.ambienceGain.gain.value = 0.04;
      ambSrc.connect(ambFilter);
      ambFilter.connect(this.ambienceGain);
      this.ambienceGain.connect(this.envBus);
      ambSrc.start();

      // Soft wind/river bed
      const windSrc = this.ctx.createBufferSource();
      windSrc.buffer = noiseBuf;
      windSrc.loop = true;
      const windFilter = this.ctx.createBiquadFilter();
      windFilter.type = 'bandpass';
      windFilter.frequency.value = 420;
      windFilter.Q.value = 0.9;
      this.windGain = this.ctx.createGain();
      this.windGain.gain.value = 0.025;
      windSrc.connect(windFilter);
      windFilter.connect(this.windGain);
      this.windGain.connect(this.envBus);
      windSrc.start();

      // Positional waterfall rushing bed (all 7 Jharkhand waterfalls)
      const wfSrc = this.ctx.createBufferSource();
      wfSrc.buffer = noiseBuf;
      wfSrc.loop = true;
      const wfFilter = this.ctx.createBiquadFilter();
      wfFilter.type = 'lowpass';
      wfFilter.frequency.value = 920;
      this.waterfallGain = this.ctx.createGain();
      this.waterfallGain.gain.value = 0;
      wfSrc.connect(wfFilter);
      wfFilter.connect(this.waterfallGain);
      this.waterfallGain.connect(this.envBus);
      wfSrc.start();

      // Sparkling high-frequency mist spray shimmer layered over rumble
      const wfSpraySrc = this.ctx.createBufferSource();
      wfSpraySrc.buffer = noiseBuf;
      wfSpraySrc.loop = true;
      const wfSprayFilter = this.ctx.createBiquadFilter();
      wfSprayFilter.type = 'bandpass';
      wfSprayFilter.frequency.value = 2850;
      wfSprayFilter.Q.value = 0.85;
      this.waterfallSprayGain = this.ctx.createGain();
      this.waterfallSprayGain.gain.value = 0;
      wfSpraySrc.connect(wfSprayFilter);
      wfSprayFilter.connect(this.waterfallSprayGain);
      this.waterfallSprayGain.connect(this.envBus);
      wfSpraySrc.start();

      // Gentle ambient drone pad bus for intro/menu
      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.14;
      this.musicGain.connect(this.musicBus);

      this.initialized = true;
    } catch {
      // Web Audio unavailable
    }
  }

  public setMixer(next: Partial<SoundMixerSettings>) {
    this.mixer = { ...this.mixer, ...next };
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    if (this.masterGain) this.masterGain.gain.setTargetAtTime(this.mixer.muted ? 0 : this.mixer.master, now, 0.04);
    if (this.engineBus) this.engineBus.gain.setTargetAtTime(this.mixer.engine, now, 0.04);
    if (this.envBus) this.envBus.gain.setTargetAtTime(this.mixer.env, now, 0.04);
    if (this.musicBus) this.musicBus.gain.setTargetAtTime(this.mixer.music, now, 0.04);
    this.syncStoryMusicVolume();
    if (this.mixer.muted && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
  }

  private syncStoryMusicVolume() {
    if (!this.storyMusicEl) return;
    if (this.mixer.muted) {
      this.storyMusicEl.volume = 0;
      return;
    }
    const duckFactor = this.dialogueDuckActive ? 0.22 : 0.72;
    this.storyMusicEl.volume = Math.max(0, Math.min(1, this.mixer.master * this.mixer.music * duckFactor));
  }

  public setStoryMusicMood(mood: 'thriller' | 'station' | 'mine' | 'race' | 'forest' | 'finale' | null) {
    if (!mood) {
      if (this.storyMusicEl) {
        try {
          this.storyMusicEl.pause();
        } catch {
          // ignore
        }
      }
      this.currentMusicMood = null;
      return;
    }
    if (this.currentMusicMood === mood && this.storyMusicEl) {
      this.syncStoryMusicVolume();
      if (this.storyMusicEl.paused && !this.mixer.muted) {
        this.storyMusicEl.play().catch(() => {});
      }
      return;
    }
    if (this.storyMusicEl) {
      try {
        this.storyMusicEl.pause();
      } catch {
        // ignore
      }
      this.storyMusicEl = null;
    }
    this.currentMusicMood = mood;
    const el = new Audio(`./audio/story/music/mood_${mood}.mp3`);
    el.loop = true;
    this.storyMusicEl = el;
    this.syncStoryMusicVolume();
    if (!this.mixer.muted) {
      el.play().catch(() => {});
    }
  }

  public pauseStoryAudio() {
    this.storyAudioSeq++;
    try {
      this.activeAudioEl?.pause();
      this.storyMusicEl?.pause();
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
    this.dialogueDuckActive = false;
    this.emitVoiceState(false, 'narrator', 'web_speech_hi');
  }

  public playSceneTransitionSFX(sfx: 'footsteps' | 'door' | 'bazaar' | 'forest' | 'car_arrive') {
    this.unlock();
    if (!this.ctx || !this.envBus || this.mixer.muted) return;
    const now = this.ctx.currentTime;
    if (sfx === 'footsteps') {
      for (let i = 0; i < 4; i++) {
        this.playTone(92 - i * 4, 0.08, 'triangle', 0.09, this.envBus);
      }
    } else if (sfx === 'door') {
      this.playDoor(true);
    } else if (sfx === 'car_arrive') {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(110, now);
      osc.frequency.exponentialRampToValueAtTime(52, now + 0.9);
      const filt = this.ctx.createBiquadFilter();
      filt.type = 'lowpass';
      filt.frequency.value = 260;
      g.gain.setValueAtTime(0.08, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 1.0);
      osc.connect(filt);
      filt.connect(g);
      g.connect(this.envBus);
      osc.start(now);
      osc.stop(now + 1.05);
    } else if (sfx === 'forest') {
      this.playWaterfallBirdChirp(0.95);
    } else if (sfx === 'bazaar') {
      this.playTone(440, 0.14, 'sine', 0.03, this.envBus);
      this.playTone(554, 0.18, 'triangle', 0.025, this.envBus);
    }
  }

  public setVolume(volume: number, muted: boolean) {
    this.setMixer({ master: Math.max(0, Math.min(1, volume)), muted });
  }

  public updateEngine(
    active: boolean,
    speedKmh: number,
    kind: 'car' | 'bike' | 'truck' | 'tractor' | 'auto',
    isReversing = false,
    rpm01?: number,
    throttle = 0,
    nitro = false,
    engineOn = true
  ) {
    if (!this.initialized || !this.ctx || !this.engineGain || !this.engineOsc || !this.engineSubOsc || !this.engineFilter) {
      return;
    }
    const now = this.ctx.currentTime;
    if (!active || !engineOn) {
      this.engineGain.gain.setTargetAtTime(0, now, 0.08);
      if (!active && this.windGain) this.windGain.gain.setTargetAtTime(0.02, now, 0.25);
      return;
    }
    const r = rpm01 !== undefined ? Math.max(0, Math.min(1, rpm01)) : Math.min(1, speedKmh / 110);
    const loadGain = 0.72 + Math.min(0.45, throttle * 0.35 + (nitro ? 0.28 : 0));

    if (kind === 'tractor') {
      // Heavy slow chugging agricultural diesel
      const pitch = 26 + r * 54;
      this.engineOsc.type = 'sawtooth';
      this.engineOsc.frequency.setTargetAtTime(pitch, now, 0.07);
      this.engineSubOsc.frequency.setTargetAtTime(pitch * 0.45, now, 0.07);
      this.engineFilter.frequency.setTargetAtTime(145 + r * 240 + throttle * 90, now, 0.07);
      this.engineGain.gain.setTargetAtTime(0.11 * loadGain, now, 0.06);
    } else if (kind === 'truck') {
      // Heavy diesel rumble
      const pitch = 34 + r * 72;
      this.engineOsc.type = 'sawtooth';
      this.engineOsc.frequency.setTargetAtTime(pitch, now, 0.08);
      this.engineSubOsc.frequency.setTargetAtTime(pitch * 0.48, now, 0.08);
      this.engineFilter.frequency.setTargetAtTime(175 + r * 320 + throttle * 110, now, 0.08);
      this.engineGain.gain.setTargetAtTime(0.105 * loadGain, now, 0.06);
      if (isReversing && now - this.lastReverseBeep > 0.72) {
        this.lastReverseBeep = now;
        this.playTone(980, 0.22, 'square', 0.035, this.engineBus);
      }
    } else if (kind === 'auto') {
      const pitch = 68 + r * 115;
      this.engineOsc.type = 'square';
      this.engineOsc.frequency.setTargetAtTime(pitch, now, 0.06);
      this.engineSubOsc.frequency.setTargetAtTime(pitch * 0.5, now, 0.06);
      this.engineFilter.frequency.setTargetAtTime(290 + r * 420, now, 0.06);
      this.engineGain.gain.setTargetAtTime(0.055 * loadGain, now, 0.06);
    } else if (kind === 'bike') {
      const pitch = 74 + r * 165 + (nitro ? 24 : 0);
      this.engineOsc.type = 'sawtooth';
      this.engineOsc.frequency.setTargetAtTime(pitch, now, 0.045);
      this.engineSubOsc.frequency.setTargetAtTime(pitch * 0.5, now, 0.045);
      this.engineFilter.frequency.setTargetAtTime(380 + r * 780 + throttle * 200, now, 0.05);
      this.engineGain.gain.setTargetAtTime(0.075 * loadGain, now, 0.05);
    } else {
      const pitch = 46 + r * 138 + (nitro ? 18 : 0);
      this.engineOsc.type = 'sawtooth';
      this.engineOsc.frequency.setTargetAtTime(pitch, now, 0.055);
      this.engineSubOsc.frequency.setTargetAtTime(pitch * 0.5, now, 0.055);
      this.engineFilter.frequency.setTargetAtTime(250 + r * 620 + throttle * 160, now, 0.06);
      this.engineGain.gain.setTargetAtTime(0.068 * loadGain, now, 0.055);
    }

    // Speed-reactive wind rush when driving fast
    if (this.windGain) {
      const windLevel = Math.min(0.16, 0.02 + Math.max(0, speedKmh - 28) * 0.0011);
      this.windGain.gain.setTargetAtTime(windLevel, now, 0.14);
    }
  }

  public updateWeather(isRaining: boolean, isPlaying: boolean, nearRiver = false) {
    if (!this.initialized || !this.ctx || !this.rainGain || !this.ambienceGain || !this.windGain) return;
    const now = this.ctx.currentTime;
    this.rainGain.gain.setTargetAtTime(isRaining && isPlaying ? 0.16 : 0, now, 0.25);
    this.ambienceGain.gain.setTargetAtTime(isPlaying ? 0.045 : 0.012, now, 0.25);
    this.windGain.gain.setTargetAtTime(isPlaying ? (nearRiver ? 0.085 : 0.03) : 0.015, now, 0.35);

    if (isPlaying && !isRaining && now - this.lastBirdTime > 5.5 + Math.random() * 5) {
      this.lastBirdTime = now;
      this.playBirdChirp();
    }
    if (isPlaying && isRaining && now - this.lastThunderTime > 12 + Math.random() * 14) {
      this.lastThunderTime = now;
      this.playThunder();
    }
  }

  public updateMenuMusic(active: boolean, dt: number) {
    if (!this.initialized || !this.ctx || !this.musicBus || this.mixer.muted || !active) return;
    this.musicTimer -= dt;
    if (this.musicTimer <= 0) {
      this.musicTimer = 3.2;
      // Soft pentatonic Indian-inspired cinematic chord swell (original procedural tones)
      const notes = [196, 220, 261.63, 293.66, 329.63, 392];
      const f = notes[Math.floor(Math.random() * notes.length)];
      this.playTone(f, 2.8, 'sine', 0.06, this.musicBus);
      this.playTone(f * 1.5, 2.4, 'triangle', 0.025, this.musicBus);
    }
  }

  private playTone(
    freq: number,
    dur: number,
    type: OscillatorType,
    vol: number,
    dest: AudioNode | null
  ) {
    if (!this.ctx || !dest || this.mixer.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(g);
    g.connect(dest);
    osc.start(now);
    osc.stop(now + dur + 0.03);
  }

  private playBirdChirp() {
    if (!this.ctx || !this.envBus || this.mixer.muted) return;
    const now = this.ctx.currentTime;
    for (let i = 0; i < 2; i++) {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      const t = now + i * 0.14;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(2100 + i * 320, t);
      osc.frequency.exponentialRampToValueAtTime(3200 + Math.random() * 400, t + 0.08);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.018, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
      osc.connect(g);
      g.connect(this.envBus);
      osc.start(t);
      osc.stop(t + 0.12);
    }
  }

  private playThunder() {
    if (!this.ctx || !this.envBus || this.mixer.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(52, now);
    osc.frequency.exponentialRampToValueAtTime(28, now + 1.8);
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 120;
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.11, now + 0.12);
    g.gain.exponentialRampToValueAtTime(0.001, now + 2.1);
    osc.connect(filter);
    filter.connect(g);
    g.connect(this.envBus);
    osc.start(now);
    osc.stop(now + 2.2);
  }

  public playEngineStart(isTruck = false) {
    this.unlock();
    if (!this.ctx || !this.engineBus || this.mixer.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(isTruck ? 32 : 55, now);
    osc.frequency.exponentialRampToValueAtTime(isTruck ? 85 : 145, now + 0.25);
    osc.frequency.exponentialRampToValueAtTime(isTruck ? 42 : 68, now + 0.55);
    g.gain.setValueAtTime(0.09, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
    osc.connect(g);
    g.connect(this.engineBus);
    osc.start(now);
    osc.stop(now + 0.62);
  }

  public playGearShift() {
    if (!this.ctx || !this.engineBus || this.mixer.muted) return;
    this.playTone(170, 0.08, 'triangle', 0.045, this.engineBus);
  }

  public playEngineStop() {
    if (!this.ctx || !this.engineBus || this.mixer.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(95, now);
    osc.frequency.exponentialRampToValueAtTime(24, now + 0.36);
    g.gain.setValueAtTime(0.07, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
    osc.connect(g);
    g.connect(this.engineBus);
    osc.start(now);
    osc.stop(now + 0.4);
  }

  public playExhaustPop() {
    if (!this.ctx || !this.engineBus || this.mixer.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.11);
    g.gain.setValueAtTime(0.11, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
    osc.connect(g);
    g.connect(this.engineBus);
    osc.start(now);
    osc.stop(now + 0.14);
  }

  public playWiperSwish() {
    if (!this.ctx || !this.envBus || this.mixer.muted) return;
    this.playTone(620, 0.08, 'sine', 0.015, this.envBus);
  }

  public playAbsPulse() {
    if (!this.ctx || !this.engineBus || this.mixer.muted) return;
    this.playTone(145, 0.055, 'square', 0.032, this.engineBus);
  }

  public playAirBrake() {
    if (!this.ctx || !this.engineBus || this.mixer.muted) return;
    this.playTone(1200, 0.22, 'sawtooth', 0.025, this.engineBus);
  }

  public playDoor(isGate = false) {
    this.unlock();
    if (!this.ctx || !this.masterGain || this.mixer.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(isGate ? 110 : 180, now);
    osc.frequency.exponentialRampToValueAtTime(isGate ? 48 : 72, now + (isGate ? 0.28 : 0.14));
    g.gain.setValueAtTime(0.09, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + (isGate ? 0.3 : 0.16));
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.32);
  }

  public playFootstep(isRunning: boolean) {
    if (!this.initialized || !this.ctx || !this.masterGain || this.mixer.muted) return;
    const now = this.ctx.currentTime;
    const minInterval = isRunning ? 0.26 : 0.42;
    if (now - this.lastStepTime < minInterval) return;
    this.lastStepTime = now;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(isRunning ? 115 : 88, now);
    osc.frequency.exponentialRampToValueAtTime(38, now + 0.07);
    gain.gain.setValueAtTime(isRunning ? 0.08 : 0.045, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.09);
  }

  public playHornByType(hornType: HornType) {
    this.unlock();
    if (!this.ctx || !this.engineBus || this.mixer.muted) return;
    const now = this.ctx.currentTime;

    if (hornType === 'musical') {
      // Decorative Indian highway musical horn melody
      const melody = [523.25, 659.25, 783.99, 659.25, 1046.5];
      melody.forEach((f, idx) => {
        const osc = this.ctx!.createOscillator();
        const g = this.ctx!.createGain();
        const t = now + idx * 0.13;
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(f, t);
        const filter = this.ctx!.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = f * 1.4;
        g.gain.setValueAtTime(0.075, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
        osc.connect(filter);
        filter.connect(g);
        g.connect(this.engineBus!);
        osc.start(t);
        osc.stop(t + 0.18);
      });
      return;
    }

    const specs: Record<Exclude<HornType, 'musical'>, { freqs: number[]; dur: number; vol: number }> = {
      standard: { freqs: [370, 466], dur: 0.34, vol: 0.07 },
      dualtone: { freqs: [415, 523], dur: 0.42, vol: 0.085 },
      suv_deep: { freqs: [240, 305], dur: 0.46, vol: 0.09 },
      vintage: { freqs: [310, 412], dur: 0.28, vol: 0.08 },
      truck_air: { freqs: [185, 232, 310], dur: 0.65, vol: 0.11 },
    };
    const cfg = specs[hornType];
    cfg.freqs.forEach((f) => {
      const osc = this.ctx!.createOscillator();
      const g = this.ctx!.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f, now);
      const filter = this.ctx!.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = f * 1.5;
      g.gain.setValueAtTime(cfg.vol, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + cfg.dur);
      osc.connect(filter);
      filter.connect(g);
      g.connect(this.engineBus!);
      osc.start(now);
      osc.stop(now + cfg.dur + 0.02);
    });
  }

  public playHorn(isBike = false) {
    this.playHornByType(isBike ? 'standard' : 'dualtone');
  }

  public playClick() {
    this.unlock();
    if (!this.ctx || !this.masterGain || this.mixer.muted) return;
    this.playTone(640, 0.06, 'sine', 0.06, this.masterGain);
  }

  public playChime(type: 'talk' | 'cash' | 'mission' | 'levelup') {
    this.unlock();
    if (!this.ctx || !this.masterGain || this.mixer.muted) return;
    const now = this.ctx.currentTime;
    const notes =
      type === 'levelup'
        ? [523.25, 659.25, 783.99, 1046.5, 1318.5]
        : type === 'mission'
          ? [523.25, 659.25, 783.99, 1046.5]
          : type === 'cash'
            ? [659.25, 987.77]
            : [440, 554.37];
    notes.forEach((freq, idx) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      osc.type = 'sine';
      const t = now + idx * 0.09;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.08, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(t);
      osc.stop(t + 0.3);
    });
  }

  public updateWaterfallAudio(volume0to1: number) {
    if (!this.initialized || !this.ctx || !this.waterfallGain) return;
    const clamped = Math.max(0, Math.min(1, volume0to1));
    const now = this.ctx.currentTime;
    this.waterfallGain.gain.setTargetAtTime(clamped * 0.24, now, 0.2);
    if (this.waterfallSprayGain) {
      this.waterfallSprayGain.gain.setTargetAtTime(Math.pow(clamped, 1.35) * 0.085, now, 0.18);
    }
  }

  public updateNatureBirdsong(proximity0to1: number, dayFactor: number, isRaining: boolean) {
    if (!this.initialized || !this.ctx || !this.envBus || this.mixer.muted) return;
    if (proximity0to1 < 0.15 || dayFactor < 0.28 || isRaining) return;
    const now = this.ctx.currentTime;
    if (now - this.lastWfBirdTime > 3.5 + Math.random() * 3.5) {
      this.lastWfBirdTime = now;
      this.playWaterfallBirdChirp(proximity0to1);
    }
  }

  private playWaterfallBirdChirp(proximity: number) {
    if (!this.ctx || !this.envBus || this.mixer.muted) return;
    const now = this.ctx.currentTime;
    const vol = Math.min(0.026, 0.011 + proximity * 0.015);
    const baseFreq = 2250 + Math.random() * 650;
    const notes = Math.random() > 0.45 ? 3 : 2;
    for (let i = 0; i < notes; i++) {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      const t = now + i * (0.11 + Math.random() * 0.04);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq + i * 210, t);
      osc.frequency.exponentialRampToValueAtTime(baseFreq + 720 + Math.random() * 480, t + 0.075);
      g.gain.setValueAtTime(0.0008, t);
      g.gain.linearRampToValueAtTime(vol, t + 0.018);
      g.gain.exponentialRampToValueAtTime(0.0008, t + 0.095);
      osc.connect(g);
      g.connect(this.envBus);
      osc.start(t);
      osc.stop(t + 0.11);
    }
  }

  private lastScreechTime = 0;

  /**
   * Procedural stereo-panned spatial tire screech (for handbrake drifts / sharp turns)
   * and stadium crowd roar bursts when racing near Ranchi Speedway.
   */
  public updateSpatialDriftAndStadium(skidIntensity: number, stadiumProximity: number, pan01: number) {
    if (!this.initialized || !this.ctx || !this.envBus || this.mixer.muted) return;
    const now = this.ctx.currentTime;
    if (skidIntensity > 0.25 && now - this.lastScreechTime > 0.09) {
      this.lastScreechTime = now;
      const osc = this.ctx.createOscillator();
      const filt = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(1020 + Math.random() * 240, now);
      filt.type = 'bandpass';
      filt.frequency.value = 1450;
      filt.Q.value = 4.2;
      gain.gain.setValueAtTime(Math.min(0.06, skidIntensity * 0.045), now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
      osc.connect(filt);
      filt.connect(gain);
      if (typeof this.ctx.createStereoPanner === 'function') {
        const panner = this.ctx.createStereoPanner();
        panner.pan.value = Math.max(-1, Math.min(1, pan01));
        gain.connect(panner);
        panner.connect(this.envBus);
      } else {
        gain.connect(this.envBus);
      }
      osc.start(now);
      osc.stop(now + 0.12);
    }
    if (stadiumProximity > 0.2 && this.ambienceGain) {
      this.ambienceGain.gain.setTargetAtTime(0.04 + stadiumProximity * 0.07, now, 0.25);
    }
  }

  public playShutter() {
    this.unlock();
    if (!this.ctx || !this.masterGain || this.mixer.muted) return;
    this.playTone(1900, 0.045, 'square', 0.055, this.masterGain);
    window.setTimeout(() => {
      this.playTone(1150, 0.06, 'triangle', 0.065, this.masterGain);
    }, 55);
  }

  public playBagRustle() {
    this.unlock();
    if (!this.ctx || !this.masterGain || this.mixer.muted) return;
    this.playTone(620, 0.09, 'sawtooth', 0.02, this.masterGain);
    window.setTimeout(() => this.playTone(880, 0.07, 'triangle', 0.02, this.masterGain), 85);
  }

  public playTaxiPing() {
    this.unlock();
    if (!this.ctx || !this.masterGain || this.mixer.muted) return;
    this.playTone(880, 0.12, 'sine', 0.08, this.masterGain);
    window.setTimeout(() => this.playTone(1318.5, 0.18, 'sine', 0.085, this.masterGain), 130);
  }

  public playTempleBell() {
    this.unlock();
    if (!this.ctx || !this.masterGain || this.mixer.muted) return;
    const now = this.ctx.currentTime;
    [520, 1044, 1568].forEach((f, i) => {
      const osc = this.ctx!.createOscillator();
      const g = this.ctx!.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now);
      g.gain.setValueAtTime(0.08 / (i + 1), now);
      g.gain.exponentialRampToValueAtTime(0.0008, now + 2.2 - i * 0.4);
      osc.connect(g);
      g.connect(this.masterGain!);
      osc.start(now);
      osc.stop(now + 2.3);
    });
  }

  public playTrainHorn() {
    this.unlock();
    if (!this.ctx || !this.masterGain || this.mixer.muted) return;
    const now = this.ctx.currentTime;
    [164.8, 207.7].forEach((f) => {
      const osc = this.ctx!.createOscillator();
      const filt = this.ctx!.createBiquadFilter();
      const g = this.ctx!.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f, now);
      filt.type = 'lowpass';
      filt.frequency.value = 640;
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.095, now + 0.14);
      g.gain.setValueAtTime(0.09, now + 0.95);
      g.gain.exponentialRampToValueAtTime(0.001, now + 1.55);
      osc.connect(filt);
      filt.connect(g);
      g.connect(this.masterGain!);
      osc.start(now);
      osc.stop(now + 1.6);
    });
  }

  public playRailwayPAChime() {
    this.unlock();
    if (!this.ctx || !this.masterGain || this.mixer.muted) return;
    const now = this.ctx.currentTime;
    [523.25, 659.25, 783.99, 659.25].forEach((f, idx) => {
      const osc = this.ctx!.createOscillator();
      const g = this.ctx!.createGain();
      osc.type = 'triangle';
      const t = now + idx * 0.18;
      osc.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.075, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.36);
      osc.connect(g);
      g.connect(this.masterGain!);
      osc.start(t);
      osc.stop(t + 0.38);
    });
  }

  public playRadioSquelch() {
    this.unlock();
    if (!this.ctx || !this.masterGain || this.mixer.muted) return;
    this.playTone(1720, 0.05, 'square', 0.04, this.masterGain);
    window.setTimeout(() => this.playTone(2150, 0.035, 'sawtooth', 0.03, this.masterGain), 52);
  }

  public playDramaticBassHit() {
    this.unlock();
    if (!this.ctx || !this.masterGain || this.mixer.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(98, now);
    osc.frequency.exponentialRampToValueAtTime(34, now + 0.85);
    g.gain.setValueAtTime(0.18, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 1.05);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 1.1);
  }

  private activeAudioEl: HTMLAudioElement | null = null;
  private storyAudioManifest: Set<string> | null = null;
  private storyAudioManifestPromise: Promise<Set<string>> | null = null;
  private storyAudioSeq = 0;
  private voiceStateTimer: ReturnType<typeof setTimeout> | null = null;
  private voiceStateListener: ((state: { active: boolean; role: string; provider: string }) => void) | null = null;

  public setVoiceStateListener(
    listener: ((state: { active: boolean; role: string; provider: string }) => void) | null
  ) {
    this.voiceStateListener = listener;
  }

  private emitVoiceState(active: boolean, role: string, provider: string) {
    if (this.voiceStateTimer !== null) {
      globalThis.clearTimeout(this.voiceStateTimer);
      this.voiceStateTimer = null;
    }
    this.dialogueDuckActive = active;
    this.syncStoryMusicVolume();
    this.voiceStateListener?.({ active, role, provider });
  }

  private pickVoiceForRole(role: string): SpeechSynthesisVoice | null {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
    const voices = window.speechSynthesis.getVoices();
    if (!voices.length) return null;
    if (!this.voicesCacheLoaded) {
      this.voicesCacheLoaded = true;
      window.speechSynthesis.onvoiceschanged = () => {
        // Triggers fresh list on next line
      };
    }
    const wantsFemale = role === 'meera' || role === 'female_npc' || role === 'announcer';
    const hiVoices = voices.filter((v) => v.lang.toLowerCase().includes('hi'));
    const pool = hiVoices.length ? hiVoices : voices.filter((v) => v.lang.toLowerCase().includes('en-in'));
    const source = pool.length ? pool : voices;
    if (wantsFemale) {
      const f = source.find((v) => /female|kalpana|swara|lekha|heera|google.*हिन्दी|neerja|priya/i.test(v.name));
      if (f) return f;
    } else {
      const m = source.find((v) => /male|madhur|ravi|prabhat|hemant|amit|arjun/i.test(v.name));
      if (m) return m;
    }
    return hiVoices[0] || pool[0] || null;
  }

  public getVoiceProviderInfo(): VoiceProviderInfo {
    const hasSpeech = typeof window !== 'undefined' && 'speechSynthesis' in window;
    const hiVoiceAvailable =
      hasSpeech &&
      window.speechSynthesis.getVoices().some((v) => v.lang.toLowerCase().includes('hi'));
    return {
      active: hasSpeech ? 'web_speech_hi' : 'none',
      externalConfigured: false,
      hiVoiceAvailable,
      label: hasSpeech
        ? hiVoiceAvailable
          ? 'Hindi Web Speech (hi-IN) · External ElevenLabs/Cloud TTS not configured'
          : 'Web Speech Fallback (no hi-IN voice installed on device) · External TTS not configured'
        : 'Speech synthesis unavailable on this browser · Subtitles active',
    };
  }

  private loadStoryAudioManifest(): Promise<Set<string>> {
    if (this.storyAudioManifest) {
      return Promise.resolve(this.storyAudioManifest);
    }
    if (!this.storyAudioManifestPromise) {
      this.storyAudioManifestPromise = fetch('./audio/story/manifest.json')
        .then((res) => (res.ok ? res.json() : { files: [] }))
        .then((data: { files?: unknown }) => {
          const list = Array.isArray(data?.files)
            ? data.files.filter((f): f is string => typeof f === 'string')
            : [];
          this.storyAudioManifest = new Set(list);
          return this.storyAudioManifest;
        })
        .catch(() => {
          this.storyAudioManifest = new Set();
          return this.storyAudioManifest;
        });
    }
    return this.storyAudioManifestPromise;
  }

  public speakCharacterDialogue(role: VoiceCharacterRole, text: string, assetKey?: string) {
    const profile = VOICE_PROFILES[role] || VOICE_PROFILES.narrator;
    this.speakStoryLine(text, profile.pitch, profile.rate, assetKey, role);
  }

  public speakStoryLine(
    text: string,
    pitch = 0.95,
    rate = 0.95,
    assetKey?: string,
    role: string = 'narrator'
  ) {
    if (this.mixer.muted || this.mixer.voice <= 0.02) return;
    const seq = ++this.storyAudioSeq;
    try {
      if (this.activeAudioEl) {
        this.activeAudioEl.pause();
        this.activeAudioEl = null;
      }
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    } catch {
      // ignore
    }

    const fallbackSpeak = () => {
      if (seq !== this.storyAudioSeq) return;
      if (!('speechSynthesis' in window)) {
        // Brief subtitle cadence even when speech synthesis is unsupported
        this.emitVoiceState(true, role, 'subtitles_only');
        this.voiceStateTimer = globalThis.setTimeout(() => {
          if (seq === this.storyAudioSeq) this.emitVoiceState(false, role, 'subtitles_only');
        }, Math.min(4200, Math.max(1200, text.length * 60)));
        return;
      }
      try {
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = 'hi-IN';
        utter.rate = rate;
        utter.pitch = pitch;
        // Clear, loud dialogue projection while still respecting Voice & Master sliders
        utter.volume = Math.min(1, Math.max(0.2, this.mixer.voice * 1.15 * Math.max(0.7, this.mixer.master)));
        const chosenVoice = this.pickVoiceForRole(role);
        if (chosenVoice) utter.voice = chosenVoice;
        const done = () => {
          if (seq === this.storyAudioSeq) this.emitVoiceState(false, role, 'web_speech_hi');
        };
        utter.onstart = () => {
          if (seq === this.storyAudioSeq) this.emitVoiceState(true, role, 'web_speech_hi');
        };
        utter.onend = done;
        utter.onerror = done;
        this.emitVoiceState(true, role, 'web_speech_hi');
        this.voiceStateTimer = globalThis.setTimeout(done, Math.min(9000, Math.max(2000, text.length * 95)));
        window.speechSynthesis.speak(utter);
      } catch {
        this.emitVoiceState(false, role, 'web_speech_hi');
      }
    };

    if (!assetKey) {
      fallbackSpeak();
      return;
    }

    // Check optional voice asset manifest once so missing MP3s never emit 404 console errors
    void this.loadStoryAudioManifest().then((files) => {
      if (seq !== this.storyAudioSeq) return;
      if (files.has(assetKey)) {
        const el = new Audio(`./audio/story/${assetKey}`);
        el.volume = Math.min(1, this.mixer.master * this.mixer.voice);
        el.onplay = () => {
          if (seq === this.storyAudioSeq) this.emitVoiceState(true, role, 'recorded_mp3');
        };
        el.onended = () => {
          if (seq === this.storyAudioSeq) this.emitVoiceState(false, role, 'recorded_mp3');
        };
        el.onerror = fallbackSpeak;
        el.play().catch(fallbackSpeak);
        this.activeAudioEl = el;
      } else {
        fallbackSpeak();
      }
    });
  }

  public stopStoryAudio() {
    this.storyAudioSeq++;
    try {
      if (this.activeAudioEl) {
        this.activeAudioEl.pause();
        this.activeAudioEl = null;
      }
      if (this.storyMusicEl) {
        this.storyMusicEl.pause();
        this.storyMusicEl = null;
      }
      this.currentMusicMood = null;
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
    this.emitVoiceState(false, 'narrator', 'web_speech_hi');
  }

  public speakHindi(text: string, role: VoiceCharacterRole = 'male_npc') {
    this.speakCharacterDialogue(role, text);
  }

  public dispose() {
    this.stopStoryAudio();
    try {
      this.engineOsc?.stop();
      this.engineSubOsc?.stop();
      this.ctx?.close();
    } catch {
      // ignore
    }
    this.ctx = null;
    this.initialized = false;
  }
}

export type VoiceCharacterRole =
  | 'hero'
  | 'male_npc'
  | 'female_npc'
  | 'shopkeeper'
  | 'police'
  | 'narrator'
  | 'villager'
  | 'announcer';

export interface VoiceProviderInfo {
  active: 'web_speech_hi' | 'recorded_mp3' | 'none';
  externalConfigured: boolean;
  hiVoiceAvailable: boolean;
  label: string;
}

export const VOICE_PROFILES: Record<
  VoiceCharacterRole,
  { label: string; hindiLabel: string; pitch: number; rate: number; sampleHindi: string }
> = {
  hero: {
    label: 'Hero',
    hindiLabel: 'नायक (आरव)',
    pitch: 0.94,
    rate: 0.96,
    sampleHindi: 'मेदिनीनगर की हर सड़क अपनी कहानी कहती है, चलो निकलते हैं।',
  },
  male_npc: {
    label: 'Male Citizen',
    hindiLabel: 'नागरिक',
    pitch: 1.02,
    rate: 0.98,
    sampleHindi: 'नमस्ते भाई! पलामू का मौसम आज बड़ा सुहाना है।',
  },
  female_npc: {
    label: 'Female NPC',
    hindiLabel: 'महिला पात्र',
    pitch: 1.24,
    rate: 0.95,
    sampleHindi: 'स्वागत है! शान्ति निकेतन सोसायटी का पार्क उधर दाईं तरफ है।',
  },
  shopkeeper: {
    label: 'Shopkeeper',
    hindiLabel: 'दुकानदार',
    pitch: 0.88,
    rate: 1.0,
    sampleHindi: 'आइए सावी स्टोर में आपका स्वागत है, बताइए क्या सेवा करें?',
  },
  police: {
    label: 'Police Officer',
    hindiLabel: 'पुलिस अधिकारी',
    pitch: 0.82,
    rate: 0.92,
    sampleHindi: 'सावधान रहें, सीट बेल्ट लगाइए और सड़क नियमों का पालन कीजिए।',
  },
  narrator: {
    label: 'Story Narrator',
    hindiLabel: 'कथावाचक',
    pitch: 0.78,
    rate: 0.88,
    sampleHindi: 'झारखंड की मिट्टी, जंगल और कोयले की नगरी में आपका स्वागत है।',
  },
  villager: {
    label: 'Villager',
    hindiLabel: 'ग्रामीण',
    pitch: 0.97,
    rate: 0.9,
    sampleHindi: 'बेतला और नेतरहाट की वादियाँ सुबह की धुंध में चमकती हैं।',
  },
  announcer: {
    label: 'Station PA',
    hindiLabel: 'रेलवे उद्घोषक',
    pitch: 1.18,
    rate: 0.88,
    sampleHindi: 'यात्रीगण कृपया ध्यान दें, डाल्टनगंज लोकल प्लेटफॉर्म एक पर आ रही है।',
  },
};

