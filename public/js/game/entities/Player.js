/**
 * Player Entity
 * Handles player character creation, WASD movement, and animation.
 * Uses programmatically generated sprite (no external assets needed initially).
 */

class Player {
    constructor(scene, x, y) {
        this.scene = scene;
        this.speed = 160;
        this.direction = 'down';
        this.isMoving = false;

        // Create player sprite
        this.sprite = scene.physics.add.sprite(x, y, 'player', 0);
        this.sprite.setCollideWorldBounds(true);
        this.sprite.setDepth(10);
        this.sprite.body.setSize(20, 20);
        this.sprite.body.setOffset(6, 12);

        // Set up animations
        this._createAnimations();

        // Set up keyboard input
        this.cursors = scene.input.keyboard.addKeys({
            up: Phaser.Input.Keyboard.KeyCodes.W,
            down: Phaser.Input.Keyboard.KeyCodes.S,
            left: Phaser.Input.Keyboard.KeyCodes.A,
            right: Phaser.Input.Keyboard.KeyCodes.D,
            interact: Phaser.Input.Keyboard.KeyCodes.E,
            notebook: Phaser.Input.Keyboard.KeyCodes.N,
            practice: Phaser.Input.Keyboard.KeyCodes.P,
            space: Phaser.Input.Keyboard.KeyCodes.SPACE
        });

        // Interaction callback
        this.onInteract = null;
        this.onNotebook = null;
        this.interactEnabled = true;

        // Debounce keys
        this._interactPressed = false;
        this._notebookPressed = false;
    }

    /**
     * Create walking animations
     */
    _createAnimations() {
        const anims = this.scene.anims;

        // Only create if they don't exist yet
        if (!anims.exists('player_down')) {
            anims.create({
                key: 'player_down',
                frames: anims.generateFrameNumbers('player', { start: 0, end: 2 }),
                frameRate: 8,
                repeat: -1
            });
            anims.create({
                key: 'player_up',
                frames: anims.generateFrameNumbers('player', { start: 3, end: 5 }),
                frameRate: 8,
                repeat: -1
            });
            anims.create({
                key: 'player_left',
                frames: anims.generateFrameNumbers('player', { start: 6, end: 8 }),
                frameRate: 8,
                repeat: -1
            });
            anims.create({
                key: 'player_right',
                frames: anims.generateFrameNumbers('player', { start: 9, end: 11 }),
                frameRate: 8,
                repeat: -1
            });

            // Idle frames (first frame of each direction)
            anims.create({ key: 'player_idle_down', frames: [{ key: 'player', frame: 0 }] });
            anims.create({ key: 'player_idle_up', frames: [{ key: 'player', frame: 3 }] });
            anims.create({ key: 'player_idle_left', frames: [{ key: 'player', frame: 6 }] });
            anims.create({ key: 'player_idle_right', frames: [{ key: 'player', frame: 9 }] });
        }
    }

    /**
     * Update — call every frame
     */
    update() {
        if (!this.sprite || !this.sprite.body) return;

        const body = this.sprite.body;
        body.setVelocity(0);

        let moving = false;

        // WASD movement
        if (this.cursors.left.isDown) {
            body.setVelocityX(-this.speed);
            this.direction = 'left';
            moving = true;
        } else if (this.cursors.right.isDown) {
            body.setVelocityX(this.speed);
            this.direction = 'right';
            moving = true;
        }

        if (this.cursors.up.isDown) {
            body.setVelocityY(-this.speed);
            this.direction = 'up';
            moving = true;
        } else if (this.cursors.down.isDown) {
            body.setVelocityY(this.speed);
            this.direction = 'down';
            moving = true;
        }

        // Normalize diagonal movement
        if (body.velocity.x !== 0 && body.velocity.y !== 0) {
            body.velocity.normalize().scale(this.speed);
        }

        // Play animations
        if (moving) {
            this.sprite.anims.play(`player_${this.direction}`, true);
            this.isMoving = true;
        } else {
            this.sprite.anims.play(`player_idle_${this.direction}`, true);
            this.isMoving = false;
        }

        // Handle E key (interact)
        if (this.cursors.interact.isDown && !this._interactPressed && this.interactEnabled) {
            this._interactPressed = true;
            if (this.onInteract) this.onInteract();
        }
        if (this.cursors.interact.isUp) this._interactPressed = false;

        // Handle N key (notebook)
        if (this.cursors.notebook.isDown && !this._notebookPressed) {
            this._notebookPressed = true;
            if (this.onNotebook) this.onNotebook();
        }
        if (this.cursors.notebook.isUp) this._notebookPressed = false;
    }

    /**
     * Disable player movement (during dialogs, etc.)
     */
    freeze() {
        if (this.sprite && this.sprite.body) {
            this.sprite.body.setVelocity(0);
        }
        this.interactEnabled = false;
    }

    /**
     * Re-enable player movement
     */
    unfreeze() {
        this.interactEnabled = true;
    }

    /**
     * Get player position
     */
    getPosition() {
        return { x: this.sprite.x, y: this.sprite.y };
    }

    /**
     * Destroy the player
     */
    destroy() {
        if (this.sprite) this.sprite.destroy();
    }
}
