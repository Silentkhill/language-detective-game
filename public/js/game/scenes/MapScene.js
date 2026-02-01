/**
 * Map Scene
 * World map where players choose which city to travel to.
 * Shows 3 options per hop (1 correct, 2 decoys).
 * Includes travel animation.
 */

class MapScene extends Phaser.Scene {
    constructor() {
        super({ key: 'MapScene' });
    }

    create() {
        const { width, height } = this.cameras.main;
        const caseData = GameState.currentCase;

        this.cameras.main.setBackgroundColor('#0f0f1a');

        // ===== World Map Background =====
        this._drawWorldMap();

        // ===== Header =====
        this.add.text(width / 2, 25, 'WORLD MAP', {
            fontSize: '20px',
            fontFamily: 'Courier New',
            color: '#f4a261',
            letterSpacing: 6
        }).setOrigin(0.5);

        // Destination hint (from previous city's clue, or initial intel)
        const hint = this._getCurrentHint();
        this.add.text(width / 2, 50, hint, {
            fontSize: '12px',
            fontFamily: 'Courier New',
            color: '#e9c46a',
            fontStyle: 'italic',
            wordWrap: { width: 600 },
            align: 'center'
        }).setOrigin(0.5);

        // ===== City Choices =====
        const hopIndex = GameState.currentCityIndex;
        const choices = caseData.cityChoices[hopIndex];

        if (!choices) {
            // All hops complete — go to accusation
            this.scene.start('AccusationScene');
            return;
        }

        // Visited cities markers
        for (const visitedKey of GameState.visitedCities) {
            const city = CITIES[visitedKey];
            if (city) {
                this.add.image(city.mapX, city.mapY, 'map_pin')
                    .setTint(0x666666)
                    .setAlpha(0.5)
                    .setScale(1.2);
            }
        }

        // Draw 3 city pins as selectable options
        this.cityButtons = [];

        choices.options.forEach((cityKey, index) => {
            const city = CITIES[cityKey];
            if (!city) return;

            // Pin
            const pin = this.add.image(city.mapX, city.mapY, 'map_pin')
                .setScale(1.5)
                .setInteractive({ useHandCursor: true });

            // City label
            const label = this.add.text(city.mapX, city.mapY + 16, city.name, {
                fontSize: '11px',
                fontFamily: 'Courier New',
                color: '#ffffff',
                stroke: '#000000',
                strokeThickness: 3,
                align: 'center'
            }).setOrigin(0.5);

            // Country sublabel
            const country = this.add.text(city.mapX, city.mapY + 28, city.country, {
                fontSize: '9px',
                fontFamily: 'Courier New',
                color: '#8a8a9a',
                stroke: '#000000',
                strokeThickness: 2,
                align: 'center'
            }).setOrigin(0.5);

            // Hover effect
            pin.on('pointerover', () => {
                pin.setScale(2);
                pin.setTint(0xffdd44);
                label.setColor('#f4a261');
            });

            pin.on('pointerout', () => {
                pin.setScale(1.5);
                pin.clearTint();
                label.setColor('#ffffff');
            });

            // Click — travel to city
            pin.on('pointerdown', () => {
                this._selectCity(cityKey, choices.correct, city);
            });

            // Pulse animation
            this.tweens.add({
                targets: pin,
                scaleX: 1.7,
                scaleY: 1.7,
                duration: 600,
                yoyo: true,
                repeat: -1,
                ease: 'Sine.easeInOut',
                delay: index * 200
            });

            this.cityButtons.push({ pin, label, country, cityKey });
        });

        // ===== Bottom info bar =====
        const infoY = height - 30;
        this.add.text(20, infoY, `Case #${caseData.caseNumber}  |  ${caseData.criminal.alias}`, {
            fontSize: '10px',
            fontFamily: 'Courier New',
            color: '#8a8a9a'
        });

        this.add.text(width - 20, infoY, `Cities visited: ${GameState.visitedCities.length}/${caseData.cityChain.length}`, {
            fontSize: '10px',
            fontFamily: 'Courier New',
            color: '#8a8a9a'
        }).setOrigin(1, 0);

        // Fade in
        this.cameras.main.fadeIn(400);
    }

    /**
     * Handle city selection
     */
    _selectCity(selectedKey, correctKey, cityData) {
        const isCorrect = selectedKey === correctKey;

        // Disable all buttons
        this.cityButtons.forEach(btn => btn.pin.disableInteractive());

        // Flash the selected pin
        const selectedBtn = this.cityButtons.find(b => b.cityKey === selectedKey);
        if (selectedBtn) {
            selectedBtn.pin.setTint(isCorrect ? 0x2a9d8f : 0xe63946);
        }

        // Score for correct choice
        if (isCorrect) {
            scoreSystem.award('Correct city choice', ScoreSystem.POINTS.CORRECT_CITY);
        }

        // Travel animation
        const { width, height } = this.cameras.main;
        const travelText = this.add.text(width / 2, height / 2, `Traveling to ${cityData.name}...`, {
            fontSize: '16px',
            fontFamily: 'Courier New',
            color: '#f4a261',
            backgroundColor: 'rgba(15, 15, 26, 0.9)',
            padding: { x: 20, y: 10 }
        }).setOrigin(0.5).setAlpha(0);

        this.tweens.add({
            targets: travelText,
            alpha: 1,
            duration: 300,
            onComplete: () => {
                this.time.delayedCall(800, () => {
                    // Store state
                    GameState.currentCity = selectedKey;
                    GameState.isCorrectCity = isCorrect;
                    GameState.visitedCities.push(selectedKey);

                    if (isCorrect) {
                        GameState.currentCityIndex++;
                    }

                    // Transition to city
                    this.cameras.main.fadeOut(400, 0, 0, 0);
                    this.time.delayedCall(400, () => {
                        this.scene.start('CityScene');
                    });
                });
            }
        });
    }

    /**
     * Get the hint text for current hop
     */
    _getCurrentHint() {
        if (GameState.currentCityIndex === 0) {
            // First hop — use intro hint
            const correctCity = CITIES[GameState.currentCase.cityChain[0]];
            return `Intel: The suspect was last seen near ${correctCity?.hint || 'an unknown location'}.`;
        }

        // Use destination clues from previous cities
        const lastDest = GameState.destinationClues[GameState.destinationClues.length - 1];
        if (lastDest) {
            return `Lead: ${lastDest.text}`;
        }

        return 'Choose a city to investigate.';
    }

    /**
     * Draw a simplified world map
     */
    _drawWorldMap() {
        const graphics = this.add.graphics();

        // Ocean
        graphics.fillStyle(0x1a3a5c, 0.4);
        graphics.fillRect(0, 0, 800, 600);

        // Simplified continent shapes
        graphics.fillStyle(0x2a4a3a, 0.5);

        // North America
        graphics.fillRoundedRect(60, 120, 200, 180, 20);
        // South America
        graphics.fillRoundedRect(150, 310, 100, 180, 20);
        // Europe
        graphics.fillRoundedRect(340, 130, 100, 100, 15);
        // Africa
        graphics.fillRoundedRect(350, 240, 100, 180, 20);
        // Asia
        graphics.fillRoundedRect(440, 110, 250, 200, 20);
        // Australia
        graphics.fillRoundedRect(640, 360, 120, 80, 15);

        // Grid lines (subtle)
        graphics.lineStyle(1, 0x334455, 0.15);
        for (let x = 0; x < 800; x += 40) {
            graphics.lineBetween(x, 0, x, 600);
        }
        for (let y = 0; y < 600; y += 40) {
            graphics.lineBetween(0, y, 800, y);
        }
    }
}
