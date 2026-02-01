/**
 * City Scene
 * The main exploration scene where the player walks around with WASD,
 * encounters NPCs, and triggers dialog/language challenges.
 */

class CityScene extends Phaser.Scene {
    constructor() {
        super({ key: 'CityScene' });
    }

    create() {
        const cityKey = GameState.currentCity;
        const cityData = CITIES[cityKey];
        if (!cityData) {
            this.scene.start('MapScene');
            return;
        }

        const isCorrect = GameState.isCorrectCity;

        // Camera and world setup
        this.cameras.main.setBackgroundColor('#1a1a2e');

        const mapWidth = 800;
        const mapHeight = 600;

        // ===== Generate City Map =====
        this._generateCityMap(cityData, mapWidth, mapHeight);

        // ===== City Name Banner =====
        this.add.text(400, 20, `${cityData.name}, ${cityData.country}`, {
            fontSize: '16px',
            fontFamily: 'Courier New',
            color: '#f4a261',
            stroke: '#000000',
            strokeThickness: 4,
            letterSpacing: 2
        }).setOrigin(0.5).setDepth(20).setScrollFactor(0);

        this.add.text(400, 40, `Language: ${cityData.language}`, {
            fontSize: '10px',
            fontFamily: 'Courier New',
            color: '#e9c46a',
            stroke: '#000000',
            strokeThickness: 3
        }).setOrigin(0.5).setDepth(20).setScrollFactor(0);

        // ===== Player =====
        this.player = new Player(this, mapWidth / 2, mapHeight - 80);

        // ===== NPCs =====
        this.npcs = [];
        for (const npcData of cityData.npcs) {
            const npc = new NPC(this, npcData);
            this.npcs.push(npc);
        }

        // ===== Player interaction callback =====
        this.player.onInteract = () => this._handleInteraction();
        this.player.onNotebook = () => this._toggleNotebook();

        // ===== Back to Map button =====
        const backBtn = this.add.text(70, 570, '[ ← Back to Map ]', {
            fontSize: '11px',
            fontFamily: 'Courier New',
            color: '#8a8a9a',
            backgroundColor: 'rgba(26, 26, 46, 0.8)',
            padding: { x: 8, y: 4 }
        }).setOrigin(0.5).setDepth(20).setScrollFactor(0).setInteractive({ useHandCursor: true });

        backBtn.on('pointerover', () => backBtn.setColor('#f4a261'));
        backBtn.on('pointerout', () => backBtn.setColor('#8a8a9a'));
        backBtn.on('pointerdown', () => {
            this._cleanup();
            this.scene.start('MapScene');
        });

        // ===== Controls hint =====
        this.add.text(400, 580, 'WASD: Move  |  E: Talk  |  N: Notebook', {
            fontSize: '9px',
            fontFamily: 'Courier New',
            color: '#555566',
            stroke: '#000000',
            strokeThickness: 2
        }).setOrigin(0.5).setDepth(20).setScrollFactor(0);

        // Track dialog state
        this.isInDialog = false;
        this.currentNPC = null;

        // Fade in
        this.cameras.main.fadeIn(400);
    }

    update() {
        if (this.isInDialog) return;
        if (this.player) {
            this.player.update();

            // Check NPC proximity
            for (const npc of this.npcs) {
                npc.checkProximity(this.player.sprite);
            }
        }
    }

    /**
     * Handle E key press — interact with nearby NPC
     */
    _handleInteraction() {
        if (this.isInDialog) return;

        // Find the closest NPC that's in range
        const nearbyNPC = this.npcs.find(npc => npc.isNearPlayer);
        if (!nearbyNPC) return;

        this.isInDialog = true;
        this.currentNPC = nearbyNPC;
        this.player.freeze();

        const isCorrect = GameState.isCorrectCity;
        const dialog = nearbyNPC.getDialog(isCorrect);

        // Start dialog sequence
        this._startDialog(nearbyNPC, dialog, isCorrect);
    }

    /**
     * Start NPC dialog sequence
     */
    _startDialog(npc, dialog, isCorrectCity) {
        const dialogBox = document.getElementById('dialog-box');
        const dialogName = document.getElementById('dialog-name');
        const dialogText = document.getElementById('dialog-text');

        dialogBox.classList.remove('hidden');
        dialogName.textContent = `${npc.name} — ${npc.role}`;

        // Dialog sequence
        const sequence = [dialog.greeting];

        if (isCorrectCity && dialog.hasInfo) {
            sequence.push(dialog.mainText);
            // Clues will be given after language challenge
        } else {
            sequence.push(dialog.mainText);
        }

        let step = 0;
        dialogText.textContent = sequence[step];

        const advanceDialog = () => {
            step++;
            if (step < sequence.length) {
                dialogText.textContent = sequence[step];
            } else {
                // Dialog text complete
                dialogBox.classList.add('hidden');

                if (isCorrectCity && dialog.hasInfo && !npc.hasBeenTalkedTo) {
                    // Launch language challenge before giving clue
                    this._startLanguageChallenge(npc, dialog);
                } else {
                    // No clue to give — end dialog
                    npc.markTalkedTo();
                    this._endDialog();
                }
            }
        };

        // Advance on click, ENTER, or SPACE
        this._dialogAdvance = advanceDialog;
        this.input.keyboard.once('keydown-ENTER', advanceDialog);
        this.input.keyboard.once('keydown-SPACE', advanceDialog);
        dialogBox.addEventListener('click', advanceDialog, { once: true });
    }

    /**
     * Start language challenge (the Language Gate)
     */
    _startLanguageChallenge(npc, dialog) {
        const cityData = CITIES[GameState.currentCity];
        const langCode = cityData.speechCode;
        const difficulty = GameState.currentCase.difficulty;
        const complexity = getComplexityForDifficulty(difficulty);
        const phrase = getRandomPhrase(langCode, complexity);

        if (!phrase) {
            // Fallback — skip challenge, give clue directly
            this._giveClues(npc, dialog);
            return;
        }

        const threshold = getAccuracyThreshold(
            difficulty,
            GameState.settings.accuracyThreshold
        );

        // Show speech modal
        const modal = document.getElementById('speech-modal');
        const foreignEl = document.getElementById('speech-prompt-foreign');
        const englishEl = document.getElementById('speech-prompt-english');
        const phoneticEl = document.getElementById('speech-phonetic');
        const accuracyText = document.getElementById('speech-accuracy-text');
        const accuracyFill = document.getElementById('speech-accuracy-fill');
        const npcNameEl = document.getElementById('speech-npc-name');
        const feedbackEl = document.getElementById('speech-feedback');
        const speakBtn = document.getElementById('speech-speak-btn');
        const practiceBtn = document.getElementById('speech-practice-btn');

        modal.classList.remove('hidden');
        npcNameEl.textContent = `${npc.name} wants you to say:`;
        foreignEl.textContent = phrase.foreign;
        englishEl.textContent = `(${phrase.english})`;
        phoneticEl.textContent = `Pronunciation: ${phrase.phonetic}`;
        accuracyText.textContent = `Accuracy needed: ${threshold}%`;
        accuracyFill.style.width = '0%';
        feedbackEl.textContent = '';
        feedbackEl.className = '';

        let usedPractice = false;

        // Practice button
        practiceBtn.onclick = () => {
            if (!GameState.settings.allowPracticeMode) {
                feedbackEl.textContent = 'Practice mode is disabled for this class.';
                return;
            }
            usedPractice = true;
            timerSystem.pause();
            feedbackEl.textContent = `Listen and repeat: "${phrase.foreign}" (${phrase.phonetic})`;
            feedbackEl.className = '';

            // Simulate practice — in a full version, could use TTS
            setTimeout(() => {
                feedbackEl.textContent = 'Now try saying it! Press the mic button when ready.';
                timerSystem.resume();
            }, 3000);
        };

        // Speak button
        const handleSpeech = () => {
            if (!speechSystem.isSupported) {
                // Fallback for browsers without speech recognition
                feedbackEl.textContent = 'Speech not supported — challenge passed!';
                feedbackEl.className = 'success';
                setTimeout(() => {
                    modal.classList.add('hidden');
                    this._giveClues(npc, dialog);
                }, 1000);
                return;
            }

            speechSystem.setLanguage(langCode);
            feedbackEl.textContent = 'Listening...';
            speakBtn.classList.add('listening');
            speakBtn.textContent = '🎤 Listening...';

            speechSystem.onResult = (result) => {
                if (!result.isFinal) {
                    feedbackEl.textContent = `Hearing: "${result.transcript}"`;
                    return;
                }

                speakBtn.classList.remove('listening');
                speakBtn.textContent = '🎤 Hold SPACE to speak';

                const accuracy = SpeechSystem.calculateAccuracy(
                    result.transcript,
                    phrase.foreign
                );

                // Update accuracy bar
                accuracyFill.style.width = `${accuracy}%`;
                accuracyFill.style.background = accuracy >= threshold
                    ? 'var(--success)' : 'var(--danger)';

                // Record attempt
                cefrTracker.recordAttempt(langCode, {
                    accuracy,
                    complexity: phrase.difficulty,
                    usedPractice,
                    phrase: phrase.foreign,
                    threshold,
                    timestamp: Date.now()
                });

                GameState.speechAttempts.push({
                    phrase: phrase.foreign,
                    accuracy,
                    language: langCode,
                    usedPractice,
                    timestamp: Date.now()
                });

                if (accuracy >= threshold) {
                    // Success!
                    feedbackEl.textContent = `Excellent! ${accuracy}% accuracy!`;
                    feedbackEl.className = 'success';

                    scoreSystem.award('Language challenge passed',
                        usedPractice
                            ? ScoreSystem.POINTS.PRACTICE_THEN_PASS
                            : ScoreSystem.POINTS.LANGUAGE_CHALLENGE_PASS
                    );

                    // Bonus time
                    timerSystem.addTime(15);

                    setTimeout(() => {
                        modal.classList.add('hidden');
                        this._giveClues(npc, dialog);
                    }, 1200);
                } else if (accuracy >= threshold - 15) {
                    // Close — try again
                    feedbackEl.textContent = `Almost! ${accuracy}% — need ${threshold}%. Try again!`;
                    feedbackEl.className = 'fail';
                } else {
                    // Too low
                    feedbackEl.textContent = `${accuracy}% — not quite. Try practicing first!`;
                    feedbackEl.className = 'fail';
                }
            };

            speechSystem.onEnd = () => {
                speakBtn.classList.remove('listening');
                speakBtn.textContent = '🎤 Hold SPACE to speak';
            };

            speechSystem.start();
        };

        speakBtn.onclick = handleSpeech;

        // SPACE key to trigger speech
        this._spaceHandler = this.input.keyboard.on('keydown-SPACE', handleSpeech);

        // P key for practice
        this._practiceHandler = this.input.keyboard.on('keydown-P', () => {
            practiceBtn.click();
        });

        // Skip button (for testing / if speech isn't working)
        // TODO: Remove in production or make teacher-configurable
    }

    /**
     * Give clues to the player after passing language challenge
     */
    _giveClues(npc, dialog) {
        npc.markTalkedTo();

        const cityData = CITIES[GameState.currentCity];
        const dialogBox = document.getElementById('dialog-box');
        const dialogName = document.getElementById('dialog-name');
        const dialogText = document.getElementById('dialog-text');

        dialogBox.classList.remove('hidden');
        dialogName.textContent = `${npc.name} — ${npc.role}`;

        const clueTexts = [];

        // Appearance clue
        if (dialog.clueAppearance) {
            clueTexts.push(dialog.clueAppearance.text);
            const isNew = clueManager.addAppearanceClue(
                dialog.clueAppearance.category,
                dialog.clueAppearance.text,
                cityData.name
            );
            if (isNew) {
                scoreSystem.award('New clue found', ScoreSystem.POINTS.CLUE_FOUND);
            }
        }

        // Destination clue
        if (dialog.clueDestination) {
            clueTexts.push(dialog.clueDestination.text);
            const isNew = clueManager.addDestinationClue(
                dialog.clueDestination.text,
                cityData.name
            );
            if (isNew) {
                GameState.destinationClues.push({
                    text: dialog.clueDestination.text,
                    city: cityData.name
                });
            }
        }

        if (clueTexts.length === 0) {
            clueTexts.push('Hmm, that is all I know. Good luck, detective!');
        }

        // Add farewell
        clueTexts.push(dialog.farewell);

        let step = 0;
        dialogText.textContent = clueTexts[step];

        const advanceClue = () => {
            step++;
            if (step < clueTexts.length) {
                dialogText.textContent = clueTexts[step];
            } else {
                dialogBox.classList.add('hidden');
                this._endDialog();
            }
        };

        this.input.keyboard.once('keydown-ENTER', advanceClue);
        this.input.keyboard.once('keydown-SPACE', advanceClue);
        dialogBox.addEventListener('click', advanceClue, { once: true });
    }

    /**
     * End dialog and return to exploration
     */
    _endDialog() {
        this.isInDialog = false;
        this.currentNPC = null;
        this.player.unfreeze();

        // Check if all NPCs in this city have been talked to
        const allTalked = this.npcs.every(npc => npc.hasBeenTalkedTo);
        if (allTalked) {
            // Show hint to go back to map
            this.add.text(400, 555, 'All NPCs talked to! Return to the World Map.', {
                fontSize: '11px',
                fontFamily: 'Courier New',
                color: '#2a9d8f',
                stroke: '#000000',
                strokeThickness: 3
            }).setOrigin(0.5).setDepth(20).setScrollFactor(0);
        }

        // Check if case should proceed to accusation
        const caseData = GameState.currentCase;
        if (GameState.currentCityIndex >= caseData.cityChain.length) {
            // All correct cities visited — show accusation option
            this.time.delayedCall(1000, () => {
                const accuseText = this.add.text(400, 300, '[ Ready to make your accusation? Click here! ]', {
                    fontSize: '14px',
                    fontFamily: 'Courier New',
                    color: '#e63946',
                    backgroundColor: 'rgba(15, 15, 26, 0.9)',
                    padding: { x: 16, y: 8 }
                }).setOrigin(0.5).setDepth(25).setScrollFactor(0)
                    .setInteractive({ useHandCursor: true });

                accuseText.on('pointerdown', () => {
                    this._cleanup();
                    this.scene.start('AccusationScene');
                });

                this.tweens.add({
                    targets: accuseText,
                    alpha: { from: 1, to: 0.6 },
                    duration: 800,
                    yoyo: true,
                    repeat: -1
                });
            });
        }
    }

    /**
     * Toggle clue notebook
     */
    _toggleNotebook() {
        const modal = document.getElementById('notebook-modal');
        modal.classList.toggle('hidden');

        // Set up tab switching
        const tabs = document.querySelectorAll('#notebook-tabs .tab');
        tabs.forEach(tab => {
            tab.onclick = () => {
                tabs.forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
                document.getElementById(`notebook-${tab.dataset.tab}`)?.classList.add('active');
            };
        });

        // Close button
        document.getElementById('notebook-close').onclick = () => {
            modal.classList.add('hidden');
        };
    }

    /**
     * Generate a simple city map with tiles
     */
    _generateCityMap(cityData, mapWidth, mapHeight) {
        const tileKey = `tile_${GameState.currentCity}`;
        const tileSize = 32;

        // Ground
        for (let x = 0; x < mapWidth; x += tileSize) {
            for (let y = 0; y < mapHeight; y += tileSize) {
                this.add.image(x + tileSize / 2, y + tileSize / 2, tileKey).setDepth(0);
            }
        }

        // Paths (cross pattern through city)
        for (let x = 0; x < mapWidth; x += tileSize) {
            this.add.image(x + tileSize / 2, mapHeight / 2, 'tile_path').setDepth(1);
            this.add.image(x + tileSize / 2, mapHeight / 2 + tileSize, 'tile_path').setDepth(1);
        }
        for (let y = 0; y < mapHeight; y += tileSize) {
            this.add.image(mapWidth / 2, y + tileSize / 2, 'tile_path').setDepth(1);
            this.add.image(mapWidth / 2 + tileSize, y + tileSize / 2, 'tile_path').setDepth(1);
        }

        // Buildings (decorative rectangles)
        const buildingPositions = [
            { x: 100, y: 100, w: 80, h: 60 },
            { x: 600, y: 100, w: 70, h: 80 },
            { x: 100, y: 400, w: 60, h: 70 },
            { x: 620, y: 420, w: 90, h: 60 },
            { x: 300, y: 100, w: 50, h: 50 }
        ];

        buildingPositions.forEach(pos => {
            const building = this.add.rectangle(
                pos.x, pos.y, pos.w, pos.h, 0x555566
            ).setDepth(2);
            // Simple roof
            this.add.rectangle(pos.x, pos.y - pos.h / 2 + 4, pos.w + 10, 8, 0x664433)
                .setDepth(3);
        });

        // City landmark text
        this.add.text(mapWidth / 2, 80, cityData.description, {
            fontSize: '10px',
            fontFamily: 'Courier New',
            color: '#8a8a9a',
            stroke: '#000000',
            strokeThickness: 3,
            align: 'center'
        }).setOrigin(0.5).setDepth(20).setScrollFactor(0);
    }

    /**
     * Clean up before leaving scene
     */
    _cleanup() {
        // Remove keyboard listeners
        if (this._spaceHandler) this._spaceHandler.removeAllListeners?.();
        if (this._practiceHandler) this._practiceHandler.removeAllListeners?.();

        // Hide modals
        document.getElementById('speech-modal')?.classList.add('hidden');
        document.getElementById('notebook-modal')?.classList.add('hidden');
        document.getElementById('dialog-box')?.classList.add('hidden');

        // Destroy NPCs
        this.npcs.forEach(npc => npc.destroy());
        this.npcs = [];

        if (this.player) {
            this.player.destroy();
            this.player = null;
        }
    }
}
