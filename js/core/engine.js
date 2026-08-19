/* Core Visualization Engine & Utilities — with dynamic theme support */

const engine = {
    canvas: null,
    ctx: null,
    colors: {
        primary: '#000000',
        primaryLight: '#333333',
        secondary: '#666666',
        accent: '#000000',
        success: '#000000',
        danger: '#ff4444',
        textMain: '#111111',
        textMuted: '#666666',
        surface: '#ffffff',
        border: '#eeeeee'
    },

    init(canvasId) {
        this.canvas = document.getElementById(canvasId);
        if (this.canvas) {
            this.ctx = this.canvas.getContext('2d');
            this.updateTheme(); // read CSS variables
            this.resize();
            window.addEventListener('resize', () => this.resize());
        }
    },

    // read current theme from CSS custom properties and update colors
    updateTheme() {
        const root = document.documentElement;
        const style = getComputedStyle(root);
        // map CSS variables to engine.colors
        this.colors.primary = style.getPropertyValue('--primary').trim() || '#000000';
        this.colors.background = style.getPropertyValue('--background').trim() || '#ffffff';
        this.colors.surface = style.getPropertyValue('--surface').trim() || '#ffffff';
        this.colors.textMain = style.getPropertyValue('--text-main').trim() || '#111111';
        this.colors.textMuted = style.getPropertyValue('--text-muted').trim() || '#666666';
        this.colors.border = style.getPropertyValue('--border').trim() || '#eeeeee';
        this.colors.borderHover = style.getPropertyValue('--border-hover').trim() || '#dddddd';
        // accent = primary for consistency
        this.colors.accent = this.colors.primary;
        this.colors.success = this.colors.primary;
        // danger stays as fallback
        if (!this.colors.danger) this.colors.danger = '#ff4444';
    },

    resize() {
        if (!this.canvas) return;
        const rect = this.canvas.parentElement.getBoundingClientRect();
        const dpr = window.devicePixelRatio || 1;
        this.canvas.width = rect.width * dpr;
        this.canvas.height = rect.height * dpr;
        this.ctx.scale(dpr, dpr);
        this.canvas.style.width = `${rect.width}px`;
        this.canvas.style.height = `${rect.height}px`;
    },

    clear() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    },

    // UI Drawing Helpers
    drawRect(x, y, w, h, options = {}) {
        const { fill = this.colors.surface, stroke = this.colors.border, radius = 4, lineWidth = 1, shadow = false } = options;
        
        if (shadow) {
            this.ctx.shadowColor = 'rgba(0,0,0,0.05)';
            this.ctx.shadowBlur = 4;
            this.ctx.shadowOffsetY = 2;
        }

        this.ctx.beginPath();
        this.ctx.moveTo(x + radius, y);
        this.ctx.arcTo(x + w, y, x + w, y + h, radius);
        this.ctx.arcTo(x + w, y + h, x, y + h, radius);
        this.ctx.arcTo(x, y + h, x, y, radius);
        this.ctx.arcTo(x, y, x + w, y, radius);
        this.ctx.closePath();

        this.ctx.fillStyle = fill;
        this.ctx.fill();
        this.ctx.strokeStyle = stroke;
        this.ctx.lineWidth = lineWidth;
        this.ctx.stroke();

        if (shadow) {
            this.ctx.shadowColor = 'transparent';
        }
    },

    drawCircle(x, y, r, options = {}) {
        const { fill = this.colors.surface, stroke = this.colors.border, lineWidth = 2 } = options;
        this.ctx.beginPath();
        this.ctx.arc(x, y, r, 0, Math.PI * 2);
        this.ctx.fillStyle = fill;
        this.ctx.fill();
        this.ctx.strokeStyle = stroke;
        this.ctx.lineWidth = lineWidth;
        this.ctx.stroke();
    },

    drawText(text, x, y, options = {}) {
        const { 
            size = '14px', 
            font = 'Outfit', 
            color = this.colors.textMain, 
            align = 'center', 
            baseline = 'middle',
            weight = 'normal'
        } = options;
        
        this.ctx.font = `${weight} ${size} ${font}`;
        this.ctx.fillStyle = color;
        this.ctx.textAlign = align;
        this.ctx.textBaseline = baseline;
        this.ctx.fillText(text, x, y);
    },

    drawArrow(fromX, fromY, toX, toY, options = {}) {
        const { color = this.colors.border, lineWidth = 2, headSize = 10, offset = 0 } = options;
        
        const angle = Math.atan2(toY - fromY, toX - fromX);
        const startX = fromX + Math.cos(angle) * offset;
        const startY = fromY + Math.sin(angle) * offset;
        const endX = toX - Math.cos(angle) * offset;
        const endY = toY - Math.sin(angle) * offset;

        this.ctx.beginPath();
        this.ctx.moveTo(startX, startY);
        this.ctx.lineTo(endX, endY);
        this.ctx.strokeStyle = color;
        this.ctx.lineWidth = lineWidth;
        this.ctx.stroke();

        this.ctx.beginPath();
        this.ctx.moveTo(endX, endY);
        this.ctx.lineTo(endX - headSize * Math.cos(angle - Math.PI / 6), endY - headSize * Math.sin(angle - Math.PI / 6));
        this.ctx.lineTo(endX - headSize * Math.cos(angle + Math.PI / 6), endY - headSize * Math.sin(angle + Math.PI / 6));
        this.ctx.closePath();
        this.ctx.fillStyle = color;
        this.ctx.fill();
    },

    drawCurvedArrow(fromX, fromY, toX, toY, controlX, controlY, options = {}) {
        const { color = this.colors.border, lineWidth = 2, headSize = 10 } = options;
        
        this.ctx.beginPath();
        this.ctx.moveTo(fromX, fromY);
        this.ctx.quadraticCurveTo(controlX, controlY, toX, toY);
        this.ctx.strokeStyle = color;
        this.ctx.lineWidth = lineWidth;
        this.ctx.stroke();

        // arrow head at the end (toX, toY)
        const angle = Math.atan2(toY - controlY, toX - controlX);
        
        this.ctx.beginPath();
        this.ctx.moveTo(toX, toY);
        this.ctx.lineTo(toX - headSize * Math.cos(angle - Math.PI / 6), toY - headSize * Math.sin(angle - Math.PI / 6));
        this.ctx.lineTo(toX - headSize * Math.cos(angle + Math.PI / 6), toY - headSize * Math.sin(angle + Math.PI / 6));
        this.ctx.closePath();
        this.ctx.fillStyle = color;
        this.ctx.fill();
    },

    // Notification system with type support
    toast(message, type = 'info') {
        const toast = document.getElementById('toast');
        const toastMsg = document.getElementById('toastMessage');
        if (!toast || !toastMsg) return;
        
        toastMsg.innerText = message;
        // reset classes
        toast.className = 'toast';
        if (type === 'error') toast.classList.add('error');
        else if (type === 'success') toast.classList.add('success');
        else toast.classList.add('info');
        
        toast.style.display = 'block';
        setTimeout(() => toast.classList.add('show'), 10);
        
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.style.display = 'none', 400);
        }, 3000);
    },

    shakeCanvas() {
        const container = this.canvas.parentElement;
        if (container) {
            container.classList.remove('shake');
            void container.offsetWidth;
            container.classList.add('shake');
        }
    },

    // Animation State Machine
    animation: {
        states: [],
        currentIndex: -1,
        isPlaying: false,
        delay: 800,
        lastTime: 0,
        onStateChange: null,

        init(initialState, onStateChangeCallback) {
            this.states = [JSON.parse(JSON.stringify(initialState))];
            this.currentIndex = 0;
            this.onStateChange = onStateChangeCallback;
            this.isPlaying = false;
            this.applyCurrentState();
        },

        addState(state) {
            if (this.currentIndex < this.states.length - 1) {
                this.states = this.states.slice(0, this.currentIndex + 1);
            }
            this.states.push(JSON.parse(JSON.stringify(state)));
            if (!this.isPlaying) {
                this.currentIndex = this.states.length - 1;
                this.applyCurrentState();
            }
        },

        play() {
            if (this.currentIndex >= this.states.length - 1) {
                this.currentIndex = 0;
            }
            this.isPlaying = true;
            this.lastTime = performance.now();
        },

        pause() {
            this.isPlaying = false;
        },

        stepForward() {
            this.pause();
            if (this.currentIndex < this.states.length - 1) {
                this.currentIndex++;
                this.applyCurrentState();
            }
        },

        stepBackward() {
            this.pause();
            if (this.currentIndex > 0) {
                this.currentIndex--;
                this.applyCurrentState();
            }
        },

        update(timestamp) {
            if (!this.isPlaying) return;
            if (timestamp - this.lastTime >= this.delay) {
                if (this.currentIndex < this.states.length - 1) {
                    this.currentIndex++;
                    this.applyCurrentState();
                    this.lastTime = timestamp;
                } else {
                    this.isPlaying = false;
                }
            }
        },

        applyCurrentState() {
            if (this.onStateChange && this.states[this.currentIndex]) {
                this.onStateChange(this.states[this.currentIndex]);
            }
        }
    }
};

window.engine = engine;