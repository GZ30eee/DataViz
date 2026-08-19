/* Stack Visualizer Logic — with status bar, dynamic layout, and theme support */

const stackVisualizer = {
    boxWidth: 120,
    boxHeight: 45,
    gap: 8,
    frameId: null,

    currentState: {
        data: [10, 20, 30],
        message: 'Initial stack created'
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
        const btnPush = document.getElementById('btnStackPush');
        const btnPop = document.getElementById('btnStackPop');
        const btnPeek = document.getElementById('btnStackPeek');
        const btnReset = document.getElementById('btnStackReset');
        const btnClear = document.getElementById('btnStackClear');
        const btnRandom = document.getElementById('btnRandom');
        const valInput = document.getElementById('stackVal');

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

        // Push
        if (btnPush) {
            btnPush.onclick = () => {
                const val = parseInt(valInput.value);
                if (!isNaN(val)) {
                    let currentData = [...this.currentState.data];
                    if (currentData.length < 10) { // reasonable visual limit
                        currentData.push(val);
                        engine.animation.addState({ data: currentData, message: `Pushed ${val}` });
                        this.resetPlaybackUI();
                        valInput.value = '';
                    } else {
                        engine.toast('Stack overflow (limit 10)', 'error');
                        engine.shakeCanvas();
                    }
                } else {
                    engine.toast('Please enter a valid number', 'error');
                }
            };
        }

        // Pop
        if (btnPop) {
            btnPop.onclick = () => {
                let currentData = [...this.currentState.data];
                if (currentData.length > 0) {
                    const popped = currentData.pop();
                    engine.animation.addState({ data: currentData, message: `Popped ${popped}` });
                    this.resetPlaybackUI();
                } else {
                    engine.toast('Stack underflow!', 'error');
                    engine.shakeCanvas();
                }
            };
        }

        // Peek
        if (btnPeek) {
            btnPeek.onclick = () => {
                let currentData = [...this.currentState.data];
                if (currentData.length > 0) {
                    const peekValue = currentData[currentData.length - 1];
                    engine.toast(`Peek: ${peekValue}`, 'success');
                } else {
                    engine.toast('Stack is empty', 'error');
                    engine.shakeCanvas();
                }
            };
        }

        // Random
        if (btnRandom) {
            btnRandom.onclick = () => {
                const size = Math.floor(Math.random() * 4) + 3;
                const arr = Array.from({ length: size }, () => Math.floor(Math.random() * 99) + 1);
                engine.animation.addState({ data: arr, message: 'Random stack generated' });
                this.resetPlaybackUI();
            };
        }

        // Clear
        if (btnClear) {
            btnClear.onclick = () => {
                engine.animation.addState({ data: [], message: 'Cleared stack' });
                this.resetPlaybackUI();
            };
        }

        // Reset
        if (btnReset) {
            btnReset.onclick = () => {
                const arr = [10, 20, 30];
                engine.animation.addState({ data: arr, message: 'Reset stack' });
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
        const { ctx, colors } = engine;
        const data = this.currentState.data;
        const dpr = window.devicePixelRatio || 1;
        const logicalWidth = engine.canvas.width / dpr;
        const logicalHeight = engine.canvas.height / dpr;

        // Calculate center horizontally
        const centerX = logicalWidth / 2;

        // Determine vertical start: place bottom-most element near bottom
        const totalHeight = data.length * (this.boxHeight + this.gap) - this.gap;
        const startY = Math.min(logicalHeight - 50, 400); // cap at 400 or bottom margin
        const topY = startY - totalHeight; // top of stack

        // Draw container background (optional)
        const containerPadding = 20;
        const containerX = centerX - this.boxWidth / 2 - containerPadding;
        const containerY = topY - containerPadding;
        const containerW = this.boxWidth + containerPadding * 2;
        const containerH = totalHeight + containerPadding * 2;
        engine.drawRect(containerX, containerY, containerW, containerH, {
            fill: 'rgba(79, 70, 229, 0.04)',
            stroke: colors.border,
            lineWidth: 1,
            radius: 10
        });

        // Draw each element from bottom (index 0 at bottom)
        for (let i = 0; i < data.length; i++) {
            const y = startY - i * (this.boxHeight + this.gap);
            const x = centerX - this.boxWidth / 2;

            // Box
            engine.drawRect(x, y, this.boxWidth, this.boxHeight, {
                fill: colors.surface,
                stroke: colors.primary,
                lineWidth: 2,
                radius: 8,
                shadow: true
            });

            // Value
            engine.drawText(data[i].toString(), x + this.boxWidth / 2, y + this.boxHeight / 2, {
                weight: '600',
                size: '18px',
                color: colors.textMain
            });

            // Top indicator on the topmost element (last in array)
            if (i === data.length - 1) {
                const arrowX = x + this.boxWidth + 20;
                const arrowY = y + this.boxHeight / 2;
                engine.drawArrow(arrowX + 15, arrowY, arrowX, arrowY, {
                    color: colors.accent,
                    headSize: 8,
                    lineWidth: 2
                });
                engine.drawText('TOP', arrowX + 30, arrowY, {
                    size: '12px',
                    weight: 'bold',
                    color: colors.accent,
                    align: 'left'
                });
            }

            // Index label (optional)
            // engine.drawText(`#${i}`, x + this.boxWidth / 2, y + this.boxHeight + 16, { size: '10px', color: colors.textMuted });
        }

        // Legend
        engine.drawText('Stack (LIFO)', 50, 50, { align: 'left', weight: '600' });
        engine.drawText(`Step: ${engine.animation.currentIndex + 1} / ${engine.animation.states.length}`, 50, 80, { align: 'left', color: colors.textMuted });

        // If empty, show message
        if (data.length === 0) {
            engine.drawText('(empty)', centerX, startY - this.boxHeight / 2, {
                color: colors.textMuted,
                size: '18px'
            });
        }
    }
};

window.stackVisualizer = stackVisualizer;