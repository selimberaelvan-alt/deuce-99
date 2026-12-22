// CourtSZN — Synthesized Retro Web Audio SFX Engine
(function (global) {
  'use strict';

  const CourtSZN = (global.CourtSZN = global.CourtSZN || {});

  class RetroAudio {
    constructor() {
      this.ctx = null;
      this.muted = false;
      this.volume = 0.45;
    }

    init() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    }

    toggleMute() {
      this.muted = !this.muted;
      return this.muted;
    }

    _tone(freq, endFreq, duration, type = 'square', gainVal = 0.25, delay = 0) {
      if (this.muted) return;
      this.init();
      if (!this.ctx) return;

      const now = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq !== null && endFreq !== freq) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
      }
      gain.gain.setValueAtTime(gainVal * this.volume, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.01);
    }

    _noise(duration, filterFreq = 1200, gainVal = 0.2, delay = 0) {
      if (this.muted) return;
      this.init();
      if (!this.ctx) return;

      const now = this.ctx.currentTime + delay;
      const bufferSize = Math.max(1, Math.floor(this.ctx.sampleRate * duration));
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(filterFreq, now);
      filter.Q.setValueAtTime(1.2, now);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(gainVal * this.volume, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      noise.start(now);
      noise.stop(now + duration + 0.01);
    }

    playHit(quality = 'good', isServe = false) {
      if (quality === 'perfect') {
        // Punchy thwack + sweet green-release chime
        this._noise(0.06, isServe ? 900 : 1300, 0.45);
        this._tone(isServe ? 220 : 280, 95, 0.09, 'triangle', 0.45);
        this._tone(660, 990, 0.12, 'square', 0.22, 0.02);
        this._tone(990, 1320, 0.14, 'triangle', 0.22, 0.06);
      } else if (quality === 'good') {
        this._noise(0.05, 1100, 0.32);
        this._tone(isServe ? 190 : 240, 110, 0.08, 'triangle', 0.35);
      } else {
        // Early/Late dull frame hit
        this._noise(0.04, 650, 0.25);
        this._tone(140, 75, 0.07, 'sawtooth', 0.22);
      }
    }

    playBounce(surface = 'hard') {
      const freq = surface === 'clay' ? 130 : surface === 'grass' ? 165 : surface === 'street' ? 210 : 180;
      this._tone(freq, freq * 0.55, 0.055, 'sine', 0.26);
      this._noise(0.03, freq * 4, 0.1);
    }

    playNet() {
      this._noise(0.09, 500, 0.35);
      this._tone(110, 55, 0.11, 'sawtooth', 0.25);
    }

    playFault() {
      this._tone(240, 160, 0.16, 'sawtooth', 0.28);
      this._tone(170, 120, 0.22, 'sawtooth', 0.25, 0.14);
    }

    playPointWin() {
      this._tone(523, 523, 0.08, 'square', 0.2, 0);
      this._tone(659, 659, 0.08, 'square', 0.2, 0.08);
      this._tone(784, 784, 0.16, 'square', 0.24, 0.16);
      // Crowd burst
      this._noise(0.32, 1600, 0.16, 0.05);
    }

    playPointLose() {
      this._tone(330, 294, 0.1, 'triangle', 0.22, 0);
      this._tone(262, 210, 0.18, 'triangle', 0.22, 0.1);
    }

    playGameWin() {
      const notes = [523, 659, 784, 1046];
      notes.forEach((n, idx) => {
        this._tone(n, n, 0.11, 'square', 0.22, idx * 0.075);
      });
      this._noise(0.45, 1900, 0.2, 0.1);
    }

    playMatchWin() {
      const notes = [523, 659, 784, 659, 784, 1046];
      const times = [0, 0.09, 0.18, 0.28, 0.36, 0.46];
      notes.forEach((n, i) => {
        this._tone(n, n, i === notes.length - 1 ? 0.32 : 0.09, 'square', 0.24, times[i]);
      });
      this._noise(0.7, 2100, 0.22, 0.15);
    }

    playUpgrade() {
      this._tone(440, 554, 0.07, 'square', 0.2, 0);
      this._tone(554, 659, 0.07, 'square', 0.2, 0.06);
      this._tone(880, 1174, 0.16, 'square', 0.24, 0.12);
    }

    playClick() {
      this._tone(620, 480, 0.035, 'square', 0.14);
    }

    playTargetHit() {
      this._tone(740, 1110, 0.1, 'square', 0.25);
      this._tone(1110, 1480, 0.14, 'triangle', 0.22, 0.06);
    }
  }

  CourtSZN.audio = new RetroAudio();
})(window);
