/* Queue Visualizer Logic */

const queueVisualizer = {
    data: [10, 20, 30],
    boxWidth: 80,
    boxHeight: 60,
    gap: 12,
    startX: 100,
    startY: 200,
    frameId: null,

    init() {
        this.setupButtons();
        this.animate();
    },

    setupButtons() {
        const btnEnqueue = document.getElementById('btnQueueEnqueue');
        const btnDequeue = document.getElementById('btnQueueDequeue');
        const btnReset = document.getElementById('btnQueueReset');

        if (btnEnqueue) btnEnqueue.onclick = () => {
             const val = parseInt(document.getElementById('queueVal').value);
            if (!isNaN(val)) {
                if (this.data.length < 8) {
                    this.data.push(val);
                    engine.toast(`Enqueued ${val}`);
                } else {
                    engine.toast('Queue overflow!', 'error');
                }
            }
        };

        if (btnDequeue) btnDequeue.onclick = () => {
             if (this.data.length > 0) {
                const dequeued = this.data.shift();
                engine.toast(`Dequeued ${dequeued}`);
            } else {
                engine.toast('Queue underflow!', 'error');
            }
        };

        const btnRandom = document.getElementById('btnRandom');
        if (btnRandom) btnRandom.onclick = () => {
            const size = Math.floor(Math.random() * 4) + 3;
            this.data = Array.from({ length: size }, () => Math.floor(Math.random() * 99) + 1);
            engine.toast('Generated random queue');
        };

        if (btnReset) btnReset.onclick = () => {
            this.data = [10, 20, 30];
            engine.toast('Reset queue');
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
        
        // Draw Queue Labels (Front and Rear)
        this.data.forEach((val, i) => {
            const x = this.startX + i * (this.boxWidth + this.gap);
            const y = this.startY;

            // Box
            engine.drawRect(x, y, this.boxWidth, this.boxHeight, {
                fill: colors.surface,
                stroke: colors.secondary,
                lineWidth: 2,
                radius: 8,
                shadow: true
            });

            // Value
            engine.drawText(val.toString(), x + this.boxWidth / 2, y + this.boxHeight / 2, {
                weight: '600',
                size: '18px'
            });

            // Front indicator
            if (i === 0) {
                 engine.drawArrow(x + this.boxWidth/2, y - 50, x + this.boxWidth/2, y - 5, {
                    color: colors.primary,
                    headSize: 8
                });
                engine.drawText('FRONT', x + this.boxWidth/2, y - 65, {
                    size: '12px',
                    weight: 'bold',
                    color: colors.primary
                });
            }

            // Rear indicator
            if (i === this.data.length - 1) {
                 engine.drawArrow(x + this.boxWidth/2, y + this.boxHeight + 50, x + this.boxWidth/2, y + this.boxHeight + 5, {
                    color: colors.accent,
                    headSize: 8
                });
                engine.drawText('REAR', x + this.boxWidth/2, y + this.boxHeight + 65, {
                    size: '12px',
                    weight: 'bold',
                    color: colors.accent
                });
            }
        });

        // Legend
        engine.drawText(`Queue (FIFO)`, 50, 50, { align: 'left', weight: '600' });
    }
};

window.queueVisualizer = queueVisualizer;
