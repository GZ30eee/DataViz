/* Core Visualization Engine & Utilities */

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
            this.resize();
            window.addEventListener('resize', () => this.resize());
        }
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
        
        // Calculate shortened points if offset is specified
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

        // Draw Arrow Head
        this.ctx.beginPath();
        this.ctx.moveTo(endX, endY);
        this.ctx.lineTo(endX - headSize * Math.cos(angle - Math.PI / 6), endY - headSize * Math.sin(angle - Math.PI / 6));
        this.ctx.lineTo(endX - headSize * Math.cos(angle + Math.PI / 6), endY - headSize * Math.sin(angle + Math.PI / 6));
        this.ctx.closePath();
        this.ctx.fillStyle = color;
        this.ctx.fill();
    },

    // Notification system
    toast(message, type = 'info') {
        const toast = document.getElementById('toast');
        const toastMsg = document.getElementById('toastMessage');
        if (!toast || !toastMsg) return;
        
        toastMsg.innerText = message;
        toast.style.display = 'block';
        setTimeout(() => toast.classList.add('show'), 10);
        
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.style.display = 'none', 400);
        }, 3000);
    }
};

window.engine = engine;
