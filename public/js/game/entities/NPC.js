/**
 * NPC Entity
 * Represents an NPC in a city scene with idle animation,
 * proximity detection, and interaction capability.
 */

class NPC {
    constructor(scene, config) {
        this.scene = scene;
        this.id = config.id;
        this.name = config.name;
        this.role = config.role;
        this.dialog = config.dialog;
        this.portrait = config.portrait;

        // Create NPC sprite
        this.sprite = scene.physics.add.staticSprite(config.x, config.y, 'npc', 0);
        this.sprite.setDepth(9);
        this.sprite.setData('npcRef', this);

        // Interaction zone (invisible, larger area for proximity detection)
        this.interactionZone = scene.add.zone(config.x, config.y, 80, 80);
        scene.physics.add.existing(this.interactionZone, true);

        // Name label above NPC
        this.nameLabel = scene.add.text(config.x, config.y - 28, this.name, {
            fontSize: '10px',
            fontFamily: 'Courier New',
            color: '#f4a261',
            stroke: '#000000',
            strokeThickness: 3,
            align: 'center'
        }).setOrigin(0.5).setDepth(11);

        // Proximity hint (hidden by default)
        this.hintText = scene.add.text(config.x, config.y - 42, '[E] Talk', {
            fontSize: '9px',
            fontFamily: 'Courier New',
            color: '#e9c46a',
            backgroundColor: 'rgba(26, 26, 46, 0.9)',
            padding: { x: 6, y: 3 },
            stroke: '#000000',
            strokeThickness: 2
        }).setOrigin(0.5).setDepth(12).setVisible(false);

        // State
        this.isNearPlayer = false;
        this.hasBeenTalkedTo = false;

        // Idle animation — gentle bob
        scene.tweens.add({
            targets: this.sprite,
            y: config.y - 3,
            duration: 1200,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });
    }

    /**
     * Check proximity to a player sprite and show/hide interaction hint
     * @param {Phaser.GameObjects.Sprite} playerSprite
     * @returns {boolean} Whether player is in interaction range
     */
    checkProximity(playerSprite) {
        const distance = Phaser.Math.Distance.Between(
            playerSprite.x, playerSprite.y,
            this.sprite.x, this.sprite.y
        );

        const inRange = distance < 60;

        if (inRange && !this.isNearPlayer) {
            this.isNearPlayer = true;
            this.hintText.setVisible(true);
            // Highlight effect
            this.sprite.setTint(0xffffaa);
        } else if (!inRange && this.isNearPlayer) {
            this.isNearPlayer = false;
            this.hintText.setVisible(false);
            this.sprite.clearTint();
        }

        return inRange;
    }

    /**
     * Get the appropriate dialog for this NPC based on whether
     * the player is in the correct city.
     * @param {boolean} isCorrectCity - Whether criminal was actually here
     * @returns {object} Dialog object with greeting, clue info, etc.
     */
    getDialog(isCorrectCity) {
        if (isCorrectCity) {
            return {
                greeting: this.dialog.greeting,
                mainText: this.dialog.hasClue,
                clueAppearance: this.dialog.clueAppearance,
                clueDestination: this.dialog.clueDestination,
                farewell: this.dialog.farewell,
                hasInfo: true
            };
        } else {
            return {
                greeting: this.dialog.greeting,
                mainText: this.dialog.noInfo,
                clueAppearance: null,
                clueDestination: null,
                farewell: this.dialog.farewell,
                hasInfo: false
            };
        }
    }

    /**
     * Mark this NPC as already talked to (visual indicator)
     */
    markTalkedTo() {
        this.hasBeenTalkedTo = true;
        // Add a small checkmark or dim the NPC
        if (!this.checkmark) {
            this.checkmark = this.scene.add.text(
                this.sprite.x + 12, this.sprite.y - 16,
                '✓',
                {
                    fontSize: '14px',
                    color: '#2a9d8f',
                    stroke: '#000000',
                    strokeThickness: 3
                }
            ).setDepth(13);
        }
    }

    /**
     * Destroy this NPC and its UI elements
     */
    destroy() {
        if (this.sprite) this.sprite.destroy();
        if (this.interactionZone) this.interactionZone.destroy();
        if (this.nameLabel) this.nameLabel.destroy();
        if (this.hintText) this.hintText.destroy();
        if (this.checkmark) this.checkmark.destroy();
    }
}
