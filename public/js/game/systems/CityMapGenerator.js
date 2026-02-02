/**
 * City Map Generator
 * Creates rich procedural city maps with unique landmarks,
 * buildings, paths, collision zones, and decorative elements.
 */

class CityMapGenerator {
    /**
     * Generate a full city map for a Phaser scene
     * @param {Phaser.Scene} scene - The active scene
     * @param {string} cityKey - City identifier
     * @param {object} cityData - City data from CITIES
     * @returns {{ colliders: Phaser.Physics.Arcade.StaticGroup, landmarks: array }}
     */
    static generate(scene, cityKey, cityData) {
        const W = 800;
        const H = 600;
        const T = 32; // tile size

        // Create static group for collision
        const colliders = scene.physics.add.staticGroup();
        const landmarks = [];

        // 1. Ground tiles
        CityMapGenerator._drawGround(scene, cityKey, W, H, T);

        // 2. Paths
        CityMapGenerator._drawPaths(scene, cityKey, W, H, T);

        // 3. City-specific landmark
        const landmark = CityMapGenerator._drawLandmark(scene, cityKey, W, H);
        if (landmark) landmarks.push(landmark);

        // 4. Buildings with collision
        CityMapGenerator._drawBuildings(scene, cityKey, W, H, colliders);

        // 5. Decorations (trees, benches, lamps)
        CityMapGenerator._drawDecorations(scene, cityKey, W, H);

        // 6. Border walls (prevent walking off map)
        CityMapGenerator._drawBorderWalls(scene, W, H, colliders);

        return { colliders, landmarks };
    }

    // ===== Ground =====
    static _drawGround(scene, cityKey, W, H, T) {
        const tileKey = `tile_${cityKey}`;
        for (let x = 0; x < W; x += T) {
            for (let y = 0; y < H; y += T) {
                scene.add.image(x + T / 2, y + T / 2, tileKey).setDepth(0);
            }
        }
    }

    // ===== Paths =====
    static _drawPaths(scene, cityKey, W, H, T) {
        const g = scene.add.graphics().setDepth(1);
        const pathColor = 0xC4A882;
        const configs = {
            paris:       { style: 'cross', color: 0xD4C4A2 },
            tokyo:       { style: 'grid',  color: 0xAAAAAA },
            mexico_city: { style: 'cross', color: 0xD4A872 },
            rome:        { style: 'cross', color: 0xBBA882 },
            cairo:       { style: 'wide',  color: 0xE8D8A8 },
            sydney:      { style: 'coast', color: 0xE8D8B8 },
            berlin:      { style: 'grid',  color: 0x999999 },
            seoul:       { style: 'grid',  color: 0xBBBBBB },
            lisbon:      { style: 'cross', color: 0xD4B892 },
            mumbai:      { style: 'wide',  color: 0xCCB888 },
            beijing:     { style: 'grid',  color: 0xBBAA88 },
            moscow:      { style: 'cross', color: 0xAA9988 }
        };

        const cfg = configs[cityKey] || { style: 'cross', color: pathColor };
        g.fillStyle(cfg.color, 1);

        if (cfg.style === 'cross' || cfg.style === 'wide') {
            const pw = cfg.style === 'wide' ? T * 3 : T * 2;
            // Horizontal
            g.fillRect(0, H / 2 - pw / 2, W, pw);
            // Vertical
            g.fillRect(W / 2 - pw / 2, 0, pw, H);
        } else if (cfg.style === 'grid') {
            const pw = T * 2;
            g.fillRect(0, H / 3 - pw / 2, W, pw);
            g.fillRect(0, 2 * H / 3 - pw / 2, W, pw);
            g.fillRect(W / 3 - pw / 2, 0, pw, H);
            g.fillRect(2 * W / 3 - pw / 2, 0, pw, H);
        } else if (cfg.style === 'coast') {
            const pw = T * 2;
            g.fillRect(0, H / 2 - pw / 2, W, pw);
            g.fillRect(W / 2 - pw / 2, 0, pw, H);
            // Water on right
            g.fillStyle(0x3388AA, 0.4);
            g.fillRect(W - 100, 0, 100, H);
        }

        // Path edge lines
        g.lineStyle(1, 0x000000, 0.1);
    }

    // ===== Landmarks =====
    static _drawLandmark(scene, cityKey, W, H) {
        const g = scene.add.graphics().setDepth(3);
        const cx = W / 2;
        let info = { name: '', x: cx, y: 100 };

        switch (cityKey) {
            case 'paris':
                info.name = 'Eiffel Tower';
                info.x = cx; info.y = 100;
                // Base
                g.fillStyle(0x555555);
                g.fillRect(cx - 30, 120, 12, 40);
                g.fillRect(cx + 18, 120, 12, 40);
                // Mid section
                g.fillRect(cx - 22, 90, 44, 8);
                g.fillRect(cx - 18, 60, 36, 30);
                // Top section
                g.fillRect(cx - 10, 30, 20, 30);
                // Antenna
                g.fillRect(cx - 2, 10, 4, 20);
                // Cross beams
                g.lineStyle(2, 0x666666);
                g.lineBetween(cx - 30, 130, cx + 30, 130);
                g.lineBetween(cx - 22, 98, cx + 22, 98);
                // Label
                scene.add.text(cx, 170, 'Tour Eiffel', {
                    fontSize: '9px', fontFamily: 'Courier New',
                    color: '#8a8a9a', stroke: '#000', strokeThickness: 2
                }).setOrigin(0.5).setDepth(4);
                break;

            case 'tokyo':
                info.name = 'Torii Gate';
                info.x = cx; info.y = 80;
                // Posts
                g.fillStyle(0xCC2222);
                g.fillRect(cx - 40, 60, 8, 80);
                g.fillRect(cx + 32, 60, 8, 80);
                // Top beam
                g.fillRect(cx - 48, 55, 96, 8);
                // Second beam
                g.fillRect(cx - 44, 72, 88, 6);
                scene.add.text(cx, 150, '鳥居', {
                    fontSize: '10px', fontFamily: 'Courier New',
                    color: '#CC4444', stroke: '#000', strokeThickness: 2
                }).setOrigin(0.5).setDepth(4);
                break;

            case 'mexico_city':
                info.name = 'Aztec Pyramid';
                info.x = cx; info.y = 90;
                g.fillStyle(0xAA8844);
                // Pyramid layers
                g.fillRect(cx - 50, 130, 100, 15);
                g.fillRect(cx - 40, 115, 80, 15);
                g.fillRect(cx - 30, 100, 60, 15);
                g.fillRect(cx - 20, 85, 40, 15);
                g.fillRect(cx - 10, 75, 20, 10);
                // Steps
                g.fillStyle(0x887744);
                g.fillRect(cx - 5, 75, 10, 70);
                scene.add.text(cx, 155, 'Templo Mayor', {
                    fontSize: '9px', fontFamily: 'Courier New',
                    color: '#AA8844', stroke: '#000', strokeThickness: 2
                }).setOrigin(0.5).setDepth(4);
                break;

            case 'rome':
                info.name = 'Colosseum';
                info.x = cx; info.y = 90;
                g.fillStyle(0xBB9966);
                // Oval shape approximation
                g.fillRect(cx - 50, 80, 100, 60);
                // Arches
                g.fillStyle(0x1a1a2e);
                for (let i = 0; i < 5; i++) {
                    g.fillRect(cx - 42 + i * 20, 88, 10, 16);
                }
                for (let i = 0; i < 4; i++) {
                    g.fillRect(cx - 32 + i * 20, 110, 10, 16);
                }
                // Top rim
                g.fillStyle(0xCCAA77);
                g.fillRect(cx - 52, 76, 104, 6);
                scene.add.text(cx, 150, 'Colosseo', {
                    fontSize: '9px', fontFamily: 'Courier New',
                    color: '#BB9966', stroke: '#000', strokeThickness: 2
                }).setOrigin(0.5).setDepth(4);
                break;

            case 'cairo':
                info.name = 'Pyramids';
                info.x = cx - 40; info.y = 80;
                // Large pyramid
                g.fillStyle(0xDDCC88);
                g.beginPath();
                g.moveTo(cx - 40, 140);
                g.lineTo(cx - 90, 140);
                g.lineTo(cx - 40, 60);
                g.lineTo(cx + 10, 140);
                g.closePath();
                g.fillPath();
                // Small pyramid
                g.beginPath();
                g.moveTo(cx + 30, 140);
                g.lineTo(cx + 0, 140);
                g.lineTo(cx + 30, 90);
                g.lineTo(cx + 60, 140);
                g.closePath();
                g.fillPath();
                // Shadow
                g.fillStyle(0xCCBB77);
                g.beginPath();
                g.moveTo(cx - 40, 60);
                g.lineTo(cx + 10, 140);
                g.lineTo(cx - 40, 140);
                g.closePath();
                g.fillPath();
                scene.add.text(cx - 15, 150, 'Great Pyramids', {
                    fontSize: '9px', fontFamily: 'Courier New',
                    color: '#DDCC88', stroke: '#000', strokeThickness: 2
                }).setOrigin(0.5).setDepth(4);
                break;

            case 'sydney':
                info.name = 'Opera House';
                info.x = cx; info.y = 90;
                // Sails
                g.fillStyle(0xEEEEEE);
                g.beginPath();
                g.moveTo(cx - 30, 130);
                g.lineTo(cx - 20, 70);
                g.lineTo(cx - 5, 130);
                g.closePath();
                g.fillPath();
                g.beginPath();
                g.moveTo(cx - 5, 130);
                g.lineTo(cx + 5, 65);
                g.lineTo(cx + 20, 130);
                g.closePath();
                g.fillPath();
                g.beginPath();
                g.moveTo(cx + 15, 130);
                g.lineTo(cx + 30, 80);
                g.lineTo(cx + 40, 130);
                g.closePath();
                g.fillPath();
                // Base
                g.fillStyle(0xCCCCCC);
                g.fillRect(cx - 40, 128, 90, 12);
                // Water
                g.fillStyle(0x3388BB, 0.3);
                g.fillRect(cx - 60, 140, 130, 15);
                scene.add.text(cx, 165, 'Opera House', {
                    fontSize: '9px', fontFamily: 'Courier New',
                    color: '#CCCCCC', stroke: '#000', strokeThickness: 2
                }).setOrigin(0.5).setDepth(4);
                break;

            case 'berlin':
                info.name = 'Brandenburg Gate';
                info.x = cx; info.y = 90;
                g.fillStyle(0xBBAA88);
                // Columns
                for (let i = 0; i < 6; i++) {
                    g.fillRect(cx - 40 + i * 16, 80, 8, 60);
                }
                // Top beam
                g.fillRect(cx - 44, 72, 88, 10);
                // Pediment (triangle)
                g.beginPath();
                g.moveTo(cx - 44, 72);
                g.lineTo(cx, 52);
                g.lineTo(cx + 44, 72);
                g.closePath();
                g.fillPath();
                // Quadriga on top
                g.fillStyle(0xDDCC44);
                g.fillRect(cx - 8, 46, 16, 8);
                scene.add.text(cx, 150, 'Brandenburger Tor', {
                    fontSize: '9px', fontFamily: 'Courier New',
                    color: '#BBAA88', stroke: '#000', strokeThickness: 2
                }).setOrigin(0.5).setDepth(4);
                break;

            case 'seoul':
                info.name = 'Gyeongbokgung';
                info.x = cx; info.y = 85;
                // Palace base
                g.fillStyle(0x8B6914);
                g.fillRect(cx - 50, 110, 100, 30);
                // Roof layers
                g.fillStyle(0x336633);
                g.fillRect(cx - 55, 100, 110, 12);
                g.fillRect(cx - 45, 88, 90, 12);
                // Roof peak
                g.fillStyle(0x224422);
                g.beginPath();
                g.moveTo(cx - 45, 88);
                g.lineTo(cx, 68);
                g.lineTo(cx + 45, 88);
                g.closePath();
                g.fillPath();
                // Pillars
                g.fillStyle(0xCC3333);
                for (let i = 0; i < 4; i++) {
                    g.fillRect(cx - 38 + i * 24, 112, 6, 26);
                }
                scene.add.text(cx, 150, '경복궁', {
                    fontSize: '10px', fontFamily: 'Courier New',
                    color: '#8B6914', stroke: '#000', strokeThickness: 2
                }).setOrigin(0.5).setDepth(4);
                break;

            case 'lisbon':
                info.name = 'Belém Tower';
                info.x = cx; info.y = 85;
                g.fillStyle(0xDDCC99);
                // Tower body
                g.fillRect(cx - 15, 60, 30, 80);
                // Battlements
                for (let i = 0; i < 4; i++) {
                    g.fillRect(cx - 18 + i * 10, 52, 8, 10);
                }
                // Base platform
                g.fillRect(cx - 35, 120, 70, 20);
                // Water
                g.fillStyle(0x3388BB, 0.3);
                g.fillRect(cx - 50, 140, 100, 15);
                scene.add.text(cx, 165, 'Torre de Belém', {
                    fontSize: '9px', fontFamily: 'Courier New',
                    color: '#DDCC99', stroke: '#000', strokeThickness: 2
                }).setOrigin(0.5).setDepth(4);
                break;

            case 'mumbai':
                info.name = 'Gateway of India';
                info.x = cx; info.y = 85;
                g.fillStyle(0xCCBB88);
                // Main arch
                g.fillRect(cx - 35, 70, 14, 70);
                g.fillRect(cx + 21, 70, 14, 70);
                // Top
                g.fillRect(cx - 40, 62, 80, 10);
                // Central arch
                g.fillStyle(0x1a1a2e);
                g.fillRect(cx - 18, 90, 36, 50);
                // Dome
                g.fillStyle(0xCCBB88);
                g.beginPath();
                g.arc(cx, 62, 20, Math.PI, 0);
                g.fillPath();
                scene.add.text(cx, 150, 'Gateway of India', {
                    fontSize: '9px', fontFamily: 'Courier New',
                    color: '#CCBB88', stroke: '#000', strokeThickness: 2
                }).setOrigin(0.5).setDepth(4);
                break;

            case 'beijing':
                info.name = 'Temple of Heaven';
                info.x = cx; info.y = 80;
                // Circular base
                g.fillStyle(0xEEEEEE);
                g.fillRect(cx - 40, 120, 80, 20);
                // Building
                g.fillStyle(0x2244AA);
                g.fillRect(cx - 30, 95, 60, 25);
                // Roof tiers
                g.fillRect(cx - 35, 85, 70, 12);
                g.fillRect(cx - 25, 75, 50, 10);
                // Dome top
                g.beginPath();
                g.arc(cx, 75, 15, Math.PI, 0);
                g.fillPath();
                // Finial
                g.fillStyle(0xDDCC44);
                g.fillRect(cx - 2, 55, 4, 12);
                scene.add.text(cx, 150, '天坛', {
                    fontSize: '10px', fontFamily: 'Courier New',
                    color: '#2244AA', stroke: '#000', strokeThickness: 2
                }).setOrigin(0.5).setDepth(4);
                break;

            case 'moscow':
                info.name = "St. Basil's";
                info.x = cx; info.y = 80;
                // Main body
                g.fillStyle(0xCC4444);
                g.fillRect(cx - 25, 90, 50, 50);
                // Onion domes
                const domeColors = [0xCC2222, 0x2255AA, 0x22AA44, 0xDDCC22];
                const domeX = [-25, -8, 8, 25];
                domeColors.forEach((color, i) => {
                    g.fillStyle(color);
                    g.beginPath();
                    g.arc(cx + domeX[i], 82, 10, Math.PI, 0);
                    g.fillPath();
                    g.fillRect(cx + domeX[i] - 2, 65, 4, 17);
                    // Cross on top
                    g.fillStyle(0xDDCC44);
                    g.fillRect(cx + domeX[i] - 1, 60, 2, 8);
                    g.fillRect(cx + domeX[i] - 3, 63, 6, 2);
                });
                // Central tower
                g.fillStyle(0xEEEEEE);
                g.fillRect(cx - 3, 50, 6, 40);
                g.fillStyle(0xDDCC44);
                g.beginPath();
                g.arc(cx, 50, 6, Math.PI, 0);
                g.fillPath();
                scene.add.text(cx, 150, "Собор", {
                    fontSize: '10px', fontFamily: 'Courier New',
                    color: '#CC4444', stroke: '#000', strokeThickness: 2
                }).setOrigin(0.5).setDepth(4);
                break;

            default:
                // Generic landmark - fountain
                info.name = 'Town Square';
                g.fillStyle(0x6688AA);
                g.fillCircle(cx, 110, 25);
                g.fillStyle(0x88AACC);
                g.fillCircle(cx, 110, 18);
                g.fillStyle(0x6688AA);
                g.fillRect(cx - 3, 85, 6, 25);
                scene.add.text(cx, 145, 'Town Square', {
                    fontSize: '9px', fontFamily: 'Courier New',
                    color: '#6688AA', stroke: '#000', strokeThickness: 2
                }).setOrigin(0.5).setDepth(4);
        }

        return info;
    }

    // ===== Buildings =====
    static _drawBuildings(scene, cityKey, W, H, colliders) {
        const layouts = {
            paris: [
                { x: 80, y: 80, w: 80, h: 50, color: 0x887766, roof: 0x4444AA },
                { x: 650, y: 80, w: 70, h: 60, color: 0x887766, roof: 0x4444AA },
                { x: 80, y: 420, w: 90, h: 55, color: 0x998877, roof: 0x4444AA },
                { x: 650, y: 440, w: 80, h: 50, color: 0x887766, roof: 0x4444AA },
            ],
            tokyo: [
                { x: 70, y: 70, w: 70, h: 70, color: 0x888899, roof: 0x666677 },
                { x: 660, y: 70, w: 60, h: 80, color: 0x889988, roof: 0x667766 },
                { x: 70, y: 430, w: 80, h: 60, color: 0x998888, roof: 0x776666 },
                { x: 660, y: 440, w: 70, h: 50, color: 0x888899, roof: 0x666677 },
            ],
            default: [
                { x: 80, y: 80, w: 75, h: 55, color: 0x887766, roof: 0x664433 },
                { x: 650, y: 80, w: 70, h: 60, color: 0x887766, roof: 0x664433 },
                { x: 80, y: 430, w: 85, h: 50, color: 0x887766, roof: 0x664433 },
                { x: 650, y: 440, w: 75, h: 55, color: 0x887766, roof: 0x664433 },
            ]
        };

        const buildings = layouts[cityKey] || layouts.default;
        const g = scene.add.graphics().setDepth(5);

        buildings.forEach(b => {
            // Building body
            g.fillStyle(b.color);
            g.fillRect(b.x - b.w / 2, b.y - b.h / 2, b.w, b.h);

            // Roof
            g.fillStyle(b.roof);
            g.fillRect(b.x - b.w / 2 - 4, b.y - b.h / 2 - 6, b.w + 8, 8);

            // Windows
            g.fillStyle(0xFFEE88, 0.6);
            const cols = Math.floor(b.w / 20);
            const rows = Math.floor(b.h / 20);
            for (let r = 0; r < rows; r++) {
                for (let c = 0; c < cols; c++) {
                    const wx = b.x - b.w / 2 + 10 + c * 20;
                    const wy = b.y - b.h / 2 + 10 + r * 20;
                    g.fillRect(wx, wy, 8, 8);
                }
            }

            // Door
            g.fillStyle(0x553322);
            g.fillRect(b.x - 5, b.y + b.h / 2 - 14, 10, 14);

            // Add collision
            const collider = scene.add.rectangle(
                b.x, b.y, b.w + 4, b.h + 4
            ).setVisible(false);
            scene.physics.add.existing(collider, true);
            colliders.add(collider);
        });
    }

    // ===== Decorations =====
    static _drawDecorations(scene, cityKey, W, H) {
        const g = scene.add.graphics().setDepth(2);

        // Trees
        const treePositions = [
            { x: 180, y: 180 }, { x: 600, y: 180 },
            { x: 180, y: 470 }, { x: 600, y: 470 },
            { x: 300, y: 380 }, { x: 500, y: 380 },
        ];

        treePositions.forEach(pos => {
            // Trunk
            g.fillStyle(0x664422);
            g.fillRect(pos.x - 3, pos.y, 6, 12);
            // Canopy
            g.fillStyle(0x337733);
            g.fillCircle(pos.x, pos.y - 4, 12);
            g.fillStyle(0x448844);
            g.fillCircle(pos.x - 4, pos.y - 2, 8);
            g.fillCircle(pos.x + 5, pos.y - 1, 9);
        });

        // Street lamps
        const lampPositions = [
            { x: 250, y: 290 }, { x: 550, y: 290 },
            { x: 400, y: 200 }, { x: 400, y: 450 }
        ];

        lampPositions.forEach(pos => {
            g.fillStyle(0x444444);
            g.fillRect(pos.x - 1, pos.y, 2, 16);
            g.fillStyle(0xFFDD44, 0.8);
            g.fillCircle(pos.x, pos.y - 2, 4);
        });

        // City-specific extras
        if (cityKey === 'paris') {
            // Cafe tables
            g.fillStyle(0x884422);
            g.fillCircle(250, 350, 8);
            g.fillCircle(270, 340, 8);
            g.fillStyle(0x553311);
            g.fillRect(246, 350, 8, 8);
            g.fillRect(266, 340, 8, 8);
        } else if (cityKey === 'tokyo') {
            // Vending machine
            g.fillStyle(0xCC3333);
            g.fillRect(250, 340, 16, 24);
            g.fillStyle(0xFFFFFF, 0.5);
            g.fillRect(253, 343, 10, 8);
        } else if (cityKey === 'cairo') {
            // Market stall canopies
            g.fillStyle(0xCC6633, 0.6);
            g.fillRect(230, 340, 40, 5);
            g.fillRect(540, 340, 40, 5);
        } else if (cityKey === 'sydney') {
            // Beach umbrellas
            g.fillStyle(0xCC4444);
            g.fillCircle(680, 350, 12);
            g.fillStyle(0x2244CC);
            g.fillCircle(710, 380, 12);
        }
    }

    // ===== Border Walls =====
    static _drawBorderWalls(scene, W, H, colliders) {
        const thickness = 16;
        const walls = [
            { x: W / 2, y: -thickness / 2, w: W, h: thickness },         // Top
            { x: W / 2, y: H + thickness / 2, w: W, h: thickness },      // Bottom
            { x: -thickness / 2, y: H / 2, w: thickness, h: H },         // Left
            { x: W + thickness / 2, y: H / 2, w: thickness, h: H }       // Right
        ];

        walls.forEach(wall => {
            const rect = scene.add.rectangle(wall.x, wall.y, wall.w, wall.h)
                .setVisible(false);
            scene.physics.add.existing(rect, true);
            colliders.add(rect);
        });
    }
}
