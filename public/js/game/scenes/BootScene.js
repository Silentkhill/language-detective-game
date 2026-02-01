/**
 * Boot Scene
 * Loads assets and generates placeholder sprites programmatically.
 * When real art assets are added, replace the generated textures.
 */

class BootScene extends Phaser.Scene {
    constructor() {
        super({ key: 'BootScene' });
    }

    preload() {
        // Show loading bar
        const width = this.cameras.main.width;
        const height = this.cameras.main.height;

        const progressBar = this.add.graphics();
        const progressBox = this.add.graphics();
        progressBox.fillStyle(0x1a1a2e, 0.8);
        progressBox.fillRect(width / 2 - 160, height / 2 - 15, 320, 30);

        const loadingText = this.add.text(width / 2, height / 2 - 40, 'LOADING...', {
            fontSize: '16px',
            fontFamily: 'Courier New',
            color: '#f4a261',
            letterSpacing: 4
        }).setOrigin(0.5);

        this.load.on('progress', (value) => {
            progressBar.clear();
            progressBar.fillStyle(0x2a9d8f, 1);
            progressBar.fillRect(width / 2 - 155, height / 2 - 10, 310 * value, 20);
        });

        this.load.on('complete', () => {
            progressBar.destroy();
            progressBox.destroy();
            loadingText.destroy();
        });

        // We generate sprites programmatically instead of loading image files
        // This means the game is playable immediately without any asset downloads
    }

    create() {
        // Generate all placeholder sprites
        this._generatePlayerSprite();
        this._generateNPCSprite();
        this._generateTileSprites();
        this._generateUISprites();

        // Transition to IntroScene
        this.scene.start('IntroScene');
    }

    /**
     * Generate a 32x32 player sprite sheet (12 frames: 4 directions × 3 walk frames)
     */
    _generatePlayerSprite() {
        const frameW = 32;
        const frameH = 32;
        const cols = 3;  // walk frames per direction
        const rows = 4;  // down, up, left, right

        const canvas = document.createElement('canvas');
        canvas.width = frameW * cols;
        canvas.height = frameH * rows;
        const ctx = canvas.getContext('2d');

        const directions = ['down', 'up', 'left', 'right'];

        for (let row = 0; row < rows; row++) {
            for (let col = 0; col < cols; col++) {
                const x = col * frameW;
                const y = row * frameH;
                this._drawCharacter(ctx, x, y, frameW, frameH, '#3a86ff', '#2b5ea7', col, directions[row]);
            }
        }

        this.textures.addSpriteSheet('player', canvas, {
            frameWidth: frameW,
            frameHeight: frameH
        });
    }

    /**
     * Generate a generic NPC sprite (single frame for now)
     */
    _generateNPCSprite() {
        const frameW = 32;
        const frameH = 32;

        const canvas = document.createElement('canvas');
        canvas.width = frameW;
        canvas.height = frameH;
        const ctx = canvas.getContext('2d');

        this._drawCharacter(ctx, 0, 0, frameW, frameH, '#e63946', '#c1121f', 0, 'down');

        this.textures.addSpriteSheet('npc', canvas, {
            frameWidth: frameW,
            frameHeight: frameH
        });
    }

    /**
     * Draw a simple pixel character
     */
    _drawCharacter(ctx, x, y, w, h, bodyColor, darkColor, frame, direction) {
        const cx = x + w / 2;

        // Leg offset for walk animation
        const legOffset = frame === 1 ? 2 : (frame === 2 ? -2 : 0);

        // Head
        ctx.fillStyle = '#ffd6a5';
        ctx.fillRect(cx - 5, y + 4, 10, 10);

        // Hair
        ctx.fillStyle = darkColor;
        ctx.fillRect(cx - 6, y + 2, 12, 5);

        // Eyes
        ctx.fillStyle = '#1a1a2e';
        if (direction === 'down' || direction === 'left') {
            ctx.fillRect(cx - 3, y + 8, 2, 2);
        }
        if (direction === 'down' || direction === 'right') {
            ctx.fillRect(cx + 1, y + 8, 2, 2);
        }
        if (direction === 'up') {
            // No eyes visible from behind
        }

        // Body
        ctx.fillStyle = bodyColor;
        ctx.fillRect(cx - 6, y + 14, 12, 10);

        // Arms
        ctx.fillStyle = bodyColor;
        ctx.fillRect(cx - 8, y + 15, 3, 7);
        ctx.fillRect(cx + 5, y + 15, 3, 7);

        // Legs
        ctx.fillStyle = '#264653';
        ctx.fillRect(cx - 4 + legOffset, y + 24, 4, 6);
        ctx.fillRect(cx + legOffset * -1, y + 24, 4, 6);

        // Shoes
        ctx.fillStyle = '#1a1a2e';
        ctx.fillRect(cx - 4 + legOffset, y + 29, 4, 2);
        ctx.fillRect(cx + legOffset * -1, y + 29, 4, 2);
    }

    /**
     * Generate tile sprites for city maps
     */
    _generateTileSprites() {
        // Ground tile
        this._generateSolidTile('tile_ground', 0x8B9467, 32);
        // Wall tile
        this._generateSolidTile('tile_wall', 0x555566, 32);
        // Path tile
        this._generateSolidTile('tile_path', 0xC4A882, 32);
        // Water tile
        this._generateSolidTile('tile_water', 0x4488CC, 32);
        // Building tile
        this._generateSolidTile('tile_building', 0x886644, 32);

        // City-specific ground tiles
        for (const [key, city] of Object.entries(CITIES)) {
            this._generateSolidTile(`tile_${key}`, city.tileColor, 32);
        }
    }

    /**
     * Generate a solid color tile with subtle pixel detail
     */
    _generateSolidTile(key, color, size) {
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');

        // Base color
        const r = (color >> 16) & 0xFF;
        const g = (color >> 8) & 0xFF;
        const b = color & 0xFF;

        ctx.fillStyle = `rgb(${r},${g},${b})`;
        ctx.fillRect(0, 0, size, size);

        // Subtle noise for texture
        for (let i = 0; i < 20; i++) {
            const px = Math.floor(Math.random() * size);
            const py = Math.floor(Math.random() * size);
            const variance = Math.floor(Math.random() * 20) - 10;
            ctx.fillStyle = `rgb(${Math.min(255, r + variance)},${Math.min(255, g + variance)},${Math.min(255, b + variance)})`;
            ctx.fillRect(px, py, 2, 2);
        }

        // Border (subtle grid line)
        ctx.strokeStyle = `rgba(0,0,0,0.1)`;
        ctx.strokeRect(0, 0, size, size);

        this.textures.addImage(key, canvas);
    }

    /**
     * Generate UI sprites
     */
    _generateUISprites() {
        // Map pin
        const pinCanvas = document.createElement('canvas');
        pinCanvas.width = 16;
        pinCanvas.height = 20;
        const pinCtx = pinCanvas.getContext('2d');

        pinCtx.fillStyle = '#e63946';
        pinCtx.beginPath();
        pinCtx.arc(8, 8, 6, 0, Math.PI * 2);
        pinCtx.fill();

        pinCtx.fillStyle = '#ffffff';
        pinCtx.beginPath();
        pinCtx.arc(8, 7, 2, 0, Math.PI * 2);
        pinCtx.fill();

        pinCtx.fillStyle = '#e63946';
        pinCtx.beginPath();
        pinCtx.moveTo(4, 12);
        pinCtx.lineTo(8, 19);
        pinCtx.lineTo(12, 12);
        pinCtx.fill();

        this.textures.addImage('map_pin', pinCanvas);

        // Microphone icon
        const micCanvas = document.createElement('canvas');
        micCanvas.width = 24;
        micCanvas.height = 24;
        const micCtx = micCanvas.getContext('2d');

        micCtx.fillStyle = '#e63946';
        micCtx.beginPath();
        micCtx.arc(12, 10, 5, 0, Math.PI * 2);
        micCtx.fill();
        micCtx.fillRect(10, 15, 4, 4);
        micCtx.fillRect(8, 19, 8, 2);

        this.textures.addImage('mic_icon', micCanvas);
    }
}
