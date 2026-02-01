/**
 * CEFR Tracker System
 * Tracks language proficiency based on speech accuracy, complexity,
 * practice mode usage, and response patterns.
 *
 * CEFR Levels: Pre-A1, A1, A2, B1, B2
 */

class CEFRTracker {
    constructor() {
        // Per-language tracking
        this.languages = {};  // { 'fr-FR': { attempts: [], level: 'Pre-A1', score: 0 } }
    }

    /**
     * Initialize tracking for a language
     */
    initLanguage(langCode) {
        if (!this.languages[langCode]) {
            this.languages[langCode] = {
                attempts: [],
                level: 'Pre-A1',
                score: 0,
                totalAttempts: 0,
                totalAccuracy: 0,
                practiceUsed: 0,
                phrasesAttempted: { word: 0, phrase: 0, sentence: 0 },
                phrasesSucceeded: { word: 0, phrase: 0, sentence: 0 }
            };
        }
    }

    /**
     * Record a speech attempt
     * @param {string} langCode - Language code
     * @param {object} attempt - { accuracy, complexity, usedPractice, phrase, timestamp }
     */
    recordAttempt(langCode, attempt) {
        this.initLanguage(langCode);
        const lang = this.languages[langCode];

        lang.attempts.push(attempt);
        lang.totalAttempts++;
        lang.totalAccuracy += attempt.accuracy;
        if (attempt.usedPractice) lang.practiceUsed++;

        const complexity = attempt.complexity || 'word';
        lang.phrasesAttempted[complexity] = (lang.phrasesAttempted[complexity] || 0) + 1;

        if (attempt.accuracy >= (attempt.threshold || 60)) {
            lang.phrasesSucceeded[complexity] = (lang.phrasesSucceeded[complexity] || 0) + 1;
        }

        // Recalculate CEFR level
        this._calculateLevel(langCode);
    }

    /**
     * Calculate CEFR level for a language
     *
     * Weights:
     * - Speech accuracy (40%)
     * - Phrase complexity successfully spoken (30%)
     * - Practice mode reliance — less = higher (15%)
     * - Consistency/volume (15%)
     */
    _calculateLevel(langCode) {
        const lang = this.languages[langCode];
        if (lang.totalAttempts === 0) {
            lang.level = 'Pre-A1';
            lang.score = 0;
            return;
        }

        // 1. Average accuracy (0-100) → normalized to 0-1
        const avgAccuracy = lang.totalAccuracy / lang.totalAttempts;
        const accuracyScore = avgAccuracy / 100;

        // 2. Complexity score (what level of phrases they succeed at)
        let complexityScore = 0;
        const totalSucceeded = lang.phrasesSucceeded.word +
            lang.phrasesSucceeded.phrase + lang.phrasesSucceeded.sentence;

        if (totalSucceeded > 0) {
            const wordWeight = lang.phrasesSucceeded.word * 0.3;
            const phraseWeight = lang.phrasesSucceeded.phrase * 0.6;
            const sentenceWeight = lang.phrasesSucceeded.sentence * 1.0;
            complexityScore = Math.min(1,
                (wordWeight + phraseWeight + sentenceWeight) / (totalSucceeded * 1.0)
            );
        }

        // 3. Independence score (less practice mode = higher)
        const practiceRatio = lang.practiceUsed / lang.totalAttempts;
        const independenceScore = 1 - practiceRatio;

        // 4. Volume/consistency score (more attempts = more confident assessment)
        const volumeScore = Math.min(1, lang.totalAttempts / 20);

        // Weighted total
        const totalScore =
            accuracyScore * 0.40 +
            complexityScore * 0.30 +
            independenceScore * 0.15 +
            volumeScore * 0.15;

        lang.score = Math.round(totalScore * 100) / 100;

        // Map to CEFR level
        if (totalScore >= 0.80) lang.level = 'B2';
        else if (totalScore >= 0.65) lang.level = 'B1';
        else if (totalScore >= 0.50) lang.level = 'A2';
        else if (totalScore >= 0.30) lang.level = 'A1';
        else lang.level = 'Pre-A1';
    }

    /**
     * Get current CEFR level for a language
     */
    getLevel(langCode) {
        this.initLanguage(langCode);
        return this.languages[langCode].level;
    }

    /**
     * Get detailed stats for a language (for teacher dashboard)
     */
    getStats(langCode) {
        this.initLanguage(langCode);
        const lang = this.languages[langCode];

        return {
            level: lang.level,
            score: lang.score,
            totalAttempts: lang.totalAttempts,
            averageAccuracy: lang.totalAttempts > 0
                ? Math.round(lang.totalAccuracy / lang.totalAttempts)
                : 0,
            practiceUsageRate: lang.totalAttempts > 0
                ? Math.round((lang.practiceUsed / lang.totalAttempts) * 100)
                : 0,
            complexityBreakdown: {
                words: {
                    attempted: lang.phrasesAttempted.word,
                    succeeded: lang.phrasesSucceeded.word
                },
                phrases: {
                    attempted: lang.phrasesAttempted.phrase,
                    succeeded: lang.phrasesSucceeded.phrase
                },
                sentences: {
                    attempted: lang.phrasesAttempted.sentence,
                    succeeded: lang.phrasesSucceeded.sentence
                }
            },
            recentAttempts: lang.attempts.slice(-10)
        };
    }

    /**
     * Get all language stats (for teacher dashboard)
     */
    getAllStats() {
        const stats = {};
        for (const langCode of Object.keys(this.languages)) {
            stats[langCode] = this.getStats(langCode);
        }
        return stats;
    }

    /**
     * Detect areas of concern
     * Returns an array of concern objects
     */
    detectConcerns(langCode) {
        const lang = this.languages[langCode];
        if (!lang || lang.totalAttempts < 5) return [];

        const concerns = [];
        const recent = lang.attempts.slice(-5);
        const recentAvg = recent.reduce((sum, a) => sum + a.accuracy, 0) / recent.length;
        const overallAvg = lang.totalAccuracy / lang.totalAttempts;

        // Accuracy dropping
        if (recentAvg < overallAvg - 10) {
            concerns.push({
                type: 'accuracy_drop',
                detail: `Recent accuracy (${Math.round(recentAvg)}%) is below average (${Math.round(overallAvg)}%)`
            });
        }

        // Over-reliance on practice mode
        const recentPractice = recent.filter(a => a.usedPractice).length;
        if (recentPractice >= 4) {
            concerns.push({
                type: 'practice_reliance',
                detail: 'Student is using practice mode for most attempts'
            });
        }

        // Stuck at word level
        if (lang.totalAttempts > 10 && lang.phrasesAttempted.phrase === 0 && lang.phrasesAttempted.sentence === 0) {
            concerns.push({
                type: 'no_progression',
                detail: 'Student has only attempted single words after many tries'
            });
        }

        // Low accuracy overall
        if (lang.totalAttempts > 5 && overallAvg < 40) {
            concerns.push({
                type: 'low_accuracy',
                detail: `Overall accuracy is very low (${Math.round(overallAvg)}%)`
            });
        }

        return concerns;
    }

    /**
     * Export data for saving to Firestore
     */
    toData() {
        const data = {};
        for (const [langCode, lang] of Object.entries(this.languages)) {
            data[langCode] = {
                level: lang.level,
                score: lang.score,
                totalAttempts: lang.totalAttempts,
                averageAccuracy: lang.totalAttempts > 0
                    ? Math.round(lang.totalAccuracy / lang.totalAttempts)
                    : 0,
                practiceUsageRate: lang.totalAttempts > 0
                    ? Math.round((lang.practiceUsed / lang.totalAttempts) * 100)
                    : 0
            };
        }
        return data;
    }

    /**
     * Reset all tracking
     */
    reset() {
        this.languages = {};
    }
}

// Global instance
window.cefrTracker = new CEFRTracker();
