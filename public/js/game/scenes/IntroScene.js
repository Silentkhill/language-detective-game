/**
 * Intro Scene
 * Cinematic introduction where the Detective Chief briefs the player on the case.
 * Features typewriter text effect, character portrait, and dramatic presentation.
 */

class IntroScene extends Phaser.Scene {
    constructor() {
        super({ key: 'IntroScene' });
    }

    create() {
        const { width, height } = this.cameras.main;

        // Dark background
        this.cameras.main.setBackgroundColor('#0f0f1a');

        // Generate case if not already generated
        if (!GameState.currentCase) {
            GameState.currentCase = CaseGenerator.generate(
                GameState.caseNumber,
                GameState.settings.targetLanguages
            );
        }

        const caseData = GameState.currentCase;

        // ===== Title Card =====
        this.titleText = this.add.text(width / 2, 40, 'LANGUAGE DETECTIVE', {
            fontSize: '28px',
            fontFamily: 'Courier New',
            color: '#f4a261',
            letterSpacing: 6
        }).setOrigin(0.5).setAlpha(0);

        this.subtitleText = this.add.text(width / 2, 70, 'GLOBAL MYSTERY', {
            fontSize: '14px',
            fontFamily: 'Courier New',
            color: '#e9c46a',
            letterSpacing: 8
        }).setOrigin(0.5).setAlpha(0);

        // Case number badge
        this.caseBadge = this.add.text(width / 2, 105, `— CASE #${caseData.caseNumber} —`, {
            fontSize: '12px',
            fontFamily: 'Courier New',
            color: '#e63946',
            letterSpacing: 4
        }).setOrigin(0.5).setAlpha(0);

        // ===== Detective Chief Portrait =====
        this._drawChiefPortrait(width / 2, 195);

        // Chief name
        this.chiefName = this.add.text(width / 2, 250, 'DETECTIVE CHIEF MOREAU', {
            fontSize: '11px',
            fontFamily: 'Courier New',
            color: '#f4a261',
            letterSpacing: 2
        }).setOrigin(0.5).setAlpha(0);

        // ===== Dialog Box =====
        this.dialogBg = this.add.rectangle(width / 2, 380, 650, 160, 0x1a1a2e, 0.95)
            .setStrokeStyle(2, 0x333344)
            .setAlpha(0);

        this.dialogText = this.add.text(width / 2 - 300, 315, '', {
            fontSize: '14px',
            fontFamily: 'Courier New',
            color: '#e8e8e8',
            wordWrap: { width: 600 },
            lineSpacing: 8
        }).setAlpha(0);

        // Continue prompt
        this.continueText = this.add.text(width / 2, 470, '[ Press ENTER or click to continue ]', {
            fontSize: '11px',
            fontFamily: 'Courier New',
            color: '#8a8a9a'
        }).setOrigin(0.5).setAlpha(0);

        // ===== Build Dialog Sequence =====
        const artifact = caseData.artifact;
        const firstHint = CITIES[caseData.cityChain[0]]?.hint || 'an unknown location';

        this.dialogSequence = [
            `Detective, we have an emergency.\n\n${artifact.description.charAt(0).toUpperCase() + artifact.description.slice(1)} has been stolen!`,
            `The artifact is called "${artifact.name}" — one of the most valuable language relics in the world.`,
            `Our intelligence suggests the thief goes by the alias "${caseData.criminal.alias}." We have very little information about their appearance.`,
            `Your mission: travel the world, speak with locals, and gather clues about the thief's identity and whereabouts.`,
            `Remember — the locals may not speak English. You'll need to communicate in THEIR language to earn their trust and get information.`,
            `We have an initial lead. The suspect was last spotted near ${firstHint}.`,
            `Time is running out, detective. You have ${Math.floor(caseData.timeLimit / 60)} minutes before the thief disappears. Good luck.`
        ];

        this.currentDialog = 0;

        // ===== Animation Sequence =====
        this._playIntroSequence();

        // ===== Input =====
        this.input.keyboard.on('keydown-ENTER', () => this._advance());
        this.input.keyboard.on('keydown-SPACE', () => this._advance());
        this.input.on('pointerdown', () => this._advance());
    }

    /**
     * Draw a simple detective chief portrait
     */
    _drawChiefPortrait(x, y) {
        const graphics = this.add.graphics();
        graphics.setAlpha(0);
        this.chiefGraphics = graphics;

        // Portrait frame
        graphics.lineStyle(2, 0xf4a261);
        graphics.strokeRect(x - 30, y - 35, 60, 70);

        // Head
        graphics.fillStyle(0xdeb887);
        graphics.fillRect(x - 10, y - 25, 20, 20);

        // Hat
        graphics.fillStyle(0x264653);
        graphics.fillRect(x - 15, y - 32, 30, 8);
        graphics.fillRect(x - 10, y - 28, 20, 4);

        // Eyes
        graphics.fillStyle(0x1a1a2e);
        graphics.fillRect(x - 6, y - 18, 3, 3);
        graphics.fillRect(x + 3, y - 18, 3, 3);

        // Mustache
        graphics.fillStyle(0x555555);
        graphics.fillRect(x - 7, y - 12, 14, 3);

        // Body / suit
        graphics.fillStyle(0x264653);
        graphics.fillRect(x - 15, y - 2, 30, 35);

        // Badge
        graphics.fillStyle(0xf4a261);
        graphics.fillRect(x - 5, y + 5, 8, 8);
    }

    /**
     * Play the intro animation sequence
     */
    _playIntroSequence() {
        const timeline = this.tweens.createTimeline();

        // Fade in title
        timeline.add({ targets: this.titleText, alpha: 1, duration: 800 });
        timeline.add({ targets: this.subtitleText, alpha: 1, duration: 600, offset: '-=400' });
        timeline.add({ targets: this.caseBadge, alpha: 1, duration: 600, offset: '-=300' });

        // Fade in chief
        timeline.add({ targets: this.chiefGraphics, alpha: 1, duration: 600, offset: '-=200' });
        timeline.add({ targets: this.chiefName, alpha: 1, duration: 400 });

        // Show dialog
        timeline.add({
            targets: this.dialogBg,
            alpha: 1,
            duration: 400,
            onComplete: () => {
                this.dialogText.setAlpha(1);
                this._typewriterText(this.dialogSequence[0]);
            }
        });

        timeline.play();
    }

    /**
     * Typewriter text effect
     */
    _typewriterText(text) {
        this.isTyping = true;
        this.fullText = text;
        this.dialogText.setText('');
        this.continueText.setAlpha(0);

        let i = 0;
        this.typewriterTimer = this.time.addEvent({
            delay: 30,
            callback: () => {
                if (i < text.length) {
                    this.dialogText.setText(text.substring(0, i + 1));
                    i++;
                } else {
                    this.isTyping = false;
                    this.typewriterTimer.destroy();
                    // Show continue prompt
                    this.tweens.add({
                        targets: this.continueText,
                        alpha: 1,
                        duration: 300
                    });
                    // Pulsing animation
                    this.tweens.add({
                        targets: this.continueText,
                        alpha: { from: 1, to: 0.4 },
                        duration: 800,
                        yoyo: true,
                        repeat: -1
                    });
                }
            },
            repeat: text.length - 1
        });
    }

    /**
     * Advance to next dialog or next scene
     */
    _advance() {
        // If still typing, skip to full text
        if (this.isTyping) {
            if (this.typewriterTimer) this.typewriterTimer.destroy();
            this.dialogText.setText(this.fullText);
            this.isTyping = false;
            this.tweens.add({
                targets: this.continueText,
                alpha: { from: 1, to: 0.4 },
                duration: 800,
                yoyo: true,
                repeat: -1
            });
            return;
        }

        this.currentDialog++;

        if (this.currentDialog >= this.dialogSequence.length) {
            // Intro complete — go to world map
            this.cameras.main.fadeOut(500, 0, 0, 0);
            this.time.delayedCall(500, () => {
                // Show the UI overlay
                document.getElementById('ui-overlay')?.classList.remove('hidden');
                // Start timer
                GameState.timeRemaining = GameState.currentCase.timeLimit;
                timerSystem.start(GameState.currentCase.timeLimit);
                // Go to map
                this.scene.start('MapScene');
            });
        } else {
            this._typewriterText(this.dialogSequence[this.currentDialog]);
        }
    }
}
