/**
 * Language Detective: Global Mystery
 * Main game configuration and boot
 */

const GAME_WIDTH = 800;
const GAME_HEIGHT = 600;
const TILE_SIZE = 32;

const config = {
    type: Phaser.AUTO,
    width: GAME_WIDTH,
    height: GAME_HEIGHT,
    parent: 'game-container',
    pixelArt: true,
    roundPixels: true,
    physics: {
        default: 'arcade',
        arcade: {
            gravity: { y: 0 },
            debug: false
        }
    },
    scene: [
        BootScene,
        IntroScene,
        MapScene,
        CityScene,
        DialogScene,
        NotebookScene,
        AccusationScene,
        ResultScene
    ],
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH
    }
};

// Global game state — shared across all scenes
window.GameState = {
    // Player
    playerName: '',
    studentId: null,
    classId: null,

    // Current case
    currentCase: null,       // Generated case object
    caseNumber: 1,
    difficulty: 'tutorial',

    // Progress
    score: 0,
    level: 1,
    currentCityIndex: 0,     // Index in the case's city chain
    currentCity: null,        // Current city key
    visitedCities: [],
    cluesFound: [],           // { type: 'appearance'|'destination', text, category, city }
    appearanceClues: {},      // { hair: 'red curly', clothing: 'blue coat', ... }
    destinationClues: [],     // ['heading east', 'mentioned trains']

    // Timer
    timeRemaining: 600,       // seconds
    timerActive: false,

    // Speech / CEFR
    speechAttempts: [],       // { phrase, accuracy, language, usedPractice, timestamp }
    cefrData: {},

    // Settings (from teacher)
    settings: {
        targetLanguages: ['fr-FR'],
        accuracyThreshold: 60,
        allowPracticeMode: true,
        phraseComplexity: 'sentences',
        timerMultiplier: 1.0
    },

    // Reset for new case
    reset() {
        this.currentCase = null;
        this.currentCityIndex = 0;
        this.currentCity = null;
        this.visitedCities = [];
        this.cluesFound = [];
        this.appearanceClues = {};
        this.destinationClues = [];
        this.timerActive = false;
        this.speechAttempts = [];
    }
};

// Boot the game
const game = new Phaser.Game(config);
