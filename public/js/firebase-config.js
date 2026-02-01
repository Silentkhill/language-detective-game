/**
 * Firebase Configuration
 *
 * SETUP INSTRUCTIONS:
 * 1. Go to https://console.firebase.google.com/
 * 2. Create a new project (or use an existing one)
 * 3. Enable Authentication (Email/Password provider)
 * 4. Enable Cloud Firestore
 * 5. Replace the firebaseConfig below with your project's config
 * 6. Deploy Firestore security rules from firestore.rules
 *
 * For now, the game runs in LOCAL MODE without Firebase.
 * All data is stored in memory and lost on refresh.
 */

const FIREBASE_ENABLED = false;

const firebaseConfig = {
    // Replace with your Firebase project config
    apiKey: "",
    authDomain: "",
    projectId: "",
    storageBucket: "",
    messagingSenderId: "",
    appId: ""
};

/**
 * Firebase wrapper — provides a consistent API whether Firebase
 * is enabled or not. In local mode, uses in-memory storage.
 */
const FirebaseService = {
    _localStore: {
        users: {},
        classes: {},
        students: {},
        caseHistory: []
    },

    /**
     * Initialize Firebase (or local mode)
     */
    async init() {
        if (FIREBASE_ENABLED && firebaseConfig.apiKey) {
            try {
                firebase.initializeApp(firebaseConfig);
                this.db = firebase.firestore();
                this.auth = firebase.auth();
                console.log('Firebase initialized');
                return true;
            } catch (e) {
                console.warn('Firebase init failed, running in local mode:', e);
            }
        }
        console.log('Running in LOCAL MODE — data will not persist');
        return false;
    },

    /**
     * Sign in (Firebase or local)
     */
    async signIn(email, password) {
        if (FIREBASE_ENABLED && this.auth) {
            return this.auth.signInWithEmailAndPassword(email, password);
        }
        // Local mode — auto sign in
        return { user: { uid: 'local-student', email: email || 'student@local' } };
    },

    /**
     * Save case result
     */
    async saveCaseResult(studentId, caseData) {
        const record = {
            studentId,
            caseNumber: caseData.caseNumber,
            difficulty: caseData.difficulty,
            result: GameState.accusationResult?.correct ? 'win' : 'lose',
            score: scoreSystem.score,
            timeRemaining: timerSystem.remaining,
            citiesVisited: GameState.visitedCities,
            speechAttempts: GameState.speechAttempts,
            cefrData: cefrTracker.toData(),
            timestamp: Date.now()
        };

        if (FIREBASE_ENABLED && this.db) {
            return this.db.collection('caseHistory').add(record);
        }

        this._localStore.caseHistory.push(record);
        return record;
    },

    /**
     * Save student progress
     */
    async saveStudentProgress(studentId, data) {
        if (FIREBASE_ENABLED && this.db) {
            return this.db.collection('students').doc(studentId).set(data, { merge: true });
        }
        this._localStore.students[studentId] = {
            ...this._localStore.students[studentId],
            ...data
        };
    },

    /**
     * Get class settings
     */
    async getClassSettings(classId) {
        if (FIREBASE_ENABLED && this.db) {
            const doc = await this.db.collection('classes').doc(classId).get();
            return doc.exists ? doc.data() : null;
        }
        // Default settings for local mode
        return {
            targetLanguages: ['fr-FR'],
            settings: {
                accuracyThreshold: 60,
                allowPracticeMode: true,
                phraseComplexity: 'sentences',
                timerMultiplier: 1.0
            }
        };
    }
};

// Initialize on load
FirebaseService.init();
