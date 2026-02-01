/**
 * Accusation Scene
 * Player reviews their clues and picks the suspect from a lineup.
 */

class AccusationScene extends Phaser.Scene {
    constructor() {
        super({ key: 'AccusationScene' });
    }

    create() {
        const { width, height } = this.cameras.main;
        const caseData = GameState.currentCase;

        this.cameras.main.setBackgroundColor('#0f0f1a');

        // ===== Header =====
        this.add.text(width / 2, 30, 'IDENTIFY THE SUSPECT', {
            fontSize: '22px',
            fontFamily: 'Courier New',
            color: '#e63946',
            letterSpacing: 4
        }).setOrigin(0.5);

        this.add.text(width / 2, 55, 'Review your clues and select the correct suspect', {
            fontSize: '11px',
            fontFamily: 'Courier New',
            color: '#8a8a9a'
        }).setOrigin(0.5);

        // ===== Clue Summary =====
        const clueY = 85;
        this.add.text(40, clueY, 'YOUR CLUES:', {
            fontSize: '12px',
            fontFamily: 'Courier New',
            color: '#f4a261',
            letterSpacing: 2
        });

        const progress = clueManager.getAppearanceProgress();
        const clueLines = [];
        const categoryLabels = {
            hairColor: 'Hair Color',
            hairStyle: 'Hair Style',
            clothing: 'Clothing',
            accessory: 'Accessory',
            build: 'Build'
        };

        for (const [cat, clue] of Object.entries(clueManager.appearanceClues)) {
            clueLines.push(`  ${categoryLabels[cat]}: ${clue.text}`);
        }

        if (clueLines.length === 0) {
            clueLines.push('  No appearance clues gathered!');
        }

        this.add.text(40, clueY + 18, clueLines.join('\n'), {
            fontSize: '11px',
            fontFamily: 'Courier New',
            color: '#e8e8e8',
            lineSpacing: 4
        });

        this.add.text(40, clueY + 18 + clueLines.length * 18, `(${progress.found}/${progress.total} traits discovered)`, {
            fontSize: '10px',
            fontFamily: 'Courier New',
            color: '#8a8a9a'
        });

        // ===== Suspect Lineup =====
        const lineupY = 240;
        this.add.text(width / 2, lineupY - 15, 'SUSPECT LINEUP', {
            fontSize: '14px',
            fontFamily: 'Courier New',
            color: '#f4a261',
            letterSpacing: 3
        }).setOrigin(0.5);

        this.selectedSuspect = null;
        this.suspectCards = [];

        const cardWidth = 110;
        const totalWidth = caseData.suspects.length * (cardWidth + 15) - 15;
        const startX = (width - totalWidth) / 2;

        caseData.suspects.forEach((suspect, index) => {
            const cx = startX + index * (cardWidth + 15) + cardWidth / 2;
            const cy = lineupY + 90;

            // Card background
            const card = this.add.rectangle(cx, cy, cardWidth, 160, 0x1a1a2e)
                .setStrokeStyle(2, 0x333344)
                .setInteractive({ useHandCursor: true });

            // Suspect number
            this.add.text(cx, cy - 65, `#${index + 1}`, {
                fontSize: '10px',
                fontFamily: 'Courier New',
                color: '#8a8a9a'
            }).setOrigin(0.5);

            // Simple character representation
            const charGraphics = this.add.graphics();
            this._drawSuspectChar(charGraphics, cx, cy - 25, suspect.traits);

            // Description
            const desc = this._getShortDescription(suspect.traits);
            this.add.text(cx, cy + 35, desc, {
                fontSize: '8px',
                fontFamily: 'Courier New',
                color: '#e8e8e8',
                wordWrap: { width: cardWidth - 10 },
                align: 'center',
                lineSpacing: 2
            }).setOrigin(0.5, 0);

            // Alias
            this.add.text(cx, cy + 75, suspect.alias || '???', {
                fontSize: '8px',
                fontFamily: 'Courier New',
                color: '#e9c46a',
                fontStyle: 'italic'
            }).setOrigin(0.5);

            // Selection
            card.on('pointerover', () => {
                if (this.selectedSuspect !== index) {
                    card.setStrokeStyle(2, 0xf4a261);
                }
            });

            card.on('pointerout', () => {
                if (this.selectedSuspect !== index) {
                    card.setStrokeStyle(2, 0x333344);
                }
            });

            card.on('pointerdown', () => {
                // Deselect previous
                this.suspectCards.forEach(sc => {
                    sc.card.setStrokeStyle(2, 0x333344);
                    sc.card.fillColor = 0x1a1a2e;
                });

                // Select this one
                this.selectedSuspect = index;
                card.setStrokeStyle(2, 0xe63946);
                card.fillColor = 0x2a1a1a;

                // Enable accuse button
                if (this.accuseBtn) {
                    this.accuseBtn.setAlpha(1);
                    this.accuseBtn.setInteractive({ useHandCursor: true });
                }
            });

            this.suspectCards.push({ card, index });
        });

        // ===== Accuse Button =====
        this.accuseBtn = this.add.text(width / 2, height - 60, '[ ACCUSE SUSPECT ]', {
            fontSize: '16px',
            fontFamily: 'Courier New',
            color: '#e63946',
            backgroundColor: 'rgba(230, 57, 70, 0.1)',
            padding: { x: 24, y: 10 },
            letterSpacing: 3
        }).setOrigin(0.5).setAlpha(0.4);

        this.accuseBtn.on('pointerover', () => {
            if (this.selectedSuspect !== null) {
                this.accuseBtn.setBackgroundColor('rgba(230, 57, 70, 0.25)');
            }
        });
        this.accuseBtn.on('pointerout', () => {
            this.accuseBtn.setBackgroundColor('rgba(230, 57, 70, 0.1)');
        });
        this.accuseBtn.on('pointerdown', () => {
            if (this.selectedSuspect === null) return;
            this._makeAccusation();
        });

        // ===== Notebook shortcut =====
        this.input.keyboard.on('keydown-N', () => {
            document.getElementById('notebook-modal')?.classList.toggle('hidden');
        });

        this.cameras.main.fadeIn(400);
    }

    /**
     * Draw a simple suspect character based on their traits
     */
    _drawSuspectChar(graphics, x, y, traits) {
        // Hair colors
        const hairColors = {
            black: 0x222222, blonde: 0xE8D44D, red: 0xCC3333,
            brown: 0x8B4513, white: 0xCCCCCC, blue: 0x4488CC
        };

        const hairColor = hairColors[traits.hairColor?.value] || 0x888888;

        // Head
        graphics.fillStyle(0xDEB887);
        graphics.fillRect(x - 8, y - 10, 16, 16);

        // Hair
        graphics.fillStyle(hairColor);
        if (traits.hairStyle?.value === 'bald') {
            graphics.fillRect(x - 9, y - 14, 18, 4);
        } else if (traits.hairStyle?.value === 'long') {
            graphics.fillRect(x - 10, y - 14, 20, 10);
            graphics.fillRect(x - 10, y - 4, 4, 12);
            graphics.fillRect(x + 6, y - 4, 4, 12);
        } else if (traits.hairStyle?.value === 'curly') {
            graphics.fillRect(x - 10, y - 14, 20, 8);
            graphics.fillRect(x - 11, y - 12, 4, 6);
            graphics.fillRect(x + 7, y - 12, 4, 6);
        } else if (traits.hairStyle?.value === 'ponytail') {
            graphics.fillRect(x - 9, y - 14, 18, 6);
            graphics.fillRect(x + 6, y - 8, 8, 4);
        } else if (traits.hairStyle?.value === 'spiky') {
            graphics.fillRect(x - 9, y - 14, 18, 6);
            graphics.fillRect(x - 6, y - 18, 4, 6);
            graphics.fillRect(x - 1, y - 20, 4, 8);
            graphics.fillRect(x + 4, y - 18, 4, 6);
        } else {
            // Short
            graphics.fillRect(x - 9, y - 14, 18, 6);
        }

        // Eyes
        graphics.fillStyle(0x1a1a2e);
        graphics.fillRect(x - 5, y - 4, 3, 3);
        graphics.fillRect(x + 2, y - 4, 3, 3);

        // Accessory
        if (traits.accessory?.value === 'glasses') {
            graphics.lineStyle(1, 0x333333);
            graphics.strokeRect(x - 6, y - 5, 5, 4);
            graphics.strokeRect(x + 1, y - 5, 5, 4);
            graphics.lineBetween(x - 1, y - 3, x + 1, y - 3);
        } else if (traits.accessory?.value === 'eyepatch') {
            graphics.fillStyle(0x111111);
            graphics.fillRect(x - 6, y - 6, 6, 5);
        } else if (traits.accessory?.value === 'scar') {
            graphics.lineStyle(1, 0xCC6666);
            graphics.lineBetween(x - 8, y - 2, x - 4, y + 4);
        } else if (traits.accessory?.value === 'hat') {
            graphics.fillStyle(0x444444);
            graphics.fillRect(x - 14, y - 16, 28, 4);
            graphics.fillRect(x - 9, y - 22, 18, 8);
        } else if (traits.accessory?.value === 'monocle') {
            graphics.lineStyle(1, 0xDDDD44);
            graphics.strokeCircle(x + 3, y - 3, 4);
        } else if (traits.accessory?.value === 'earring') {
            graphics.fillStyle(0xFFD700);
            graphics.fillCircle(x - 10, y - 2, 2);
        } else if (traits.accessory?.value === 'bandana') {
            graphics.fillStyle(0xCC4444);
            graphics.fillRect(x - 10, y - 14, 20, 4);
        } else if (traits.accessory?.value === 'tattoo') {
            graphics.lineStyle(1, 0x336633);
            graphics.lineBetween(x - 3, y + 8, x + 3, y + 12);
        }

        // Body / Clothing
        const clothingColors = {
            blue_coat: 0x2b5ea7, red_jacket: 0xCC2222, green_hoodie: 0x228B22,
            black_suit: 0x222222, yellow_scarf: 0xCCAA22, purple_cape: 0x663399,
            striped_shirt: 0x888866, brown_trenchcoat: 0x8B6914
        };
        const clothColor = clothingColors[traits.clothing?.value] || 0x666666;

        graphics.fillStyle(clothColor);
        graphics.fillRect(x - 10, y + 8, 20, 16);

        // Build modifier
        if (traits.build?.value === 'heavy') {
            graphics.fillRect(x - 14, y + 8, 28, 16);
        } else if (traits.build?.value === 'thin') {
            graphics.fillRect(x - 7, y + 8, 14, 16);
        } else if (traits.build?.value === 'muscular') {
            graphics.fillRect(x - 13, y + 8, 26, 14);
        }
    }

    /**
     * Get short text description of traits
     */
    _getShortDescription(traits) {
        const parts = [];
        if (traits.build) parts.push(traits.build.label);
        if (traits.hairStyle?.value !== 'bald' && traits.hairColor) {
            parts.push(`${traits.hairColor.label}`);
        }
        if (traits.hairStyle) parts.push(traits.hairStyle.label);
        if (traits.clothing) parts.push(traits.clothing.label);
        if (traits.accessory) parts.push(traits.accessory.label);
        return parts.join(', ');
    }

    /**
     * Make the accusation
     */
    _makeAccusation() {
        const caseData = GameState.currentCase;
        const suspect = caseData.suspects[this.selectedSuspect];
        const isCorrect = suspect._isReal === true;

        // Stop timer
        timerSystem.stop();

        // Calculate result
        if (isCorrect) {
            scoreSystem.award('Correct accusation', ScoreSystem.POINTS.CORRECT_ACCUSATION);
            const timeBonus = scoreSystem.calculateTimeBonus(timerSystem.remaining);
            if (timeBonus > 0) {
                scoreSystem.award('Time bonus', timeBonus);
            }
        } else {
            scoreSystem.deduct('Wrong accusation', ScoreSystem.POINTS.WRONG_ACCUSATION);
        }

        // Go to result scene
        GameState.accusationResult = {
            correct: isCorrect,
            suspectChosen: this.selectedSuspect,
            timeRemaining: timerSystem.remaining
        };

        this.cameras.main.fadeOut(500, 0, 0, 0);
        this.time.delayedCall(500, () => {
            this.scene.start('ResultScene');
        });
    }
}
