/* Queue Visualizer Logic — with status bar, clear, dynamic layout, and theme support */

const queueVisualizer = {
    boxWidth: 80,
    boxHeight: 60,
    gap: 12,
    frameId: null,

    currentState: {
        data: [10, 20, 30],
        message: 'Initial queue created'
    },

    init() {
        engine.animation.init(this.currentState, (newState) => {
            this.currentState = newState;
            if (newState.message) {
                engine.toast(newState.message);
                this.updateStatusBar(newState.message);
            }
            this.updateSizeBadge();
        });

        this.setupButtons();
        this.startRenderLoop();
    },

    setupButtons() {
        const btnEnqueue = document.getElementById('btnQueueEnqueue');
        const btnDequeue = document.getElementById('btnQueueDequeue');
        const btnReset = document.getElementById('btnQueueReset');
        const btnClear = document.getElementById('btnQueueClear');
        const btnRandom = document.getElementById('btnRandom');
        const valInput = document.getElementById('queueVal');

        // Playback Controls
        const btnPlayPause = document.getElementById('btnPlayPause');
        const btnStepForward = document.getElementById('btnStepForward');
        const btnStepBack = document.getElementById('btnStepBack');
        const animSpeed = document.getElementById('animSpeed');

        if (btnPlayPause) {
            btnPlayPause.onclick = () => {
                if (engine.animation.isPlaying) {
                    engine.animation.pause();
                    btnPlayPause.innerText = 'Play';
                } else {
                    engine.animation.play();
                    btnPlayPause.innerText = 'Pause';
                }
            };
        }

        if (btnStepForward) btnStepForward.onclick = () => {
            engine.animation.stepForward();
            if (btnPlayPause) btnPlayPause.innerText = 'Play';
        };
        
        if (btnStepBack) btnStepBack.onclick = () => {
            engine.animation.stepBackward();
            if (btnPlayPause) btnPlayPause.innerText = 'Play';
        };

        if (animSpeed) {
            animSpeed.oninput = (e) => {
                engine.animation.delay = parseInt(e.target.value);
            };
            engine.animation.delay = parseInt(animSpeed.value);
        }

        // Enqueue
        if (btnEnqueue) {
            btnEnqueue.onclick = () => {
                const val = parseInt(valInput.value);
                if (!isNaN(val)) {
                    let currentData = [...this.currentState.data];
                    if (currentData.length < 10) { // visual limit
                        currentData.push(val);
                        engine.animation.addState({
                            data: currentData,
                            message: `Enqueued ${val}`
                        });
                        this.resetPlaybackUI();
                        valInput.value = '';
                    } else {
                        engine.toast('Queue overflow (limit 10)', 'error');
                        engine.shakeCanvas();
                    }
                } else {
                    engine.toast('Please enter a valid number', 'error');
                }
            };
        }

        // Dequeue
        if (btnDequeue) {
            btnDequeue.onclick = () => {
                let currentData = [...this.currentState.data];
                if (currentData.length > 0) {
                    const dequeued = currentData.shift();
                    engine.animation.addState({
                        data: currentData,
                        message: `Dequeued ${dequeued}`
                    });
                    this.resetPlaybackUI();
                } else {
                    engine.toast('Queue underflow!', 'error');
                    engine.shakeCanvas();
                }
            };
        }

        // Random
        if (btnRandom) {
            btnRandom.onclick = () => {
                const size = Math.floor(Math.random() * 4) + 3;
                const arr = Array.from({ length: size }, () => Math.floor(Math.random() * 99) + 1);
                engine.animation.addState({
                    data: arr,
                    message: 'Generated random queue'
                });
                this.resetPlaybackUI();
            };
        }

        // Clear
        if (btnClear) {
            btnClear.onclick = () => {
                engine.animation.addState({
                    data: [],
                    message: 'Cleared queue'
                });
                this.resetPlaybackUI();
            };
        }

        // Reset
        if (btnReset) {
            btnReset.onclick = () => {
                const arr = [10, 20, 30];
                engine.animation.addState({
                    data: arr,
                    message: 'Reset queue'
                });
                this.resetPlaybackUI();
            };
        }
    },

    resetPlaybackUI() {
        const btnPlayPause = document.getElementById('btnPlayPause');
        if (btnPlayPause && !engine.animation.isPlaying) {
            btnPlayPause.innerText = 'Play';
        }
    },

    updateStatusBar(msg) {
        const statusMsg = document.getElementById('statusMsg');
        if (statusMsg) statusMsg.innerText = msg || 'Ready';
    },

    updateSizeBadge() {
        const badge = document.getElementById('sizeBadge');
        if (badge) {
            const n = this.currentState.data ? this.currentState.data.length : 0;
            badge.innerText = `n = ${n}`;
        }
    },

    startRenderLoop() {
        const loop = (timestamp) => {
            engine.animation.update(timestamp);

            if (!engine.animation.isPlaying) {
                const btnPlayPause = document.getElementById('btnPlayPause');
                if (btnPlayPause && btnPlayPause.innerText === 'Pause') {
                    btnPlayPause.innerText = 'Play';
                }
            }

            this.draw();
            this.frameId = requestAnimationFrame(loop);
        };
        this.frameId = requestAnimationFrame(loop);
    },

    stop() {
        cancelAnimationFrame(this.frameId);
    },

    draw() {
        engine.clear();
        const { colors } = engine;
        const data = this.currentState.data;
        const dpr = window.devicePixelRatio || 1;
        const logicalWidth = engine.canvas.width / dpr;
        const logicalHeight = engine.canvas.height / dpr;

        if (data.length === 0) {
            // Show empty message
            engine.drawText('(empty queue)', logicalWidth / 2, logicalHeight / 2, {
                color: colors.textMuted,
                size: '20px'
            });
            // Legend
            engine.drawText('Queue (FIFO)', 50, 50, { align: 'left', weight: '600' });
            engine.drawText(`Step: ${engine.animation.currentIndex + 1} / ${engine.animation.states.length}`, 50, 80, { align: 'left', color: colors.textMuted });
            return;
        }

        // Calculate total width and center horizontally
        const totalWidth = data.length * (this.boxWidth + this.gap) - this.gap;
        const startX = Math.max(50, (logicalWidth - totalWidth) / 2);
        const startY = (logicalHeight - this.boxHeight) / 2;

        data.forEach((val, i) => {
            const x = startX + i * (this.boxWidth + this.gap);
            const y = startY;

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
                size: '18px',
                color: colors.textMain
            });

            // Front indicator (first element)
            if (i === 0) {
                const arrowY = y - 30;
                engine.drawArrow(x + this.boxWidth / 2, arrowY, x + this.boxWidth / 2, y - 5, {
                    color: colors.primary,
                    headSize: 8,
                    lineWidth: 2
                });
                engine.drawText('FRONT', x + this.boxWidth / 2, arrowY - 20, {
                    size: '12px',
                    weight: 'bold',
                    color: colors.primary
                });
            }

            // Rear indicator (last element)
            if (i === data.length - 1) {
                const arrowY = y + this.boxHeight + 30;
                engine.drawArrow(x + this.boxWidth / 2, arrowY, x + this.boxWidth / 2, y + this.boxHeight + 5, {
                    color: colors.accent,
                    headSize: 8,
                    lineWidth: 2
                });
                engine.drawText('REAR', x + this.boxWidth / 2, arrowY + 20, {
                    size: '12px',
                    weight: 'bold',
                    color: colors.accent
                });
            }
        });

        // Legend
        engine.drawText('Queue (FIFO)', 50, 50, { align: 'left', weight: '600' });
        engine.drawText(`Step: ${engine.animation.currentIndex + 1} / ${engine.animation.states.length}`, 50, 80, { align: 'left', color: colors.textMuted });
    }
};

window.queueVisualizer = queueVisualizer;