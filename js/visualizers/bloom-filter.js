const bloomFilterVisualizer = {
    bits: [],
    size: 20,
    hashCount: 3,
    itemCount: 0,
    frameId: null,

    init() {
        this.setupButtons();
        this.reset();
        this.startRenderLoop();
        this.updateStatusBar('Ready');
        this.updateSizeBadge();
    },

    reset() {
        const sizeInput = document.getElementById('bfSize');
        this.size = parseInt(sizeInput.value) || 20;
        this.bits = new Array(this.size).fill(0);
        this.itemCount = 0;
        this.hashCount = 3;
        this.updateSizeBadge();
    },

    hashFunctions(item) {
        const hashes = [];
        let hash1 = 0, hash2 = 0;
        for (let i = 0; i < item.length; i++) {
            hash1 = (hash1 * 31 + item.charCodeAt(i)) % this.size;
            hash2 = (hash2 * 37 + item.charCodeAt(i)) % this.size;
        }
        for (let i = 0; i < this.hashCount; i++) {
            hashes.push((hash1 + i * hash2) % this.size);
        }
        return hashes;
    },

    setupButtons() {
        const btnAdd = document.getElementById('btnBFAdd');
        const btnCheck = document.getElementById('btnBFCheck');
        const btnReset = document.getElementById('btnBFReset');
        const btnRandom = document.getElementById('btnRandom');
        const itemInput = document.getElementById('bfItem');
        const sizeInput = document.getElementById('bfSize');

        if (sizeInput) {
            sizeInput.onchange = () => {
                this.size = parseInt(sizeInput.value) || 20;
                this.reset();
                engine.toast(`Bit array size set to ${this.size}`, 'info');
            };
        }

        if (btnAdd) {
            btnAdd.onclick = () => {
                const item = itemInput.value.trim();
                if (item) {
                    this.add(item);
                    this.updateStatusBar(`Added "${item}"`);
                    this.updateSizeBadge();
                    engine.toast(`Added "${item}"`, 'success');
                    itemInput.value = '';
                } else {
                    engine.toast('Please enter an item', 'error');
                }
            };
        }

        if (btnCheck) {
            btnCheck.onclick = () => {
                const item = itemInput.value.trim();
                if (item) {
                    const exists = this.check(item);
                    if (exists) {
                        engine.toast(`"${item}" might be in the set`, 'success');
                        this.updateStatusBar(`"${item}" might be present`);
                    } else {
                        engine.toast(`"${item}" definitely not in the set`, 'error');
                        this.updateStatusBar(`"${item}" definitely not present`);
                    }
                    itemInput.value = '';
                } else {
                    engine.toast('Please enter an item', 'error');
                }
            };
        }

        if (btnReset) {
            btnReset.onclick = () => {
                this.reset();
                ['apple', 'banana', 'grape', 'orange', 'pear'].forEach(item => this.add(item));
                this.updateStatusBar('Reset to default');
                this.updateSizeBadge();
                engine.toast('Reset to default bloom filter', 'info');
            };
        }

        if (btnRandom) {
            btnRandom.onclick = () => {
                this.reset();
                const items = ['cat', 'dog', 'fish', 'bird', 'lion', 'tiger', 'bear', 'fox'];
                const num = Math.floor(Math.random() * 4) + 3;
                const used = new Set();
                for (let i = 0; i < num; i++) {
                    let item;
                    do {
                        item = items[Math.floor(Math.random() * items.length)];
                    } while (used.has(item));
                    used.add(item);
                    this.add(item);
                }
                this.updateStatusBar('Random bloom filter generated');
                this.updateSizeBadge();
                engine.toast('Random bloom filter generated', 'success');
            };
        }

        // Playback controls (placeholder)
        const btnPlay = document.getElementById('btnPlayPause');
        const btnStepF = document.getElementById('btnStepForward');
        const btnStepB = document.getElementById('btnStepBack');
        if (btnPlay) {
            btnPlay.onclick = () => {
                engine.toast('Playback not supported for bloom filter', 'info');
            };
        }
        if (btnStepF) {
            btnStepF.onclick = () => {
                engine.toast('Step forward not supported', 'info');
            };
        }
        if (btnStepB) {
            btnStepB.onclick = () => {
                engine.toast('Step backward not supported', 'info');
            };
        }

        const animSpeed = document.getElementById('animSpeed');
        if (animSpeed) {
            animSpeed.oninput = () => { /* no-op */ };
        }
    },

    add(item) {
        const hashes = this.hashFunctions(item);
        hashes.forEach(h => {
            this.bits[h] = 1;
        });
        this.itemCount++;
    },

    check(item) {
        const hashes = this.hashFunctions(item);
        return hashes.every(h => this.bits[h] === 1);
    },

    updateStatusBar(msg) {
        const statusMsg = document.getElementById('statusMsg');
        if (statusMsg) statusMsg.innerText = msg || 'Ready';
    },

    updateSizeBadge() {
        const badge = document.getElementById('sizeBadge');
        if (badge) {
            badge.innerText = `Items: ${this.itemCount} | Size: ${this.size}`;
        }
    },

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

    draw() {
        engine.clear();
        const { colors } = engine;
        const dpr = window.devicePixelRatio || 1;
        const logicalWidth = engine.canvas.width / dpr;
        const logicalHeight = engine.canvas.height / dpr;

        // Draw bit array
        const bitSize = Math.min(32, (logicalWidth - 100) / this.size);
        const startX = (logicalWidth - this.size * bitSize) / 2;
        const startY = logicalHeight / 2 - bitSize / 2;

        this.bits.forEach((bit, idx) => {
            const x = startX + idx * bitSize;
            const isActive = bit === 1;
            
            engine.drawRect(x, startY, bitSize - 2, bitSize - 2, {
                fill: isActive ? colors.primary : colors.surface,
                stroke: colors.border,
                lineWidth: 1.5,
                radius: 2,
                shadow: isActive
            });

            // Show index
            if (bitSize > 20) {
                engine.drawText(String(idx), x + bitSize / 2, startY + bitSize + 15, {
                    size: '8px',
                    color: colors.textMuted
                });
            }
        });

        // Legend
        engine.drawText('Bloom Filter', 50, 30, {
            align: 'left',
            weight: '600'
        });
        engine.drawText(`m=${this.size}, k=${this.hashCount}`, logicalWidth - 150, 30, {
            align: 'left',
            size: '10px',
            color: colors.textMuted
        });

        // Show status
        const filled = this.bits.filter(b => b === 1).length;
        const fillPercent = (filled / this.size * 100).toFixed(0);
        engine.drawText(`Filled: ${filled}/${this.size} (${fillPercent}%)`, logicalWidth / 2, logicalHeight - 30, {
            size: '12px',
            color: colors.textMuted
        });
    }
};

window.bloomFilterVisualizer = bloomFilterVisualizer;