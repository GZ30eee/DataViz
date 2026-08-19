/* Heap Visualizer Logic — with max/min toggle, status bar, and proper animation */

const heapVisualizer = {
    nodeRadius: 22,
    vGap: 70,
    hGap: 50, // will be adjusted dynamically
    frameId: null,

    currentState: {
        data: [90, 80, 70, 60, 50, 40, 30],
        type: 'max',
        message: 'Initial max-heap created',
        activeIndices: [] // nodes being highlighted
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
        const btnInsert = document.getElementById('btnHeapInsert');
        const btnExtract = document.getElementById('btnHeapExtract');
        const btnReset = document.getElementById('btnHeapReset');
        const btnClear = document.getElementById('btnHeapClear');
        const btnRandom = document.getElementById('btnRandom');
        const selectType = document.getElementById('heapType');
        const valInput = document.getElementById('heapVal');

        // Playback Controls
        const btnPlayPause = document.getElementById('btnPlayPause');
        const btnStepForward = document.getElementById('btnStepForward');
        const btnStepBack = document.getElementById('btnStepBack');
        const animSpeed = document.getElementById('animSpeed');

        // Type change
        if (selectType) {
            selectType.onchange = (e) => {
                const newType = e.target.value;
                // Rebuild heap from current data according to new type
                let data = [...this.currentState.data];
                // For simplicity, we just sort based on type (not a full heapify)
                // but we'll do a proper heapify
                data = this.heapify(data, newType);
                engine.animation.addState({
                    data: data,
                    type: newType,
                    activeIndices: [],
                    message: `Switched to ${newType}-heap`
                });
                this.resetPlaybackUI();
            };
            selectType.value = this.currentState.type;
        }

        // Play/Pause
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

        // Insert
        if (btnInsert) {
            btnInsert.onclick = () => {
                const val = parseInt(valInput.value);
                if (!isNaN(val)) {
                    this.insert(val);
                    valInput.value = '';
                } else {
                    engine.toast('Please enter a valid number', 'error');
                }
            };
        }

        // Extract Root
        if (btnExtract) {
            btnExtract.onclick = () => {
                if (this.currentState.data.length > 0) {
                    this.extractRoot();
                } else {
                    engine.toast('Heap is empty', 'error');
                    engine.shakeCanvas();
                }
            };
        }

        // Random
        if (btnRandom) {
            btnRandom.onclick = () => {
                const size = Math.floor(Math.random() * 5) + 5;
                const values = [];
                while (values.length < size) {
                    values.push(Math.floor(Math.random() * 99) + 1);
                }
                // Build heap from random values
                let data = this.heapify(values, this.currentState.type);
                engine.animation.addState({
                    data: data,
                    type: this.currentState.type,
                    activeIndices: [],
                    message: `Generated random ${this.currentState.type}-heap`
                });
                this.resetPlaybackUI();
            };
        }

        // Clear
        if (btnClear) {
            btnClear.onclick = () => {
                engine.animation.addState({
                    data: [],
                    type: this.currentState.type,
                    activeIndices: [],
                    message: 'Cleared heap'
                });
                this.resetPlaybackUI();
            };
        }

        // Reset
        if (btnReset) {
            btnReset.onclick = () => {
                const defaultData = this.heapify([90, 80, 70, 60, 50, 40, 30], this.currentState.type);
                engine.animation.addState({
                    data: defaultData,
                    type: this.currentState.type,
                    activeIndices: [],
                    message: 'Reset heap'
                });
                this.resetPlaybackUI();
            };
        }
    },

    // ---- Utility ----
    heapify(arr, type) {
        // Build a heap from an array (in-place)
        const data = [...arr];
        const compare = (a, b) => type === 'max' ? a > b : a < b;
        const sinkDown = (idx) => {
            const length = data.length;
            while (true) {
                let left = 2 * idx + 1;
                let right = 2 * idx + 2;
                let swap = null;
                if (left < length && compare(data[left], data[idx])) swap = left;
                if (right < length && compare(data[right], data[idx]) && (swap === null || compare(data[right], data[left]))) swap = right;
                if (swap === null) break;
                [data[idx], data[swap]] = [data[swap], data[idx]];
                idx = swap;
            }
        };
        for (let i = Math.floor(data.length / 2) - 1; i >= 0; i--) {
            sinkDown(i);
        }
        return data;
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

    // ---- Insert ----
    insert(val) {
        let currentData = [...this.currentState.data];
        currentData.push(val);
        const type = this.currentState.type;
        const compare = (a, b) => type === 'max' ? a > b : a < b;

        // Add state with the new element at the end
        engine.animation.addState({
            data: [...currentData],
            type: type,
            activeIndices: [currentData.length - 1],
            message: `Inserted ${val}, bubbling up...`
        });

        // Bubble up step by step
        let idx = currentData.length - 1;
        while (idx > 0) {
            let pIdx = Math.floor((idx - 1) / 2);
            // Compare parent and child
            engine.animation.addState({
                data: [...currentData],
                type: type,
                activeIndices: [idx, pIdx],
                message: `Comparing ${currentData[idx]} and ${currentData[pIdx]}`
            });

            if (compare(currentData[idx], currentData[pIdx])) {
                // Swap
                [currentData[idx], currentData[pIdx]] = [currentData[pIdx], currentData[idx]];
                engine.animation.addState({
                    data: [...currentData],
                    type: type,
                    activeIndices: [idx, pIdx],
                    message: `Swapped ${currentData[pIdx]} and ${currentData[idx]}`
                });
                idx = pIdx;
            } else {
                break;
            }
        }

        engine.animation.addState({
            data: [...currentData],
            type: type,
            activeIndices: [],
            message: `Heap property restored`
        });
        this.resetPlaybackUI();
    },

    // ---- Extract Root ----
    extractRoot() {
        let currentData = [...this.currentState.data];
        const type = this.currentState.type;
        const compare = (a, b) => type === 'max' ? a > b : a < b;

        if (currentData.length === 0) {
            engine.toast('Heap is empty', 'error');
            return;
        }

        const root = currentData[0];
        if (currentData.length === 1) {
            currentData.pop();
            engine.animation.addState({
                data: [],
                type: type,
                activeIndices: [],
                message: `Extracted root: ${root}`
            });
            this.resetPlaybackUI();
            return;
        }

        // Move last element to root
        currentData[0] = currentData.pop();
        engine.animation.addState({
            data: [...currentData],
            type: type,
            activeIndices: [0],
            message: `Extracted ${root}, moved last to root`
        });

        // Sink down
        let idx = 0;
        const length = currentData.length;
        while (true) {
            let left = 2 * idx + 1;
            let right = 2 * idx + 2;
            let swap = null;

            // Highlight children
            const active = [idx];
            if (left < length) active.push(left);
            if (right < length) active.push(right);
            engine.animation.addState({
                data: [...currentData],
                type: type,
                activeIndices: active,
                message: `Checking children of ${currentData[idx]}`
            });

            if (left < length && compare(currentData[left], currentData[idx])) swap = left;
            if (right < length && compare(currentData[right], currentData[idx]) &&
                (swap === null || compare(currentData[right], currentData[left]))) swap = right;

            if (swap === null) break;

            // Swap
            [currentData[idx], currentData[swap]] = [currentData[swap], currentData[idx]];
            engine.animation.addState({
                data: [...currentData],
                type: type,
                activeIndices: [idx, swap],
                message: `Swapped ${currentData[swap]} and ${currentData[idx]}`
            });
            idx = swap;
        }

        engine.animation.addState({
            data: [...currentData],
            type: type,
            activeIndices: [],
            message: `Heap property restored`
        });
        this.resetPlaybackUI();
    },

    // ---- Render Loop ----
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

    // ---- Drawing ----
    draw() {
        engine.clear();
        const { colors } = engine;
        const dpr = window.devicePixelRatio || 1;
        const logicalWidth = engine.canvas.width / dpr;
        const logicalHeight = engine.canvas.height / dpr;

        const { data, type, activeIndices } = this.currentState;

        if (data.length === 0) {
            // Show empty message
            engine.drawText('(empty heap)', logicalWidth / 2, 200, {
                color: colors.textMuted,
                size: '20px'
            });
            // Legend
            engine.drawText(`Heap (${type.charAt(0).toUpperCase() + type.slice(1)}-Heap)`, 50, 50, { align: 'left', weight: '600' });
            engine.drawText(`Step: ${engine.animation.currentIndex + 1} / ${engine.animation.states.length}`, 50, 80, { align: 'left', color: colors.textMuted });
            return;
        }

        // Calculate tree depth and adjust spacing
        const depth = Math.floor(Math.log2(data.length)) + 1;
        // Horizontal gap: ensure no overlap, at least 80px
        const hGap = Math.max(80, Math.min(200, (logicalWidth - 100) / (Math.pow(2, depth - 1) + 1)));
        const vGap = 80;

        // Start position: centered
        const startY = 100;
        const centerX = logicalWidth / 2;

        // Draw connections first (behind nodes)
        for (let i = 1; i < data.length; i++) {
            const pIdx = Math.floor((i - 1) / 2);
            const pPos = this.getNodePos(pIdx, centerX, startY, hGap, vGap);
            const cPos = this.getNodePos(i, centerX, startY, hGap, vGap);
            engine.drawArrow(pPos.x, pPos.y, cPos.x, cPos.y, {
                color: colors.border,
                lineWidth: 1.5,
                headSize: 6,
                offset: this.nodeRadius * 0.6
            });
        }

        // Draw nodes
        data.forEach((val, i) => {
            const pos = this.getNodePos(i, centerX, startY, hGap, vGap);
            const isActive = activeIndices && activeIndices.includes(i);

            // Node circle
            engine.drawCircle(pos.x, pos.y, this.nodeRadius, {
                fill: isActive ? colors.accent : colors.surface,
                stroke: isActive ? colors.accent : colors.primary,
                lineWidth: isActive ? 3 : 2,
                shadow: true
            });

            // Value
            engine.drawText(val.toString(), pos.x, pos.y, {
                weight: '600',
                size: '14px',
                color: isActive ? '#ffffff' : colors.textMain
            });
        });

        // Legend
        engine.drawText(`Heap (${type.charAt(0).toUpperCase() + type.slice(1)}-Heap)`, 50, 50, { align: 'left', weight: '600' });
        engine.drawText(`Step: ${engine.animation.currentIndex + 1} / ${engine.animation.states.length}`, 50, 80, { align: 'left', color: colors.textMuted });
    },

    getNodePos(i, centerX, startY, hGap, vGap) {
        const level = Math.floor(Math.log2(i + 1));
        const y = startY + level * vGap;
        const numOnLevel = Math.pow(2, level);
        const posOnLevel = i - (Math.pow(2, level) - 1);
        // Center the tree: offset per level
        const levelWidth = (numOnLevel - 1) * hGap;
        const x = centerX - levelWidth / 2 + posOnLevel * hGap;
        return { x, y };
    }
};

window.heapVisualizer = heapVisualizer;