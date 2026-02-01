/**
 * Dialog Scene (Overlay)
 * This scene is not currently used as a standalone scene —
 * dialog is handled directly in CityScene via the HTML overlay.
 * This file exists as a placeholder for future refactoring
 * into a proper Phaser overlay scene if needed.
 */

class DialogScene extends Phaser.Scene {
    constructor() {
        super({ key: 'DialogScene' });
    }

    create() {
        // Currently unused — dialog handled in CityScene
    }
}
