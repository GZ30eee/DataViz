/* Array Visualizer Logic */

const arrayVisualizer = {
    boxSize: 60,
    gap: 10,
    startX: 100,
    startY: 150,
    frameId: null,

    // The active state being drawn
    currentState: {
        data: [10, 20, 30, 40, 50],
        highlightIndex: -1,
        message: 'Initial array created'
    },

    init() {
        // Initialize animation engine with initial state
        engine.animation.init(this.currentState, (newState) => {
            this.currentState = newState;
            if (newState.message) {
                engine.toast(newState.message);
            }
        });
        
        this.setupButtons();
        this.startRenderLoop();
    },

    setupButtons() {
        const btnCreate = document.getElementById('btnCreateArray');
        const btnInsert = document.getElementById('btnInsertArray');
        const btnDelete = document.getElementById('btnDeleteArray');
        const btnSearch = document.getElementById('btnSearchArray');
        const btnReset = document.getElementById('btnResetArray');
        const btnRandom = document.getElementById('btnRandom');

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
            engine.animation.delay = parseInt(animSpeed.value); // init
        }

        // --- Data Operations ---

        if (btnCreate) btnCreate.onclick = () => {
            const val = document.getElementById('arrayVal').value;
            if (val) {
                const arr = val.split(',').map(v => parseInt(v.trim())).filter(v => !isNaN(v));
                engine.animation.addState({ data: arr, highlightIndex: -1, message: 'Created new array' });
                this.resetPlaybackUI();
            }
        };

        if (btnInsert) btnInsert.onclick = () => {
            const index = parseInt(document.getElementById('arrayIndex').value);
            const val = parseInt(document.getElementById('arrayVal').value);
            if (!isNaN(index) && !isNaN(val)) {
                let currentData = [...this.currentState.data];
                if (index >= 0 && index <= currentData.length) {
                    currentData.splice(index, 0, val);
                    engine.animation.addState({ data: currentData, highlightIndex: index, message: `Inserted ${val} at index ${index}` });
                    this.resetPlaybackUI();
                } else {
                    engine.toast('Invalid index', 'error');
                }
            }
        };

        if (btnDelete) btnDelete.onclick = () => {
            const index = parseInt(document.getElementById('arrayIndex').value);
            if (!isNaN(index)) {
                let currentData = [...this.currentState.data];
                if (index >= 0 && index < currentData.length) {
                    const removed = currentData.splice(index, 1);
                    engine.animation.addState({ data: currentData, highlightIndex: -1, message: `Deleted ${removed} from index ${index}` });
                    this.resetPlaybackUI();
                } else {
                    engine.toast('Invalid index', 'error');
                }
            }
        };

        if (btnSearch) btnSearch.onclick = () => {
            const val = parseInt(document.getElementById('arrayVal').value);
            if (!isNaN(val)) {
                let currentData = [...this.currentState.data];
                // Step-by-step search visualization
                let found = false;
                for (let i = 0; i < currentData.length; i++) {
                    engine.animation.addState({ data: currentData, highlightIndex: i, message: `Checking index ${i}...` });
                    if (currentData[i] === val) {
                        engine.animation.addState({ data: currentData, highlightIndex: i, message: `Found ${val} at index ${i}!` });
                        found = true;
                        break;
                    }
                }
                if (!found) {
                    engine.animation.addState({ data: currentData, highlightIndex: -1, message: `Value ${val} not found.` });
                }
                engine.animation.play();
                if (btnPlayPause) btnPlayPause.innerText = 'Pause';
            }
        };

        if (btnRandom) btnRandom.onclick = () => {
            const size = Math.floor(Math.random() * 5) + 5;
            const arr = Array.from({ length: size }, () => Math.floor(Math.random() * 99) + 1);
            engine.animation.addState({ data: arr, highlightIndex: -1, message: 'Generated random array' });
            this.resetPlaybackUI();
        };

        if (btnReset) btnReset.onclick = () => {
            const arr = [10, 20, 30, 40, 50];
            engine.animation.addState({ data: arr, highlightIndex: -1, message: 'Reset array' });
            this.resetPlaybackUI();
        };
    },

    resetPlaybackUI() {
        const btnPlayPause = document.getElementById('btnPlayPause');
        if (btnPlayPause && !engine.animation.isPlaying) {
             btnPlayPause.innerText = 'Play';
        }
    },

    startRenderLoop() {
        const loop = (timestamp) => {
            engine.animation.update(timestamp);
            
            // Sync play button state if animation finished naturally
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
        const { data, highlightIndex } = this.currentState;
        
        // Update dimensions
        const containerWidth = engine.canvas.width / 2;
        const totalWidth = data.length * (this.boxSize + this.gap) - this.gap;
        const currentStartX = Math.max(50, (800 - totalWidth) / 2); // Center horizontally
        
        data.forEach((val, i) => {
            const x = currentStartX + i * (this.boxSize + this.gap);
            const y = this.startY;
            
            // Highlight color
            const fill = (i === highlightIndex) ? colors.accent : colors.surface;
            const stroke = (i === highlightIndex) ? colors.accent : colors.primary;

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
                color: (i === highlightIndex) ? 'white' : colors.textMain
            });

            // Draw index
            engine.drawText(i.toString(), x + this.boxSize / 2, y + this.boxSize + 25, {
                color: colors.textMuted,
                size: '12px'
            });

            // If it's the highlight, draw a pointer
            if (i === highlightIndex) {
                 engine.drawText('🔍', x + this.boxSize / 2, y - 20, { size: '20px' });
            }
        });

        // Legend/Context
        engine.drawText(`Size: ${data.length}`, 50, 50, { align: 'left', weight: '600' });
        
        // Timeline info
        engine.drawText(`Step: ${engine.animation.currentIndex + 1} / ${engine.animation.states.length}`, 50, 80, { align: 'left', color: colors.textMuted });
    }
};

window.arrayVisualizer = arrayVisualizer;
