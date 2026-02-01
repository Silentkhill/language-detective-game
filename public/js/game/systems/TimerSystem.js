/**
 * Timer System
 * Manages the countdown timer with urgency states and visual feedback.
 */

class TimerSystem {
    constructor() {
        this.totalTime = 600;    // seconds
        this.remaining = 600;
        this.isRunning = false;
        this.intervalId = null;
        this.onTick = null;
        this.onExpired = null;
        this.urgencyState = 'calm';  // calm, alert, warning, danger
    }

    /**
     * Start the timer
     * @param {number} totalSeconds - Total time in seconds
     */
    start(totalSeconds) {
        this.totalTime = totalSeconds;
        this.remaining = totalSeconds;
        this.isRunning = true;
        this.urgencyState = 'calm';
        this._updateUI();

        this.intervalId = setInterval(() => {
            if (!this.isRunning) return;

            this.remaining--;
            this._updateUrgency();
            this._updateUI();

            if (this.onTick) this.onTick(this.remaining);

            if (this.remaining <= 0) {
                this.stop();
                if (this.onExpired) this.onExpired();
            }
        }, 1000);
    }

    /**
     * Pause the timer (e.g., during practice mode)
     */
    pause() {
        this.isRunning = false;
    }

    /**
     * Resume the timer
     */
    resume() {
        this.isRunning = true;
    }

    /**
     * Stop the timer completely
     */
    stop() {
        this.isRunning = false;
        if (this.intervalId) {
            clearInterval(this.intervalId);
            this.intervalId = null;
        }
    }

    /**
     * Add bonus time (reward for good language performance)
     * @param {number} seconds - Seconds to add
     */
    addTime(seconds) {
        this.remaining = Math.min(this.remaining + seconds, this.totalTime);
        this._updateUrgency();
        this._updateUI();
    }

    /**
     * Get formatted time string (MM:SS)
     */
    getFormatted() {
        const mins = Math.floor(Math.max(0, this.remaining) / 60);
        const secs = Math.max(0, this.remaining) % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    }

    /**
     * Get remaining time as a fraction (0-1)
     */
    getFraction() {
        return Math.max(0, this.remaining / this.totalTime);
    }

    /**
     * Update urgency state based on remaining time
     */
    _updateUrgency() {
        const fraction = this.getFraction();
        let newState = 'calm';

        if (fraction <= 0.25) newState = 'danger';
        else if (fraction <= 0.50) newState = 'warning';
        else if (fraction <= 0.75) newState = 'alert';

        if (newState !== this.urgencyState) {
            this.urgencyState = newState;
        }
    }

    /**
     * Update the HTML timer UI
     */
    _updateUI() {
        const fill = document.getElementById('timer-fill');
        const text = document.getElementById('timer-text');

        if (fill) {
            fill.style.width = `${this.getFraction() * 100}%`;
            fill.className = '';
            if (this.urgencyState === 'warning') fill.classList.add('warning');
            if (this.urgencyState === 'danger') fill.classList.add('danger');
        }

        if (text) {
            text.textContent = this.getFormatted();
        }
    }

    /**
     * Reset the timer
     */
    reset() {
        this.stop();
        this.remaining = 0;
        this.urgencyState = 'calm';
        this._updateUI();
    }
}

// Global instance
window.timerSystem = new TimerSystem();
