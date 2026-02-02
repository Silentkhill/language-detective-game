/**
 * Touch Controls System
 * Virtual joystick and action buttons for mobile/tablet devices.
 * Only renders on touch-capable devices.
 */

class TouchControls {
    constructor() {
        this.isTouchDevice = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
        this.movement = { x: 0, y: 0 };
        this.onInteract = null;
        this.onNotebook = null;
        this.onPractice = null;

        // Joystick state
        this._joystickActive = false;
        this._joystickOrigin = { x: 0, y: 0 };
        this._joystickThumb = null;
        this._joystickOuter = null;
        this._maxRadius = 45;

        if (this.isTouchDevice) {
            this._createUI();
        }
    }

    getMovement() {
        return this.movement;
    }

    _createUI() {
        // Container
        this.container = document.createElement('div');
        this.container.id = 'touch-controls';
        this.container.style.cssText = `
            position: fixed; top: 0; left: 0; width: 100%; height: 100%;
            pointer-events: none; z-index: 300;
        `;

        // ===== Virtual Joystick =====
        const joystickArea = document.createElement('div');
        joystickArea.style.cssText = `
            position: absolute; bottom: 30px; left: 30px;
            width: 120px; height: 120px; pointer-events: auto;
        `;

        this._joystickOuter = document.createElement('div');
        this._joystickOuter.style.cssText = `
            width: 120px; height: 120px; border-radius: 50%;
            background: rgba(26, 26, 46, 0.6);
            border: 2px solid rgba(255, 255, 255, 0.2);
            position: relative;
        `;

        this._joystickThumb = document.createElement('div');
        this._joystickThumb.style.cssText = `
            width: 50px; height: 50px; border-radius: 50%;
            background: rgba(244, 162, 97, 0.7);
            border: 2px solid rgba(244, 162, 97, 0.9);
            position: absolute; top: 50%; left: 50%;
            transform: translate(-50%, -50%);
            transition: none;
        `;

        this._joystickOuter.appendChild(this._joystickThumb);
        joystickArea.appendChild(this._joystickOuter);

        // Joystick touch events
        joystickArea.addEventListener('touchstart', (e) => this._onJoystickStart(e), { passive: false });
        joystickArea.addEventListener('touchmove', (e) => this._onJoystickMove(e), { passive: false });
        joystickArea.addEventListener('touchend', () => this._onJoystickEnd());
        joystickArea.addEventListener('touchcancel', () => this._onJoystickEnd());

        // ===== Action Buttons =====
        const buttonArea = document.createElement('div');
        buttonArea.style.cssText = `
            position: absolute; bottom: 40px; right: 30px;
            display: flex; flex-direction: column; gap: 12px;
            pointer-events: auto;
        `;

        const buttons = [
            { label: 'E', color: '#f4a261', action: () => this.onInteract?.() },
            { label: 'N', color: '#e9c46a', action: () => this.onNotebook?.() },
            { label: 'P', color: '#2a9d8f', action: () => this.onPractice?.() }
        ];

        buttons.forEach(btn => {
            const el = document.createElement('button');
            el.textContent = btn.label;
            el.style.cssText = `
                width: 50px; height: 50px; border-radius: 50%;
                background: rgba(26, 26, 46, 0.7);
                border: 2px solid ${btn.color};
                color: ${btn.color}; font-family: 'Courier New', monospace;
                font-size: 18px; font-weight: bold;
                cursor: pointer; -webkit-tap-highlight-color: transparent;
            `;
            el.addEventListener('touchstart', (e) => {
                e.preventDefault();
                el.style.background = `rgba(${this._hexToRgb(btn.color)}, 0.3)`;
                btn.action();
            }, { passive: false });
            el.addEventListener('touchend', () => {
                el.style.background = 'rgba(26, 26, 46, 0.7)';
            });
            buttonArea.appendChild(el);
        });

        this.container.appendChild(joystickArea);
        this.container.appendChild(buttonArea);
        document.body.appendChild(this.container);
    }

    _onJoystickStart(e) {
        e.preventDefault();
        this._joystickActive = true;
        const rect = this._joystickOuter.getBoundingClientRect();
        this._joystickOrigin = {
            x: rect.left + rect.width / 2,
            y: rect.top + rect.height / 2
        };
        this._onJoystickMove(e);
    }

    _onJoystickMove(e) {
        if (!this._joystickActive) return;
        e.preventDefault();

        const touch = e.touches[0];
        let dx = touch.clientX - this._joystickOrigin.x;
        let dy = touch.clientY - this._joystickOrigin.y;

        // Clamp to max radius
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist > this._maxRadius) {
            dx = (dx / dist) * this._maxRadius;
            dy = (dy / dist) * this._maxRadius;
        }

        // Move thumb
        this._joystickThumb.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;

        // Normalize to -1..1
        this.movement.x = dx / this._maxRadius;
        this.movement.y = dy / this._maxRadius;

        // Dead zone
        if (Math.abs(this.movement.x) < 0.15) this.movement.x = 0;
        if (Math.abs(this.movement.y) < 0.15) this.movement.y = 0;
    }

    _onJoystickEnd() {
        this._joystickActive = false;
        this.movement.x = 0;
        this.movement.y = 0;
        this._joystickThumb.style.transform = 'translate(-50%, -50%)';
    }

    _hexToRgb(hex) {
        const c = hex.replace('#', '');
        const r = parseInt(c.substring(0, 2), 16);
        const g = parseInt(c.substring(2, 4), 16);
        const b = parseInt(c.substring(4, 6), 16);
        return `${r}, ${g}, ${b}`;
    }

    destroy() {
        if (this.container && this.container.parentNode) {
            this.container.parentNode.removeChild(this.container);
        }
        this.movement = { x: 0, y: 0 };
    }
}

window.touchControls = new TouchControls();
