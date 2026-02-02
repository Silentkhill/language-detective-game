/**
 * Progress Manager
 * Saves and loads student progress to Firebase or localStorage.
 * Handles session recovery if browser closes mid-case.
 */

class ProgressManager {
    constructor() {
        this.storageKey = 'langDetective_progress';
        this.sessionKey = 'langDetective_session';
    }

    /**
     * Save full student progress
     */
    async saveProgress() {
        const data = {
            studentId: GameState.studentId || 'local',
            playerName: GameState.playerName || 'Detective',
            classId: GameState.classId || 'local',
            caseNumber: GameState.caseNumber,
            totalScore: scoreSystem.score,
            level: scoreSystem.level,
            cefrData: cefrTracker.toData(),
            casesCompleted: this._getCasesCompleted(),
            lastActive: Date.now()
        };

        // Save to Firebase if available
        if (FIREBASE_ENABLED && typeof FirebaseService !== 'undefined') {
            try {
                await FirebaseService.saveStudentProgress(data.studentId, data);
            } catch (e) {
                console.warn('Firebase save failed, using localStorage:', e);
            }
        }

        // Always save to localStorage as backup
        try {
            localStorage.setItem(this.storageKey, JSON.stringify(data));
        } catch (e) {
            console.warn('localStorage save failed:', e);
        }

        return data;
    }

    /**
     * Load student progress
     */
    async loadProgress(studentId) {
        // Try Firebase first
        if (FIREBASE_ENABLED && typeof FirebaseService !== 'undefined') {
            try {
                const doc = await FirebaseService._localStore?.students?.[studentId];
                if (doc) return doc;
            } catch (e) {
                console.warn('Firebase load failed:', e);
            }
        }

        // Fall back to localStorage
        try {
            const saved = localStorage.getItem(this.storageKey);
            if (saved) {
                const data = JSON.parse(saved);
                if (!studentId || data.studentId === studentId) {
                    return data;
                }
            }
        } catch (e) {
            console.warn('localStorage load failed:', e);
        }

        return null;
    }

    /**
     * Apply loaded progress to game state
     */
    applyProgress(data) {
        if (!data) return false;

        GameState.playerName = data.playerName || 'Detective';
        GameState.caseNumber = data.caseNumber || 1;
        scoreSystem.score = data.totalScore || 0;
        scoreSystem.level = data.level || 1;
        scoreSystem._updateUI();

        // Restore CEFR data
        if (data.cefrData) {
            for (const [langCode, langData] of Object.entries(data.cefrData)) {
                cefrTracker.initLanguage(langCode);
                const lang = cefrTracker.languages[langCode];
                lang.level = langData.level || 'Pre-A1';
                lang.score = langData.score || 0;
                lang.totalAttempts = langData.totalAttempts || 0;
                lang.totalAccuracy = (langData.averageAccuracy || 0) * (langData.totalAttempts || 0);
            }
        }

        return true;
    }

    /**
     * Save active session (mid-case recovery)
     */
    saveSession() {
        if (!GameState.currentCase) return;

        const session = {
            caseData: {
                caseNumber: GameState.currentCase.caseNumber,
                difficulty: GameState.currentCase.difficulty,
                criminalAlias: GameState.currentCase.criminal.alias
            },
            currentCityIndex: GameState.currentCityIndex,
            currentCity: GameState.currentCity,
            isCorrectCity: GameState.isCorrectCity,
            visitedCities: GameState.visitedCities,
            cluesFound: clueManager.getAllClues(),
            appearanceClues: clueManager.appearanceClues,
            destinationClues: GameState.destinationClues,
            score: scoreSystem.score,
            timeRemaining: timerSystem.remaining,
            speechAttempts: GameState.speechAttempts,
            savedAt: Date.now()
        };

        try {
            sessionStorage.setItem(this.sessionKey, JSON.stringify(session));
        } catch (e) {
            console.warn('Session save failed:', e);
        }
    }

    /**
     * Check for active session to recover
     */
    hasActiveSession() {
        try {
            const saved = sessionStorage.getItem(this.sessionKey);
            if (!saved) return false;
            const session = JSON.parse(saved);
            // Only recover if less than 30 minutes old
            return (Date.now() - session.savedAt) < 30 * 60 * 1000;
        } catch (e) {
            return false;
        }
    }

    /**
     * Load active session
     */
    loadSession() {
        try {
            const saved = sessionStorage.getItem(this.sessionKey);
            return saved ? JSON.parse(saved) : null;
        } catch (e) {
            return null;
        }
    }

    /**
     * Clear active session (case completed)
     */
    clearSession() {
        try {
            sessionStorage.removeItem(this.sessionKey);
        } catch (e) {
            // ignore
        }
    }

    /**
     * Save case result to history
     */
    async saveCaseResult() {
        const result = {
            studentId: GameState.studentId || 'local',
            caseNumber: GameState.currentCase?.caseNumber || GameState.caseNumber,
            difficulty: GameState.currentCase?.difficulty || 'tutorial',
            result: GameState.accusationResult?.correct ? 'win' : 'lose',
            score: scoreSystem.score,
            timeRemaining: timerSystem.remaining,
            citiesVisited: GameState.visitedCities.map(city => ({
                city,
                correct: GameState.currentCase?.cityChain?.includes(city) || false
            })),
            speechAttempts: GameState.speechAttempts,
            cefrData: cefrTracker.toData(),
            timestamp: Date.now()
        };

        // Save to Firebase
        if (FIREBASE_ENABLED && typeof FirebaseService !== 'undefined') {
            try {
                await FirebaseService.saveCaseResult(result.studentId, result);
            } catch (e) {
                console.warn('Firebase case save failed:', e);
            }
        }

        // Save to localStorage history
        try {
            const historyKey = 'langDetective_history';
            const existing = JSON.parse(localStorage.getItem(historyKey) || '[]');
            existing.push(result);
            // Keep last 50 cases
            if (existing.length > 50) existing.splice(0, existing.length - 50);
            localStorage.setItem(historyKey, JSON.stringify(existing));
        } catch (e) {
            console.warn('History save failed:', e);
        }

        // Clear active session
        this.clearSession();

        // Update overall progress
        await this.saveProgress();

        return result;
    }

    /**
     * Get number of completed cases from localStorage
     */
    _getCasesCompleted() {
        try {
            const history = JSON.parse(localStorage.getItem('langDetective_history') || '[]');
            return history.length;
        } catch (e) {
            return 0;
        }
    }

    /**
     * Get case history for display
     */
    getCaseHistory() {
        try {
            return JSON.parse(localStorage.getItem('langDetective_history') || '[]');
        } catch (e) {
            return [];
        }
    }

    /**
     * Reset all progress (careful!)
     */
    resetAll() {
        try {
            localStorage.removeItem(this.storageKey);
            localStorage.removeItem('langDetective_history');
            sessionStorage.removeItem(this.sessionKey);
        } catch (e) {
            // ignore
        }
    }
}

window.progressManager = new ProgressManager();
