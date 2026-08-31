/* Hash Table Visualizer Logic — with chaining, probing, status bar, and theme support */

const hashVisualizer = {
    size: 10,
    table: [],
    type: 'chaining', // 'chaining' or 'probing'
    bucketHeight: 40,
    bucketWidth: 120,
    startX: 80,
    startY: 80,
    frameId: null,
    entryCount: 0,

    init() {
        // Initialize table first
        this.reset();
        this.setupButtons();
        this.startRenderLoop();
        this.updateStatusBar('Ready');
        this.updateSizeBadge();
    },

    reset() {
        // Properly initialize the table based on type
        this.table = new Array(this.size);
        if (this.type === 'chaining') {
            for (let i = 0; i < this.size; i++) {
                this.table[i] = [];
            }
        } else {
            for (let i = 0; i < this.size; i++) {
                this.table[i] = null;
            }
        }
        this.entryCount = 0;
        this.updateSizeBadge();
    },

    setupButtons() {
        const btnInsert = document.getElementById('btnHashInsert');
        const btnSearch = document.getElementById('btnHashSearch');
        const btnDelete = document.getElementById('btnHashDelete');
        const btnReset = document.getElementById('btnHashReset');
        const btnClear = document.getElementById('btnHashClear');
        const btnRandom = document.getElementById('btnRandom');
        const selectType = document.getElementById('hashType');
        const keyInput = document.getElementById('hashKey');
        const valInput = document.getElementById('hashVal');

        // Collision resolution toggle
        if (selectType) {
            selectType.onchange = (e) => {
                this.type = e.target.value;
                this.reset();
                this.updateStatusBar(`Switched to ${this.type === 'chaining' ? 'Chaining' : 'Linear Probing'}`);
                engine.toast(`Collision resolution: ${this.type}`, 'info');
            };
            selectType.value = this.type;
        }

        // Insert
        if (btnInsert) {
            btnInsert.onclick = () => {
                const key = keyInput.value.trim();
                const val = parseInt(valInput.value);
                if (key && !isNaN(val)) {
                    const oldCount = this.entryCount;
                    this.insert(key, val);
                    if (this.entryCount > oldCount) {
                        this.updateStatusBar(`Inserted (${key}, ${val})`);
                        engine.toast(`Inserted (${key}, ${val})`, 'success');
                    } else {
                        this.updateStatusBar(`Updated (${key}, ${val})`);
                        engine.toast(`Updated (${key}, ${val})`, 'info');
                    }
                    keyInput.value = '';
                    valInput.value = '';
                    this.updateSizeBadge();
                } else {
                    engine.toast('Please enter a key and a valid number', 'error');
                }
            };
        }

        // Search
        if (btnSearch) {
            btnSearch.onclick = () => {
                const key = keyInput.value.trim();
                if (key) {
                    const result = this.search(key);
                    if (result !== null) {
                        engine.toast(`Found: ${key} → ${result}`, 'success');
                        this.updateStatusBar(`Found ${key} = ${result}`);
                    } else {
                        engine.toast(`Key "${key}" not found`, 'error');
                        this.updateStatusBar(`Key "${key}" not found`);
                    }
                } else {
                    engine.toast('Please enter a key', 'error');
                }
            };
        }

        // Delete
        if (btnDelete) {
            btnDelete.onclick = () => {
                const key = keyInput.value.trim();
                if (key) {
                    const deleted = this.delete(key);
                    if (deleted) {
                        engine.toast(`Deleted key "${key}"`, 'success');
                        this.updateStatusBar(`Deleted "${key}"`);
                        this.updateSizeBadge();
                    } else {
                        engine.toast(`Key "${key}" not found`, 'error');
                        this.updateStatusBar(`Key "${key}" not found for deletion`);
                    }
                    keyInput.value = '';
                } else {
                    engine.toast('Please enter a key', 'error');
                }
            };
        }

        // Clear
        if (btnClear) {
            btnClear.onclick = () => {
                this.reset();
                this.updateStatusBar('Cleared hash table');
                engine.toast('Hash table cleared', 'info');
            };
        }

        // Random
        if (btnRandom) {
            btnRandom.onclick = () => {
                this.reset();
                const keys = ['apple', 'pear', 'grape', 'data', 'viz', 'key', 'item', 'test', 'code', 'tree'];
                const num = Math.floor(Math.random() * 4) + 4;
                const usedKeys = new Set();
                for (let i = 0; i < num; i++) {
                    let k;
                    do {
                        k = keys[Math.floor(Math.random() * keys.length)];
                    } while (usedKeys.has(k));
                    usedKeys.add(k);
                    const v = Math.floor(Math.random() * 99) + 1;
                    this.insert(k, v);
                }
                this.updateStatusBar('Random hash table generated');
                this.updateSizeBadge();
                engine.toast('Random hash table generated', 'success');
            };
        }

        // Reset (to default entries)
        if (btnReset) {
            btnReset.onclick = () => {
                this.reset();
                // Insert default entries
                const defaults = [
                    ['apple', 10],
                    ['pear', 20],
                    ['grape', 30],
                    ['data', 40],
                    ['viz', 50]
                ];
                defaults.forEach(([k, v]) => this.insert(k, v));
                this.updateStatusBar('Reset to default');
                this.updateSizeBadge();
                engine.toast('Reset to default hash table', 'info');
            };
        }

        // Playback controls (not functional for hash table, but present for consistency)
        const btnPlay = document.getElementById('btnPlayPause');
        const btnStepF = document.getElementById('btnStepForward');
        const btnStepB = document.getElementById('btnStepBack');
        if (btnPlay) {
            btnPlay.onclick = () => {
                engine.toast('Playback not supported for hash table', 'info');
            };
        }
        if (btnStepF) {
            btnStepF.onclick = () => {
                engine.toast('Step forward not supported for hash table', 'info');
            };
        }
        if (btnStepB) {
            btnStepB.onclick = () => {
                engine.toast('Step backward not supported for hash table', 'info');
            };
        }

        const animSpeed = document.getElementById('animSpeed');
        if (animSpeed) {
            animSpeed.oninput = () => { /* no-op */ };
        }
    },

    // ---- Hash functions ----
    hash(key) {
        let total = 0;
        for (let i = 0; i < key.length; i++) {
            total += key.charCodeAt(i);
        }
        return total % this.size;
    },

    // ---- Insert ----
    insert(key, val) {
        const idx = this.hash(key);
        if (this.type === 'chaining') {
            // Ensure bucket exists
            if (!this.table[idx]) {
                this.table[idx] = [];
            }
            const bucket = this.table[idx];
            const existing = bucket.find(item => item.key === key);
            if (existing) {
                existing.val = val;
            } else {
                bucket.push({ key, val });
                this.entryCount++;
            }
        } else { // linear probing
            let i = 0;
            while (i < this.size) {
                const pos = (idx + i) % this.size;
                if (this.table[pos] === null || this.table[pos] === undefined || this.table[pos].key === key) {
                    if (this.table[pos] === null || this.table[pos] === undefined) this.entryCount++;
                    this.table[pos] = { key, val };
                    return;
                }
                i++;
            }
            engine.toast('Hash table is full!', 'error');
        }
        this.updateSizeBadge();
    },

    // ---- Search ----
    search(key) {
        const idx = this.hash(key);
        if (this.type === 'chaining') {
            const bucket = this.table[idx] || [];
            const item = bucket.find(item => item.key === key);
            return item ? item.val : null;
        } else {
            let i = 0;
            while (i < this.size) {
                const pos = (idx + i) % this.size;
                if (this.table[pos] === null || this.table[pos] === undefined) return null;
                if (this.table[pos].key === key) return this.table[pos].val;
                i++;
            }
            return null;
        }
    },

    // ---- Delete ----
    delete(key) {
        const idx = this.hash(key);
        if (this.type === 'chaining') {
            const bucket = this.table[idx] || [];
            const index = bucket.findIndex(item => item.key === key);
            if (index !== -1) {
                bucket.splice(index, 1);
                this.entryCount--;
                this.updateSizeBadge();
                return true;
            }
            return false;
        } else {
            let i = 0;
            while (i < this.size) {
                const pos = (idx + i) % this.size;
                if (this.table[pos] === null || this.table[pos] === undefined) return false;
                if (this.table[pos].key === key) {
                    this.table[pos] = null;
                    this.entryCount--;
                    this.updateSizeBadge();
                    return true;
                }
                i++;
            }
            return false;
        }
    },

    // ---- Status updates ----
    updateStatusBar(msg) {
        const statusMsg = document.getElementById('statusMsg');
        if (statusMsg) statusMsg.innerText = msg || 'Ready';
    },

    updateSizeBadge() {
        const badge = document.getElementById('sizeBadge');
        if (badge) {
            badge.innerText = `Entries: ${this.entryCount}  |  Load: ${(this.entryCount / this.size * 100).toFixed(0)}%`;
        }
    },

    // ---- Render loop ----
    startRenderLoop() {
        const loop = () => {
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

        // Determine maximum bucket width to fit in canvas
        const maxBuckets = this.size;
        const totalHeight = maxBuckets * (this.bucketHeight + 6);
        const startY = Math.max(80, (logicalHeight - totalHeight) / 2);
        const startX = 80;

        // Draw each bucket
        for (let i = 0; i < this.size; i++) {
            const x = startX;
            const y = startY + i * (this.bucketHeight + 6);

            // Index label
            engine.drawText(`[${i}]`, x - 30, y + this.bucketHeight / 2, {
                color: colors.textMuted,
                size: '12px',
                align: 'right'
            });

            // Bucket background
            engine.drawRect(x, y, this.bucketWidth, this.bucketHeight, {
                fill: colors.surface,
                stroke: colors.border,
                lineWidth: 1,
                radius: 4,
                shadow: false
            });

            if (this.type === 'chaining') {
                const bucket = this.table[i] || [];
                if (bucket.length > 0) {
                    // Draw linked list nodes to the right
                    let nodeX = x + this.bucketWidth + 10;
                    bucket.forEach((item, j) => {
                        const nodeY = y;
                        // Arrow from previous node or from bucket
                        if (j === 0) {
                            engine.drawArrow(x + this.bucketWidth, y + this.bucketHeight / 2,
                                             nodeX, nodeY + this.bucketHeight / 2, {
                                color: colors.primary,
                                headSize: 6,
                                lineWidth: 1.5
                            });
                        } else {
                            const prevX = nodeX - 100;
                            engine.drawArrow(prevX + 90, nodeY + this.bucketHeight / 2,
                                             nodeX, nodeY + this.bucketHeight / 2, {
                                color: colors.primary,
                                headSize: 6,
                                lineWidth: 1.5
                            });
                        }
                        // Node box
                        engine.drawRect(nodeX, nodeY, 90, this.bucketHeight, {
                            fill: colors.surface,
                            stroke: colors.primary,
                            lineWidth: 1.5,
                            radius: 4,
                            shadow: true
                        });
                        engine.drawText(`${item.key}:${item.val}`, nodeX + 45, nodeY + this.bucketHeight / 2, {
                            size: '11px',
                            color: colors.textMain
                        });
                        nodeX += 100;
                    });
                } else {
                    // Empty bucket: show null
                    engine.drawText('∅', x + this.bucketWidth / 2, y + this.bucketHeight / 2, {
                        color: colors.textMuted,
                        size: '14px'
                    });
                }
            } else { // probing
                const entry = this.table[i];
                if (entry) {
                    engine.drawText(`${entry.key}:${entry.val}`, x + this.bucketWidth / 2, y + this.bucketHeight / 2, {
                        size: '12px',
                        color: colors.textMain,
                        weight: '500'
                    });
                } else {
                    engine.drawText('∅', x + this.bucketWidth / 2, y + this.bucketHeight / 2, {
                        color: colors.textMuted,
                        size: '14px'
                    });
                }
            }
        }

        // Legend
        engine.drawText(`Hash Table (${this.type === 'chaining' ? 'Chaining' : 'Linear Probing'})`, 50, 40, {
            align: 'left',
            weight: '600'
        });

        // Show load factor
        const load = (this.entryCount / this.size * 100).toFixed(0);
        engine.drawText(`Load: ${load}%`, logicalWidth - 120, 40, {
            align: 'left',
            size: '12px',
            color: colors.textMuted
        });
    }
};

window.hashVisualizer = hashVisualizer;