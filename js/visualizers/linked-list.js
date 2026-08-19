/* Linked List Visualizer Logic — with status bar, clear, and theme support */

const linkedListVisualizer = {
    nodeWidth: 80,
    nodeHeight: 50,
    gap: 120,
    startY: 150,
    frameId: null,

    currentState: {
        nodes: [10, 20, 30],
        type: 'singly',
        message: 'Initial linked list created'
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
        // initial status
        this.updateStatusBar('Ready');
        this.updateSizeBadge();
    },

    setupButtons() {
        const btnHead = document.getElementById('btnLLInsertHead');
        const btnTail = document.getElementById('btnLLInsertTail');
        const btnDeleteHead = document.getElementById('btnLLDeleteHead');
        const btnDeleteTail = document.getElementById('btnLLDeleteTail');
        const btnReset = document.getElementById('btnLLReset');
        const btnClear = document.getElementById('btnLLClear');
        const selectType = document.getElementById('llType');
        const btnRandom = document.getElementById('btnRandom');
        const valInput = document.getElementById('llVal');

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

        // Type change
        if (selectType) {
            selectType.onchange = (e) => {
                let currentNodes = [...this.currentState.nodes];
                engine.animation.addState({
                    nodes: currentNodes,
                    type: e.target.value,
                    message: `Changed to ${e.target.value} linked list`
                });
                this.resetPlaybackUI();
            };
            // set initial selected
            selectType.value = this.currentState.type;
        }

        // Insert Head
        if (btnHead) {
            btnHead.onclick = () => {
                const val = parseInt(valInput.value);
                if (!isNaN(val)) {
                    let currentNodes = [...this.currentState.nodes];
                    currentNodes.unshift(val);
                    engine.animation.addState({
                        nodes: currentNodes,
                        type: this.currentState.type,
                        message: `Inserted ${val} at head`
                    });
                    this.resetPlaybackUI();
                    valInput.value = '';
                } else {
                    engine.toast('Please enter a valid number', 'error');
                }
            };
        }

        // Insert Tail
        if (btnTail) {
            btnTail.onclick = () => {
                const val = parseInt(valInput.value);
                if (!isNaN(val)) {
                    let currentNodes = [...this.currentState.nodes];
                    currentNodes.push(val);
                    engine.animation.addState({
                        nodes: currentNodes,
                        type: this.currentState.type,
                        message: `Inserted ${val} at tail`
                    });
                    this.resetPlaybackUI();
                    valInput.value = '';
                } else {
                    engine.toast('Please enter a valid number', 'error');
                }
            };
        }

        // Delete Head
        if (btnDeleteHead) {
            btnDeleteHead.onclick = () => {
                let currentNodes = [...this.currentState.nodes];
                if (currentNodes.length > 0) {
                    const removed = currentNodes.shift();
                    engine.animation.addState({
                        nodes: currentNodes,
                        type: this.currentState.type,
                        message: `Deleted ${removed} from head`
                    });
                    this.resetPlaybackUI();
                } else {
                    engine.toast('List is empty!', 'error');
                    engine.shakeCanvas();
                }
            };
        }

        // Delete Tail
        if (btnDeleteTail) {
            btnDeleteTail.onclick = () => {
                let currentNodes = [...this.currentState.nodes];
                if (currentNodes.length > 0) {
                    const removed = currentNodes.pop();
                    engine.animation.addState({
                        nodes: currentNodes,
                        type: this.currentState.type,
                        message: `Deleted ${removed} from tail`
                    });
                    this.resetPlaybackUI();
                } else {
                    engine.toast('List is empty!', 'error');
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
                    nodes: arr,
                    type: this.currentState.type,
                    message: 'Generated random linked list'
                });
                this.resetPlaybackUI();
            };
        }

        // Clear
        if (btnClear) {
            btnClear.onclick = () => {
                engine.animation.addState({
                    nodes: [],
                    type: this.currentState.type,
                    message: 'Cleared list'
                });
                this.resetPlaybackUI();
            };
        }

        // Reset
        if (btnReset) {
            btnReset.onclick = () => {
                const arr = [10, 20, 30];
                engine.animation.addState({
                    nodes: arr,
                    type: this.currentState.type,
                    message: 'Reset linked list'
                });
                this.resetPlaybackUI();
                // also reset type dropdown to match (if needed)
                if (selectType) selectType.value = this.currentState.type;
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
            const n = this.currentState.nodes ? this.currentState.nodes.length : 0;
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
        const startX = 100;
        const { nodes, type } = this.currentState;

        // draw each node
        nodes.forEach((val, i) => {
            const x = startX + i * this.gap;
            const y = this.startY;

            // Node box
            engine.drawRect(x, y, this.nodeWidth, this.nodeHeight, {
                fill: colors.surface,
                stroke: colors.primary,
                lineWidth: 2,
                radius: 8,
                shadow: true
            });

            // Value
            engine.drawText(val.toString(), x + this.nodeWidth / 2, y + this.nodeHeight / 2, {
                weight: '600',
                size: '16px',
                color: colors.textMain
            });

            // Arrow to next
            if (i < nodes.length - 1) {
                engine.drawArrow(x + this.nodeWidth, y + this.nodeHeight / 2,
                                x + this.gap, y + this.nodeHeight / 2, {
                    color: colors.primary,
                    headSize: 8,
                    lineWidth: 2
                });
                
                // Doubly: backward arrow (below)
                if (type === 'doubly') {
                    engine.drawArrow(x + this.gap, y + this.nodeHeight / 2 + 15,
                                    x + this.nodeWidth, y + this.nodeHeight / 2 + 15, {
                        color: colors.secondary,
                        headSize: 8,
                        lineWidth: 2
                    });
                }
            }

            // Circular: curve from last back to head
            if (type === 'circular' && i === nodes.length - 1 && nodes.length > 1) {
                const headX = startX;
                const headY = this.startY;
                const lastX = x + this.nodeWidth;
                const lastY = y + this.nodeHeight / 2;
                const midX = (lastX + headX) / 2;
                const midY = lastY + 80;

                engine.drawCurvedArrow(lastX, lastY, headX, headY + this.nodeHeight / 2,
                                     midX, midY, {
                    color: colors.accent,
                    headSize: 8,
                    lineWidth: 2
                });
            }

            // HEAD label
            if (i === 0) {
                engine.drawText('HEAD', x + this.nodeWidth / 2, y - 20, {
                    size: '12px',
                    weight: 'bold',
                    color: colors.primary
                });
            }

            // TAIL label
            if (i === nodes.length - 1 && nodes.length > 0) {
                engine.drawText('TAIL', x + this.nodeWidth / 2, y + this.nodeHeight + 25, {
                    size: '12px',
                    weight: 'bold',
                    color: colors.secondary
                });
            }
        });

        // Legend
        engine.drawText(`Type: ${type.charAt(0).toUpperCase() + type.slice(1)} Linked List`, 50, 50, {
            align: 'left',
            weight: '600',
            color: colors.textMain
        });
        engine.drawText(`Step: ${engine.animation.currentIndex + 1} / ${engine.animation.states.length}`, 50, 80, {
            align: 'left',
            color: colors.textMuted,
            size: '12px'
        });

        // if empty, show message
        if (nodes.length === 0) {
            engine.drawText('(empty list)', startX + this.nodeWidth / 2, this.startY + this.nodeHeight / 2, {
                color: colors.textMuted,
                size: '18px'
            });
        }
    }
};

window.linkedListVisualizer = linkedListVisualizer;