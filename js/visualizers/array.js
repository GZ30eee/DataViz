/* Array Visualizer Logic */

const arrayVisualizer = {
    data: [10, 20, 30, 40, 50],
    highlightIndex: -1,
    boxSize: 60,
    gap: 10,
    startX: 100,
    startY: 150,

    init() {
        this.setupButtons();
        this.animate();
    },

    setupButtons() {
        const btnCreate = document.getElementById('btnCreateArray');
        const btnInsert = document.getElementById('btnInsertArray');
        const btnDelete = document.getElementById('btnDeleteArray');
        const btnSearch = document.getElementById('btnSearchArray');
        const btnReset = document.getElementById('btnResetArray');

        if (btnCreate) btnCreate.onclick = () => {
            const val = document.getElementById('arrayVal').value;
            if (val) {
                this.data = val.split(',').map(v => parseInt(v.trim())).filter(v => !isNaN(v));
                this.highlightIndex = -1;
                engine.toast('Created new array');
            }
        };

        if (btnInsert) btnInsert.onclick = () => {
            const index = parseInt(document.getElementById('arrayIndex').value);
            const val = parseInt(document.getElementById('arrayVal').value);
            if (!isNaN(index) && !isNaN(val)) {
                if (index >= 0 && index <= this.data.length) {
                    this.data.splice(index, 0, val);
                    this.highlightIndex = index;
                    engine.toast(`Inserted ${val} at index ${index}`);
                } else {
                    engine.toast('Invalid index', 'error');
                }
            }
        };

        if (btnDelete) btnDelete.onclick = () => {
            const index = parseInt(document.getElementById('arrayIndex').value);
            if (!isNaN(index)) {
                if (index >= 0 && index < this.data.length) {
                    const removed = this.data.splice(index, 1);
                    this.highlightIndex = -1;
                    engine.toast(`Deleted ${removed} at index ${index}`);
                } else {
                    engine.toast('Invalid index', 'error');
                }
            }
        };

        if (btnSearch) btnSearch.onclick = () => {
            const val = parseInt(document.getElementById('arrayVal').value);
            if (!isNaN(val)) {
                const index = this.data.indexOf(val);
                if (index !== -1) {
                    this.highlightIndex = index;
                    engine.toast(`Value ${val} found at index ${index}`, 'success');
                } else {
                    this.highlightIndex = -1;
                    engine.toast(`Value ${val} not found`, 'error');
                }
            }
        };

        const btnRandom = document.getElementById('btnRandom');
        if (btnRandom) btnRandom.onclick = () => {
            const size = Math.floor(Math.random() * 5) + 5;
            this.data = Array.from({ length: size }, () => Math.floor(Math.random() * 99) + 1);
            this.highlightIndex = -1;
            engine.toast('Generated random array');
        };

        if (btnReset) btnReset.onclick = () => {
            this.data = [10, 20, 30, 40, 50];
            this.highlightIndex = -1;
            engine.toast('Reset array');
        };
    },

    animate() {
        this.draw();
        this.frameId = requestAnimationFrame(() => this.animate());
    },

    stop() {
        cancelAnimationFrame(this.frameId);
    },

    draw() {
        engine.clear();
        const { ctx, colors } = engine;
        
        // Update dimensions
        const containerWidth = engine.canvas.width / 2; // Rough estimate after DPR
        const totalWidth = this.data.length * (this.boxSize + this.gap) - this.gap;
        const currentStartX = Math.max(50, (800 - totalWidth) / 2); // Center horizontally
        
        this.data.forEach((val, i) => {
            const x = currentStartX + i * (this.boxSize + this.gap);
            const y = this.startY;
            
            // Highlight color
            const fill = (i === this.highlightIndex) ? colors.accent : colors.surface;
            const stroke = (i === this.highlightIndex) ? colors.accent : colors.primary;

            // Draw box
            engine.drawRect(x, y, this.boxSize, this.boxSize, {
                fill: fill,
                stroke: stroke,
                lineWidth: 2,
                shadow: true,
                radius: 8
            });

            // Draw value
            engine.drawText(val.toString(), x + this.boxSize / 2, y + this.boxSize / 2, {
                weight: '600',
                size: '18px',
                color: (i === this.highlightIndex) ? 'white' : colors.textMain
            });

            // Draw index
            engine.drawText(i.toString(), x + this.boxSize / 2, y + this.boxSize + 25, {
                color: colors.textMuted,
                size: '12px'
            });

            // If it's the highlight, draw a pointer
            if (i === this.highlightIndex) {
                 engine.drawText('🔍', x + this.boxSize / 2, y - 20, { size: '20px' });
            }
        });

        // Legend/Context
        engine.drawText(`Size: ${this.data.length}`, 50, 50, { align: 'left', weight: '600' });
    }
};

window.arrayVisualizer = arrayVisualizer;
