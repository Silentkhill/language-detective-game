/**
 * Speech Recognition System
 * Abstraction layer over Web Speech API with upgrade path to cloud providers.
 * Handles multilingual speech recognition and accuracy scoring.
 */

class SpeechSystem {
    constructor() {
        this.recognition = null;
        this.isListening = false;
        this.isSupported = false;
        this.currentLanguage = 'en-US';
        this.onResult = null;
        this.onError = null;
        this.onStart = null;
        this.onEnd = null;

        this._init();
    }

    _init() {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRecognition) {
            console.warn('Speech Recognition not supported in this browser.');
            this.isSupported = false;
            return;
        }

        this.isSupported = true;
        this.recognition = new SpeechRecognition();
        this.recognition.continuous = false;
        this.recognition.interimResults = true;
        this.recognition.maxAlternatives = 3;

        this.recognition.onresult = (event) => this._handleResult(event);
        this.recognition.onerror = (event) => this._handleError(event);
        this.recognition.onstart = () => {
            this.isListening = true;
            if (this.onStart) this.onStart();
        };
        this.recognition.onend = () => {
            this.isListening = false;
            if (this.onEnd) this.onEnd();
        };
    }

    /**
     * Set the recognition language
     * @param {string} langCode - BCP-47 language code (e.g., 'fr-FR', 'ja-JP')
     */
    setLanguage(langCode) {
        this.currentLanguage = langCode;
        if (this.recognition) {
            this.recognition.lang = langCode;
        }
    }

    /**
     * Start listening for speech
     */
    start() {
        if (!this.isSupported || this.isListening) return;
        try {
            this.recognition.lang = this.currentLanguage;
            this.recognition.start();
        } catch (e) {
            console.error('Speech recognition start failed:', e);
        }
    }

    /**
     * Stop listening
     */
    stop() {
        if (!this.isSupported || !this.isListening) return;
        try {
            this.recognition.stop();
        } catch (e) {
            // ignore
        }
    }

    /**
     * Handle speech recognition results
     */
    _handleResult(event) {
        let transcript = '';
        let isFinal = false;

        for (let i = event.resultIndex; i < event.results.length; i++) {
            transcript += event.results[i][0].transcript;
            if (event.results[i].isFinal) {
                isFinal = true;
            }
        }

        if (this.onResult) {
            this.onResult({
                transcript: transcript.trim(),
                isFinal,
                confidence: event.results[event.resultIndex]?.[0]?.confidence || 0
            });
        }
    }

    /**
     * Handle errors
     */
    _handleError(event) {
        console.warn('Speech recognition error:', event.error);
        if (this.onError) {
            this.onError(event.error);
        }
    }

    /**
     * Calculate accuracy of spoken text against expected phrase.
     * Uses a normalized Levenshtein-like comparison.
     * @param {string} spoken - What the player said
     * @param {string} expected - The target phrase
     * @returns {number} Accuracy from 0-100
     */
    static calculateAccuracy(spoken, expected) {
        if (!spoken || !expected) return 0;

        const normalize = (str) => str.toLowerCase()
            .replace(/[^\w\s]/g, '')
            .replace(/\s+/g, ' ')
            .trim();

        const spokenNorm = normalize(spoken);
        const expectedNorm = normalize(expected);

        if (spokenNorm === expectedNorm) return 100;
        if (spokenNorm.length === 0) return 0;

        // Word-level comparison
        const spokenWords = spokenNorm.split(' ');
        const expectedWords = expectedNorm.split(' ');

        let matchedWords = 0;
        const usedIndices = new Set();

        for (const sw of spokenWords) {
            let bestMatch = -1;
            let bestScore = 0;

            for (let i = 0; i < expectedWords.length; i++) {
                if (usedIndices.has(i)) continue;
                const score = SpeechSystem._wordSimilarity(sw, expectedWords[i]);
                if (score > bestScore) {
                    bestScore = score;
                    bestMatch = i;
                }
            }

            if (bestMatch >= 0 && bestScore > 0.6) {
                matchedWords += bestScore;
                usedIndices.add(bestMatch);
            }
        }

        // Score based on how many expected words were matched
        const accuracy = (matchedWords / expectedWords.length) * 100;
        return Math.min(100, Math.round(accuracy));
    }

    /**
     * Simple word similarity using character overlap
     */
    static _wordSimilarity(a, b) {
        if (a === b) return 1;
        if (a.length === 0 || b.length === 0) return 0;

        const maxLen = Math.max(a.length, b.length);
        const distance = SpeechSystem._levenshtein(a, b);
        return Math.max(0, 1 - distance / maxLen);
    }

    /**
     * Levenshtein distance between two strings
     */
    static _levenshtein(a, b) {
        const matrix = [];
        for (let i = 0; i <= b.length; i++) matrix[i] = [i];
        for (let j = 0; j <= a.length; j++) matrix[0][j] = j;

        for (let i = 1; i <= b.length; i++) {
            for (let j = 1; j <= a.length; j++) {
                if (b[i - 1] === a[j - 1]) {
                    matrix[i][j] = matrix[i - 1][j - 1];
                } else {
                    matrix[i][j] = Math.min(
                        matrix[i - 1][j - 1] + 1,
                        matrix[i][j - 1] + 1,
                        matrix[i - 1][j] + 1
                    );
                }
            }
        }
        return matrix[b.length][a.length];
    }
}

// Global instance
window.speechSystem = new SpeechSystem();
