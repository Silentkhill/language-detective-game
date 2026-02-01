/**
 * Score System
 * Manages points, level progression, and score display.
 */

class ScoreSystem {
    constructor() {
        this.score = 0;
        this.level = 1;
        this.history = [];  // Track score events for analytics
    }

    /**
     * Award points for an action
     * @param {string} reason - Description of why points were awarded
     * @param {number} points - Number of points
     */
    award(reason, points) {
        this.score += points;
        this.history.push({
            reason,
            points,
            total: this.score,
            timestamp: Date.now()
        });
        this._updateUI();
        this._checkLevelUp();
        return this.score;
    }

    /**
     * Deduct points (e.g., wrong accusation)
     */
    deduct(reason, points) {
        this.score = Math.max(0, this.score - points);
        this.history.push({
            reason,
            points: -points,
            total: this.score,
            timestamp: Date.now()
        });
        this._updateUI();
    }

    // Point values for different actions
    static POINTS = {
        CORRECT_CITY: 20,
        LANGUAGE_CHALLENGE_PASS: 15,
        CLUE_FOUND: 10,
        PRACTICE_THEN_PASS: 5,
        CORRECT_ACCUSATION: 50,
        TIME_BONUS_PER_MINUTE: 10,
        WRONG_ACCUSATION: 20  // deducted
    };

    /**
     * Calculate time bonus based on remaining seconds
     */
    calculateTimeBonus(remainingSeconds) {
        const minutes = Math.floor(remainingSeconds / 60);
        return minutes * ScoreSystem.POINTS.TIME_BONUS_PER_MINUTE;
    }

    /**
     * Check if player leveled up
     */
    _checkLevelUp() {
        const newLevel = Math.floor(this.score / 100) + 1;
        if (newLevel > this.level) {
            this.level = newLevel;
            // Could trigger a level-up animation or notification
        }
    }

    /**
     * Update the HTML score display
     */
    _updateUI() {
        const scoreValue = document.getElementById('score-value');
        if (scoreValue) {
            scoreValue.textContent = this.score;
        }
    }

    /**
     * Get score data for saving to Firestore
     */
    toData() {
        return {
            score: this.score,
            level: this.level,
            history: this.history
        };
    }

    /**
     * Reset for a new case
     */
    reset() {
        this.score = 0;
        this.level = 1;
        this.history = [];
        this._updateUI();
    }
}

// Global instance
window.scoreSystem = new ScoreSystem();
