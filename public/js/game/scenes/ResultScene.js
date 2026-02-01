/**
 * Result Scene
 * Shows win/lose result, score breakdown, and option to play next case.
 */

class ResultScene extends Phaser.Scene {
    constructor() {
        super({ key: 'ResultScene' });
    }

    create() {
        const { width, height } = this.cameras.main;
        const result = GameState.accusationResult;
        const caseData = GameState.currentCase;

        this.cameras.main.setBackgroundColor('#0f0f1a');

        if (result?.correct) {
            this._showWin(width, height, caseData, result);
        } else {
            this._showLose(width, height, caseData, result);
        }

        this.cameras.main.fadeIn(500);
    }

    _showWin(width, height, caseData, result) {
        // Title
        this.add.text(width / 2, 60, 'CASE SOLVED!', {
            fontSize: '32px',
            fontFamily: 'Courier New',
            color: '#2a9d8f',
            letterSpacing: 6
        }).setOrigin(0.5);

        this.add.text(width / 2, 100, `You caught ${caseData.criminal.alias}!`, {
            fontSize: '16px',
            fontFamily: 'Courier New',
            color: '#e9c46a'
        }).setOrigin(0.5);

        this.add.text(width / 2, 130, `"${caseData.artifact.name}" has been recovered.`, {
            fontSize: '12px',
            fontFamily: 'Courier New',
            color: '#e8e8e8',
            fontStyle: 'italic'
        }).setOrigin(0.5);

        this._showScoreBreakdown(width, 170, caseData);
        this._showCEFRSummary(width, 370);
        this._showButtons(width, height);
    }

    _showLose(width, height, caseData, result) {
        const timedOut = result?.timeRemaining <= 0;

        this.add.text(width / 2, 60, timedOut ? 'TIME\'S UP!' : 'WRONG SUSPECT!', {
            fontSize: '28px',
            fontFamily: 'Courier New',
            color: '#e63946',
            letterSpacing: 6
        }).setOrigin(0.5);

        this.add.text(width / 2, 100,
            timedOut
                ? `${caseData.criminal.alias} has escaped!`
                : `That wasn't the right person. ${caseData.criminal.alias} got away!`,
            {
                fontSize: '14px',
                fontFamily: 'Courier New',
                color: '#e9c46a',
                wordWrap: { width: 500 },
                align: 'center'
            }
        ).setOrigin(0.5);

        // Show who it actually was
        this.add.text(width / 2, 140, `The criminal was: ${getSuspectDescription(caseData.criminal)}`, {
            fontSize: '11px',
            fontFamily: 'Courier New',
            color: '#8a8a9a',
            wordWrap: { width: 500 },
            align: 'center'
        }).setOrigin(0.5);

        this._showScoreBreakdown(width, 180, caseData);
        this._showCEFRSummary(width, 370);
        this._showButtons(width, height);
    }

    _showScoreBreakdown(width, startY, caseData) {
        this.add.text(width / 2, startY, '— SCORE BREAKDOWN —', {
            fontSize: '12px',
            fontFamily: 'Courier New',
            color: '#f4a261',
            letterSpacing: 3
        }).setOrigin(0.5);

        const history = scoreSystem.history;
        let y = startY + 25;

        // Show last ~8 score events
        const events = history.slice(-8);
        for (const event of events) {
            const color = event.points >= 0 ? '#2a9d8f' : '#e63946';
            const prefix = event.points >= 0 ? '+' : '';

            this.add.text(width / 2 - 180, y, event.reason, {
                fontSize: '11px',
                fontFamily: 'Courier New',
                color: '#e8e8e8'
            });

            this.add.text(width / 2 + 180, y, `${prefix}${event.points}`, {
                fontSize: '11px',
                fontFamily: 'Courier New',
                color: color
            }).setOrigin(1, 0);

            y += 18;
        }

        // Total
        y += 5;
        this.add.rectangle(width / 2, y, 380, 1, 0x555566);
        y += 10;

        this.add.text(width / 2 - 180, y, 'TOTAL SCORE', {
            fontSize: '13px',
            fontFamily: 'Courier New',
            color: '#f4a261',
            fontWeight: 'bold'
        });

        this.add.text(width / 2 + 180, y, `${scoreSystem.score}`, {
            fontSize: '13px',
            fontFamily: 'Courier New',
            color: '#f4a261',
            fontWeight: 'bold'
        }).setOrigin(1, 0);
    }

    _showCEFRSummary(width, startY) {
        this.add.text(width / 2, startY, '— LANGUAGE PROGRESS —', {
            fontSize: '12px',
            fontFamily: 'Courier New',
            color: '#f4a261',
            letterSpacing: 3
        }).setOrigin(0.5);

        let y = startY + 25;
        const stats = cefrTracker.getAllStats();

        if (Object.keys(stats).length === 0) {
            this.add.text(width / 2, y, 'No language data recorded yet.', {
                fontSize: '11px',
                fontFamily: 'Courier New',
                color: '#8a8a9a'
            }).setOrigin(0.5);
            return;
        }

        for (const [langCode, stat] of Object.entries(stats)) {
            if (stat.totalAttempts === 0) continue;

            const langName = this._getLangName(langCode);
            const levelColor = this._getCEFRColor(stat.level);

            this.add.text(width / 2 - 180, y, langName, {
                fontSize: '11px',
                fontFamily: 'Courier New',
                color: '#e8e8e8'
            });

            this.add.text(width / 2 + 50, y, stat.level, {
                fontSize: '11px',
                fontFamily: 'Courier New',
                color: levelColor,
                fontWeight: 'bold'
            });

            this.add.text(width / 2 + 180, y, `${stat.averageAccuracy}% avg`, {
                fontSize: '10px',
                fontFamily: 'Courier New',
                color: '#8a8a9a'
            }).setOrigin(1, 0);

            y += 18;
        }
    }

    _showButtons(width, height) {
        // Next Case button
        const nextBtn = this.add.text(width / 2, height - 80, '[ NEXT CASE ]', {
            fontSize: '16px',
            fontFamily: 'Courier New',
            color: '#2a9d8f',
            backgroundColor: 'rgba(42, 157, 143, 0.1)',
            padding: { x: 24, y: 10 },
            letterSpacing: 3
        }).setOrigin(0.5).setInteractive({ useHandCursor: true });

        nextBtn.on('pointerover', () => nextBtn.setBackgroundColor('rgba(42, 157, 143, 0.25)'));
        nextBtn.on('pointerout', () => nextBtn.setBackgroundColor('rgba(42, 157, 143, 0.1)'));
        nextBtn.on('pointerdown', () => {
            // Start new case
            GameState.caseNumber++;
            GameState.reset();
            scoreSystem.reset();
            clueManager.reset();
            timerSystem.reset();

            this.cameras.main.fadeOut(500);
            this.time.delayedCall(500, () => {
                this.scene.start('IntroScene');
            });
        });

        // Retry button (if failed)
        if (!GameState.accusationResult?.correct) {
            const retryBtn = this.add.text(width / 2, height - 40, '[ RETRY CASE ]', {
                fontSize: '12px',
                fontFamily: 'Courier New',
                color: '#e9c46a',
                padding: { x: 16, y: 6 }
            }).setOrigin(0.5).setInteractive({ useHandCursor: true });

            retryBtn.on('pointerover', () => retryBtn.setColor('#f4a261'));
            retryBtn.on('pointerout', () => retryBtn.setColor('#e9c46a'));
            retryBtn.on('pointerdown', () => {
                GameState.reset();
                scoreSystem.reset();
                clueManager.reset();
                timerSystem.reset();

                this.cameras.main.fadeOut(500);
                this.time.delayedCall(500, () => {
                    this.scene.start('IntroScene');
                });
            });
        }
    }

    _getLangName(code) {
        const names = {
            'fr-FR': 'French', 'ja-JP': 'Japanese', 'es-MX': 'Spanish',
            'it-IT': 'Italian', 'ar-SA': 'Arabic', 'en-AU': 'English (AU)',
            'de-DE': 'German', 'ko-KR': 'Korean'
        };
        return names[code] || code;
    }

    _getCEFRColor(level) {
        const colors = {
            'Pre-A1': '#e63946', 'A1': '#e9c46a', 'A2': '#f4a261',
            'B1': '#2a9d8f', 'B2': '#3a86ff'
        };
        return colors[level] || '#8a8a9a';
    }
}
