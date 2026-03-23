/* Stack Visualizer Logic */

const stackVisualizer = {
    data: [10, 20, 30],
    boxWidth: 120,
    boxHeight: 45,
    gap: 8,
    startY: 400,
    frameId: null,

    init() {
        this.setupButtons();
        this.animate();
    },

    setupButtons() {
        const btnPush = document.getElementById('btnStackPush');
        const btnPop = document.getElementById('btnStackPop');
        const btnPeek = document.getElementById('btnStackPeek');
        const btnReset = document.getElementById('btnStackReset');

        if (btnPush) btnPush.onclick = () => {
            const val = parseInt(document.getElementById('stackVal').value);
            if (!isNaN(val)) {
                if (this.data.length < 8) {
                    this.data.push(val);
                    engine.toast(`Pushed ${val} onto stack`);
                } else {
                    engine.toast('Stack overflow!', 'error');
                }
            }
        };

        if (btnPop) btnPop.onclick = () => {
            if (this.data.length > 0) {
                const popped = this.data.pop();
                engine.toast(`Popped ${popped} from stack`);
            } else {
                engine.toast('Stack underflow!', 'error');
            }
        };

        if (btnPeek) btnPeek.onclick = () => {
             if (this.data.length > 0) {
                const peekValue = this.data[this.data.length - 1];
                engine.toast(`Peek value: ${peekValue}`, 'success');
            } else {
                engine.toast('Stack is empty!', 'error');
            }
        };

        const btnRandom = document.getElementById('btnRandom');
        if (btnRandom) btnRandom.onclick = () => {
            const size = Math.floor(Math.random() * 4) + 3;
            this.data = Array.from({ length: size }, () => Math.floor(Math.random() * 99) + 1);
            engine.toast('Generated random stack');
        };

        if (btnReset) btnReset.onclick = () => {
            this.data = [10, 20, 30];
            engine.toast('Reset stack');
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
        const centerX = 300;

        // Draw Container Base (Optional Visual)
        engine.drawRect(centerX - 70, 70, 140, 350, {
            fill: 'rgba(79, 70, 229, 0.05)',
            stroke: colors.border,
            lineWidth: 1,
            radius: 10
        });

        this.data.forEach((val, i) => {
            const x = centerX - this.boxWidth / 2;
            const y = this.startY - i * (this.boxHeight + this.gap);

            // Draw Box
            engine.drawRect(x, y, this.boxWidth, this.boxHeight, {
                fill: colors.surface,
                stroke: colors.primary,
                lineWidth: 2,
                radius: 8,
                shadow: true
            });

            // Draw Value
            engine.drawText(val.toString(), x + this.boxWidth / 2, y + this.boxHeight / 2, {
                weight: '600',
                size: '18px'
            });

            // Draw Top indicator
            if (i === this.data.length - 1) {
                engine.drawArrow(x + this.boxWidth + 40, y + this.boxHeight / 2, x + this.boxWidth + 5, y + this.boxHeight / 2, {
                    color: colors.accent,
                    headSize: 8
                });
                engine.drawText('TOP', x + this.boxWidth + 60, y + this.boxHeight / 2, {
                    size: '12px',
                    weight: 'bold',
                    color: colors.accent,
                    align: 'left'
                });
            }
        });

        // Legend
        engine.drawText(`Stack (LIFO)`, 50, 50, { align: 'left', weight: '600' });
    }
};

window.stackVisualizer = stackVisualizer;
