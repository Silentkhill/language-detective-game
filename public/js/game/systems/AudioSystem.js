/**
 * Audio System
 * Generates all sound effects programmatically using Web Audio API.
 * No external audio files needed.
 */

class AudioSystem {
    constructor() {
        this.ctx = null;
        this.masterGain = null;
        this.volume = 0.5;
        this.muted = false;
        this._initialized = false;
    }

    /**
     * Lazy-init AudioContext on first user interaction (browser policy)
     */
    _ensureContext() {
        if (this._initialized) return true;
        try {
            this.ctx = new (window.AudioContext || window.webkitAudioContext)();
            this.masterGain = this.ctx.createGain();
            this.masterGain.gain.value = this.volume;
            this.masterGain.connect(this.ctx.destination);
            this._initialized = true;
            return true;
        } catch (e) {
            console.warn('Web Audio API not supported');
            return false;
        }
    }

    _resumeIfSuspended() {
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }

    setVolume(v) {
        this.volume = Math.max(0, Math.min(1, v));
        if (this.masterGain) {
            this.masterGain.gain.value = this.muted ? 0 : this.volume;
        }
    }

    toggleMute() {
        this.muted = !this.muted;
        if (this.masterGain) {
            this.masterGain.gain.value = this.muted ? 0 : this.volume;
        }
        return this.muted;
    }

    // ===== Oscillator Helpers =====

    _playTone(freq, duration, type, startTime, gainVal) {
        if (!this._ensureContext()) return;
        this._resumeIfSuspended();
        const t = startTime || this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = type || 'sine';
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(gainVal || 0.3, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(t);
        osc.stop(t + duration);
    }

    _playNoise(duration, startTime, gainVal) {
        if (!this._ensureContext()) return;
        this._resumeIfSuspended();
        const t = startTime || this.ctx.currentTime;
        const bufferSize = this.ctx.sampleRate * duration;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1;
        }
        const source = this.ctx.createBufferSource();
        source.buffer = buffer;
        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(gainVal || 0.1, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
        source.connect(gain);
        gain.connect(this.masterGain);
        source.start(t);
    }

    // ===== Sound Effects =====

    playClick() {
        if (!this._ensureContext()) return;
        const t = this.ctx.currentTime;
        this._playTone(800, 0.08, 'square', t, 0.15);
    }

    playSuccess() {
        if (!this._ensureContext()) return;
        const t = this.ctx.currentTime;
        this._playTone(523, 0.15, 'sine', t, 0.25);
        this._playTone(659, 0.15, 'sine', t + 0.12, 0.25);
        this._playTone(784, 0.25, 'sine', t + 0.24, 0.3);
    }

    playFail() {
        if (!this._ensureContext()) return;
        const t = this.ctx.currentTime;
        this._playTone(330, 0.2, 'sawtooth', t, 0.2);
        this._playTone(260, 0.3, 'sawtooth', t + 0.2, 0.2);
    }

    playClueFound() {
        if (!this._ensureContext()) return;
        const t = this.ctx.currentTime;
        this._playTone(880, 0.1, 'sine', t, 0.15);
        this._playTone(1100, 0.1, 'sine', t + 0.08, 0.15);
        this._playTone(1320, 0.1, 'sine', t + 0.16, 0.15);
        this._playTone(1760, 0.2, 'sine', t + 0.24, 0.2);
    }

    playTimerWarning() {
        if (!this._ensureContext()) return;
        const t = this.ctx.currentTime;
        this._playTone(600, 0.08, 'square', t, 0.1);
    }

    playTimerDanger() {
        if (!this._ensureContext()) return;
        const t = this.ctx.currentTime;
        this._playTone(800, 0.06, 'square', t, 0.15);
        this._playTone(800, 0.06, 'square', t + 0.12, 0.15);
    }

    playTravel() {
        if (!this._ensureContext()) return;
        const t = this.ctx.currentTime;
        this._playNoise(0.5, t, 0.08);
        this._playTone(300, 0.5, 'sine', t, 0.1);
        this._playTone(500, 0.3, 'sine', t + 0.2, 0.1);
    }

    playDialogOpen() {
        if (!this._ensureContext()) return;
        const t = this.ctx.currentTime;
        this._playTone(500, 0.06, 'sine', t, 0.2);
        this._playTone(700, 0.08, 'sine', t + 0.04, 0.2);
    }

    playDialogAdvance() {
        if (!this._ensureContext()) return;
        this._playTone(600, 0.04, 'sine', undefined, 0.1);
    }

    playCaseWin() {
        if (!this._ensureContext()) return;
        const t = this.ctx.currentTime;
        // Victory fanfare — C E G C(high)
        this._playTone(523, 0.2, 'sine', t, 0.25);
        this._playTone(659, 0.2, 'sine', t + 0.2, 0.25);
        this._playTone(784, 0.2, 'sine', t + 0.4, 0.25);
        this._playTone(1047, 0.5, 'sine', t + 0.6, 0.3);
        // Shimmer
        this._playTone(1568, 0.15, 'sine', t + 0.8, 0.1);
        this._playTone(2093, 0.15, 'sine', t + 0.9, 0.08);
    }

    playCaseLose() {
        if (!this._ensureContext()) return;
        const t = this.ctx.currentTime;
        // Sad descending — G E C low
        this._playTone(392, 0.3, 'sine', t, 0.2);
        this._playTone(330, 0.3, 'sine', t + 0.3, 0.2);
        this._playTone(262, 0.5, 'sawtooth', t + 0.6, 0.15);
    }

    playAccuse() {
        if (!this._ensureContext()) return;
        const t = this.ctx.currentTime;
        // Dramatic sting
        this._playTone(220, 0.15, 'sawtooth', t, 0.25);
        this._playTone(220, 0.15, 'sawtooth', t + 0.15, 0.25);
        this._playTone(330, 0.4, 'sawtooth', t + 0.35, 0.3);
    }

    playNotebookOpen() {
        if (!this._ensureContext()) return;
        const t = this.ctx.currentTime;
        this._playNoise(0.06, t, 0.08);
        this._playTone(400, 0.05, 'sine', t + 0.02, 0.1);
    }

    playBonusTime() {
        if (!this._ensureContext()) return;
        const t = this.ctx.currentTime;
        this._playTone(880, 0.1, 'sine', t, 0.2);
        this._playTone(1100, 0.15, 'sine', t + 0.1, 0.2);
    }
}

window.audioSystem = new AudioSystem();
