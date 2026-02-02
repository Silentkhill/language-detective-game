/**
 * City Scene
 * The main exploration scene where the player walks around with WASD,
 * encounters NPCs, and triggers dialog/language challenges.
 * Uses CityMapGenerator for rich procedural maps with collision.
 * Integrates AudioSystem and TouchControls.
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

        // ===== Generate Rich City Map with Collision =====
        const mapResult = CityMapGenerator.generate(this, cityKey, cityData);
        this.mapColliders = mapResult.colliders;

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

        // Add collision between player and map buildings/walls
        if (this.mapColliders) {
            this.physics.add.collider(this.player.sprite, this.mapColliders);
        }

        // ===== NPCs =====
        this.npcs = [];
        for (const npcData of cityData.npcs) {
            const npc = new NPC(this, npcData);
            this.npcs.push(npc);
        }

        // ===== Player interaction callbacks =====
        this.player.onInteract = () => this._handleInteraction();
        this.player.onNotebook = () => this._toggleNotebook();

        // ===== Touch Controls integration =====
        if (window.touchControls && touchControls.isTouchDevice) {
            touchControls.onInteract = () => this._handleInteraction();
            touchControls.onNotebook = () => this._toggleNotebook();
            touchControls.onPractice = () => {
                const practiceBtn = document.getElementById('speech-practice-btn');
                if (practiceBtn) practiceBtn.click();
            };
        }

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
            audioSystem.playClick();
            this._cleanup();
            this.scene.start('MapScene');
        });

        // ===== Controls hint =====
        const controlsText = (touchControls?.isTouchDevice)
            ? 'Joystick: Move  |  E: Talk  |  N: Notebook'
            : 'WASD: Move  |  E: Talk  |  N: Notebook';

        this.add.text(400, 580, controlsText, {
            fontSize: '9px',
            fontFamily: 'Courier New',
            color: '#555566',
            stroke: '#000000',
            strokeThickness: 2
        }).setOrigin(0.5).setDepth(20).setScrollFactor(0);

        // Track dialog state
        this.isInDialog = false;
        this.currentNPC = null;

        // Save session periodically
        this._saveInterval = this.time.addEvent({
            delay: 30000, // every 30 seconds
            callback: () => progressManager.saveSession(),
            loop: true
        });

        // Play travel sound
        audioSystem.playTravel();

        // Fade in
        this.cameras.main.fadeIn(400);
    }

    update() {
        if (this.isInDialog) return;

        if (this.player) {
            // Apply touch controls movement if on touch device
            if (window.touchControls && touchControls.isTouchDevice) {
                const move = touchControls.getMovement();
                if (move.x !== 0 || move.y !== 0) {
                    this.player.sprite.body.setVelocity(
                        move.x * this.player.speed,
                        move.y * this.player.speed
                    );
                    // Determine direction for animation
                    if (Math.abs(move.x) > Math.abs(move.y)) {
                        this.player.direction = move.x < 0 ? 'left' : 'right';
                    } else {
                        this.player.direction = move.y < 0 ? 'up' : 'down';
                    }
                    this.player.sprite.anims.play(`player_${this.player.direction}`, true);
                    this.player.isMoving = true;
                } else if (!this.player.cursors.left.isDown && !this.player.cursors.right.isDown &&
                           !this.player.cursors.up.isDown && !this.player.cursors.down.isDown) {
                    // Only stop if keyboard isn't being used either
                    this.player.sprite.body.setVelocity(0);
                    this.player.sprite.anims.play(`player_idle_${this.player.direction}`, true);
                    this.player.isMoving = false;
                }
            }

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

        const nearbyNPC = this.npcs.find(npc => npc.isNearPlayer);
        if (!nearbyNPC) return;

        this.isInDialog = true;
        this.currentNPC = nearbyNPC;
        this.player.freeze();

        audioSystem.playDialogOpen();

        const isCorrect = GameState.isCorrectCity;
        const dialog = nearbyNPC.getDialog(isCorrect);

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

        const sequence = [dialog.greeting];

        if (isCorrectCity && dialog.hasInfo) {
            sequence.push(dialog.mainText);
        } else {
            sequence.push(dialog.mainText);
        }

        let step = 0;
        dialogText.textContent = sequence[step];

        const advanceDialog = () => {
            step++;
            audioSystem.playDialogAdvance();

            if (step < sequence.length) {
                dialogText.textContent = sequence[step];
            } else {
                dialogBox.classList.add('hidden');

                if (isCorrectCity && dialog.hasInfo && !npc.hasBeenTalkedTo) {
                    this._startLanguageChallenge(npc, dialog);
                } else {
                    npc.markTalkedTo();
                    this._endDialog();
                }
            }
        };

        // Remove previous listeners to avoid stacking
        this._cleanupDialogListeners();

        this._dialogClickHandler = () => advanceDialog();
        this._dialogKeyHandler = (e) => {
            if (e.key === 'Enter' || e.key === ' ') advanceDialog();
        };

        dialogBox.addEventListener('click', this._dialogClickHandler);
        document.addEventListener('keydown', this._dialogKeyHandler);
    }

    _cleanupDialogListeners() {
        const dialogBox = document.getElementById('dialog-box');
        if (this._dialogClickHandler) {
            dialogBox?.removeEventListener('click', this._dialogClickHandler);
        }
        if (this._dialogKeyHandler) {
            document.removeEventListener('keydown', this._dialogKeyHandler);
        }
    }

    /**
     * Start language challenge (the Language Gate)
     */
    _startLanguageChallenge(npc, dialog) {
        this._cleanupDialogListeners();

        const cityData = CITIES[GameState.currentCity];
        const langCode = cityData.speechCode;
        const difficulty = GameState.currentCase.difficulty;
        const complexity = getComplexityForDifficulty(difficulty);
        const phrase = getRandomPhrase(langCode, complexity);

        if (!phrase) {
            this._giveClues(npc, dialog);
            return;
        }

        const threshold = getAccuracyThreshold(
            difficulty,
            GameState.settings.accuracyThreshold
        );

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
        accuracyFill.style.background = 'var(--success)';
        feedbackEl.textContent = '';
        feedbackEl.className = '';

        let usedPractice = false;
        let challengeComplete = false;

        // Practice button
        const handlePractice = () => {
            if (!GameState.settings.allowPracticeMode) {
                feedbackEl.textContent = 'Practice mode is disabled for this class.';
                return;
            }
            usedPractice = true;
            timerSystem.pause();
            audioSystem.playClick();
            feedbackEl.textContent = `Listen and repeat: "${phrase.foreign}" (${phrase.phonetic})`;
            feedbackEl.className = '';

            setTimeout(() => {
                feedbackEl.textContent = 'Now try saying it! Press the mic button when ready.';
                timerSystem.resume();
            }, 3000);
        };

        practiceBtn.onclick = handlePractice;

        // Speak button
        const handleSpeech = () => {
            if (challengeComplete) return;

            if (!speechSystem.isSupported) {
                feedbackEl.textContent = 'Speech not supported — challenge passed!';
                feedbackEl.className = 'success';
                audioSystem.playSuccess();
                challengeComplete = true;
                setTimeout(() => {
                    modal.classList.add('hidden');
                    this._cleanupSpeechListeners();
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

                accuracyFill.style.width = `${accuracy}%`;
                accuracyFill.style.background = accuracy >= threshold
                    ? 'var(--success)' : 'var(--danger)';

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
                    feedbackEl.textContent = `Excellent! ${accuracy}% accuracy!`;
                    feedbackEl.className = 'success';
                    audioSystem.playSuccess();
                    challengeComplete = true;

                    scoreSystem.award('Language challenge passed',
                        usedPractice
                            ? ScoreSystem.POINTS.PRACTICE_THEN_PASS
                            : ScoreSystem.POINTS.LANGUAGE_CHALLENGE_PASS
                    );

                    timerSystem.addTime(15);
                    audioSystem.playBonusTime();

                    setTimeout(() => {
                        modal.classList.add('hidden');
                        this._cleanupSpeechListeners();
                        this._giveClues(npc, dialog);
                    }, 1200);
                } else if (accuracy >= threshold - 15) {
                    feedbackEl.textContent = `Almost! ${accuracy}% — need ${threshold}%. Try again!`;
                    feedbackEl.className = 'fail';
                    audioSystem.playFail();
                } else {
                    feedbackEl.textContent = `${accuracy}% — not quite. Try practicing first!`;
                    feedbackEl.className = 'fail';
                    audioSystem.playFail();
                }
            };

            speechSystem.onEnd = () => {
                speakBtn.classList.remove('listening');
                speakBtn.textContent = '🎤 Hold SPACE to speak';
            };

            speechSystem.start();
        };

        speakBtn.onclick = handleSpeech;

        // Keyboard shortcuts
        this._speechKeyHandler = (e) => {
            if (challengeComplete) return;
            if (e.code === 'Space') {
                e.preventDefault();
                handleSpeech();
            }
            if (e.code === 'KeyP') handlePractice();
        };
        document.addEventListener('keydown', this._speechKeyHandler);
    }

    _cleanupSpeechListeners() {
        if (this._speechKeyHandler) {
            document.removeEventListener('keydown', this._speechKeyHandler);
            this._speechKeyHandler = null;
        }
    }

    /**
     * Give clues to the player after passing language challenge
     */
    _giveClues(npc, dialog) {
        npc.markTalkedTo();
        this._cleanupDialogListeners();

        const cityData = CITIES[GameState.currentCity];
        const dialogBox = document.getElementById('dialog-box');
        const dialogName = document.getElementById('dialog-name');
        const dialogText = document.getElementById('dialog-text');

        dialogBox.classList.remove('hidden');
        dialogName.textContent = `${npc.name} — ${npc.role}`;

        const clueTexts = [];

        if (dialog.clueAppearance) {
            clueTexts.push(dialog.clueAppearance.text);
            const isNew = clueManager.addAppearanceClue(
                dialog.clueAppearance.category,
                dialog.clueAppearance.text,
                cityData.name
            );
            if (isNew) {
                scoreSystem.award('New clue found', ScoreSystem.POINTS.CLUE_FOUND);
                audioSystem.playClueFound();
            }
        }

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
                audioSystem.playClueFound();
            }
        }

        if (clueTexts.length === 0) {
            clueTexts.push('Hmm, that is all I know. Good luck, detective!');
        }

        clueTexts.push(dialog.farewell);

        let step = 0;
        dialogText.textContent = clueTexts[step];

        const advanceClue = () => {
            step++;
            audioSystem.playDialogAdvance();
            if (step < clueTexts.length) {
                dialogText.textContent = clueTexts[step];
            } else {
                dialogBox.classList.add('hidden');
                this._cleanupDialogListeners();
                this._endDialog();
            }
        };

        this._dialogClickHandler = () => advanceClue();
        this._dialogKeyHandler = (e) => {
            if (e.key === 'Enter' || e.key === ' ') advanceClue();
        };

        dialogBox.addEventListener('click', this._dialogClickHandler);
        document.addEventListener('keydown', this._dialogKeyHandler);
    }

    /**
     * End dialog and return to exploration
     */
    _endDialog() {
        this.isInDialog = false;
        this.currentNPC = null;
        this.player.unfreeze();
        this._cleanupDialogListeners();

        // Save session after each NPC interaction
        progressManager.saveSession();

        const allTalked = this.npcs.every(npc => npc.hasBeenTalkedTo);
        if (allTalked && !this._allTalkedShown) {
            this._allTalkedShown = true;
            this.add.text(400, 555, 'All NPCs talked to! Return to the World Map.', {
                fontSize: '11px',
                fontFamily: 'Courier New',
                color: '#2a9d8f',
                stroke: '#000000',
                strokeThickness: 3
            }).setOrigin(0.5).setDepth(20).setScrollFactor(0);
        }

        const caseData = GameState.currentCase;
        if (GameState.currentCityIndex >= caseData.cityChain.length && !this._accuseShown) {
            this._accuseShown = true;
            this.time.delayedCall(1000, () => {
                audioSystem.playAccuse();
                const accuseText = this.add.text(400, 300, '[ Ready to make your accusation? Click here! ]', {
                    fontSize: '14px',
                    fontFamily: 'Courier New',
                    color: '#e63946',
                    backgroundColor: 'rgba(15, 15, 26, 0.9)',
                    padding: { x: 16, y: 8 }
                }).setOrigin(0.5).setDepth(25).setScrollFactor(0)
                    .setInteractive({ useHandCursor: true });

                accuseText.on('pointerdown', () => {
                    audioSystem.playClick();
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
        const isHidden = modal.classList.contains('hidden');

        modal.classList.toggle('hidden');

        if (isHidden) {
            audioSystem.playNotebookOpen();
        }

        const tabs = document.querySelectorAll('#notebook-tabs .tab');
        tabs.forEach(tab => {
            tab.onclick = () => {
                audioSystem.playClick();
                tabs.forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
                document.getElementById(`notebook-${tab.dataset.tab}`)?.classList.add('active');
            };
        });

        document.getElementById('notebook-close').onclick = () => {
            audioSystem.playClick();
            modal.classList.add('hidden');
        };
    }

    /**
     * Clean up before leaving scene
     */
    _cleanup() {
        this._cleanupDialogListeners();
        this._cleanupSpeechListeners();

        if (this._saveInterval) this._saveInterval.destroy();

        document.getElementById('speech-modal')?.classList.add('hidden');
        document.getElementById('notebook-modal')?.classList.add('hidden');
        document.getElementById('dialog-box')?.classList.add('hidden');

        this.npcs.forEach(npc => npc.destroy());
        this.npcs = [];

        if (this.player) {
            this.player.destroy();
            this.player = null;
        }

        // Reset touch control callbacks
        if (window.touchControls) {
            touchControls.onInteract = null;
            touchControls.onNotebook = null;
            touchControls.onPractice = null;
        }
    }
}
