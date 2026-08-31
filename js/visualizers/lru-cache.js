const lruCacheVisualizer = {
    capacity: 5,
    cache: new Map(),
    order: [],
    frameId: null,

    init() {
        this.setupButtons();
        this.reset();
        this.startRenderLoop();
        this.updateStatusBar('Ready');
        this.updateSizeBadge();
    },

    reset() {
        const capacityInput = document.getElementById('lruCapacity');
        this.capacity = parseInt(capacityInput.value) || 5;
        this.cache = new Map();
        this.order = [];
        this.updateSizeBadge();
    },

    setupButtons() {
        const btnPut = document.getElementById('btnLRUPut');
        const btnGet = document.getElementById('btnLRUGet');
        const btnReset = document.getElementById('btnLRUReset');
        const btnRandom = document.getElementById('btnRandom');
        const keyInput = document.getElementById('lruKey');
        const valueInput = document.getElementById('lruValue');
        const capacityInput = document.getElementById('lruCapacity');

        if (capacityInput) {
            capacityInput.onchange = () => {
                this.capacity = parseInt(capacityInput.value) || 5;
                this.reset();
                engine.toast(`Capacity set to ${this.capacity}`, 'info');
            };
        }

        if (btnPut) {
            btnPut.onclick = () => {
                const key = keyInput.value.trim();
                const value = valueInput.value.trim();
                if (key && value) {
                    this.put(key, value);
                    this.updateStatusBar(`Put (${key}, ${value})`);
                    this.updateSizeBadge();
                    engine.toast(`Put (${key}, ${value})`, 'success');
                    keyInput.value = '';
                    valueInput.value = '';
                } else {
                    engine.toast('Please enter both key and value', 'error');
                }
            };
        }

        if (btnGet) {
            btnGet.onclick = () => {
                const key = keyInput.value.trim();
                if (key) {
                    const value = this.get(key);
                    if (value !== null) {
                        engine.toast(`Get ${key} = ${value}`, 'success');
                        this.updateStatusBar(`Get ${key} = ${value}`);
                        this.updateSizeBadge();
                    } else {
                        engine.toast(`Key "${key}" not found`, 'error');
                        this.updateStatusBar(`Key "${key}" not found`);
                    }
                    keyInput.value = '';
                } else {
                    engine.toast('Please enter a key', 'error');
                }
            };
        }

        if (btnReset) {
            btnReset.onclick = () => {
                this.reset();
                const defaults = [
                    ['A', 'Apple'],
                    ['B', 'Banana'],
                    ['C', 'Cherry'],
                    ['D', 'Date'],
                    ['E', 'Elderberry']
                ];
                defaults.forEach(([k, v]) => this.put(k, v));
                this.updateStatusBar('Reset to default');
                this.updateSizeBadge();
                engine.toast('Reset to default LRU cache', 'info');
            };
        }

        if (btnRandom) {
            btnRandom.onclick = () => {
                this.reset();
                const keys = ['user1', 'user2', 'user3', 'admin', 'guest', 'dev', 'test'];
                const values = ['Alice', 'Bob', 'Charlie', 'Dave', 'Eve', 'Frank', 'Grace'];
                const num = Math.min(this.capacity, Math.floor(Math.random() * 3) + 3);
                for (let i = 0; i < num; i++) {
                    const k = keys[i % keys.length];
                    const v = values[i % values.length];
                    this.put(k, v);
                }
                this.updateStatusBar('Random LRU cache generated');
                this.updateSizeBadge();
                engine.toast('Random LRU cache generated', 'success');
            };
        }

        // Playback controls (placeholder)
        const btnPlay = document.getElementById('btnPlayPause');
        const btnStepF = document.getElementById('btnStepForward');
        const btnStepB = document.getElementById('btnStepBack');
        if (btnPlay) {
            btnPlay.onclick = () => {
                engine.toast('Playback not supported for LRU cache', 'info');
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

    put(key, value) {
        if (this.cache.has(key)) {
            const idx = this.order.indexOf(key);
            this.order.splice(idx, 1);
        } else if (this.order.length >= this.capacity) {
            const lruKey = this.order.shift();
            this.cache.delete(lruKey);
        }
        this.cache.set(key, value);
        this.order.push(key);
    },

    get(key) {
        if (!this.cache.has(key)) return null;
        const idx = this.order.indexOf(key);
        this.order.splice(idx, 1);
        this.order.push(key);
        return this.cache.get(key);
    },

    updateStatusBar(msg) {
        const statusMsg = document.getElementById('statusMsg');
        if (statusMsg) statusMsg.innerText = msg || 'Ready';
    },

    updateSizeBadge() {
        const badge = document.getElementById('sizeBadge');
        if (badge) {
            badge.innerText = `Items: ${this.cache.size}/${this.capacity}`;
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

        if (this.cache.size === 0) {
            engine.drawText('Empty LRU Cache', logicalWidth / 2, logicalHeight / 2, {
                size: '18px',
                color: colors.textMuted
            });
            return;
        }

        const itemWidth = Math.min(120, (logicalWidth - 80) / this.capacity);
        const itemHeight = 70;
        const startX = (logicalWidth - Math.min(this.cache.size, this.capacity) * itemWidth) / 2;
        const startY = logicalHeight / 2 - itemHeight / 2;

        // Draw LRU order label
        engine.drawText('Most Recent →', startX + Math.min(this.cache.size, this.capacity) * itemWidth / 2, startY - 30, {
            size: '12px',
            color: colors.textMuted,
            align: 'center'
        });

        // Draw cache items in order (most recent at end)
        this.order.forEach((key, idx) => {
            const x = startX + idx * itemWidth;
            const value = this.cache.get(key);
            const isMostRecent = idx === this.order.length - 1;

            // Draw item
            engine.drawRect(x, startY, itemWidth - 4, itemHeight, {
                fill: isMostRecent ? colors.primary : colors.surface,
                stroke: isMostRecent ? colors.primary : colors.border,
                lineWidth: isMostRecent ? 2.5 : 1.5,
                radius: 6,
                shadow: isMostRecent
            });

            // Draw key
            engine.drawText(key, x + itemWidth / 2, startY + itemHeight / 2 - 8, {
                size: '14px',
                color: isMostRecent ? '#fff' : colors.textMain,
                weight: '600'
            });

            // Draw value
            engine.drawText(value, x + itemWidth / 2, startY + itemHeight / 2 + 14, {
                size: '12px',
                color: isMostRecent ? 'rgba(255,255,255,0.8)' : colors.textMuted
            });

            // Draw order number
            engine.drawText(`#${idx + 1}`, x + 8, startY + 12, {
                size: '9px',
                color: isMostRecent ? 'rgba(255,255,255,0.5)' : colors.textMuted
            });

            // Draw arrow between items
            if (idx < this.order.length - 1) {
                engine.drawArrow(x + itemWidth, startY + itemHeight / 2,
                                x + itemWidth + 4, startY + itemHeight / 2, {
                    color: colors.border,
                    headSize: 6,
                    lineWidth: 1.5
                });
            }
        });

        // Legend
        engine.drawText('LRU Cache', 50, 30, {
            align: 'left',
            weight: '600'
        });
        engine.drawText(`Capacity: ${this.capacity}`, logicalWidth - 130, 30, {
            align: 'left',
            size: '10px',
            color: colors.textMuted
        });

        // Show LRU indicator
        if (this.order.length > 1) {
            engine.drawText('← LRU', startX + 20, startY + itemHeight + 20, {
                size: '10px',
                color: colors.textMuted
            });
            engine.drawText('MRU →', startX + (this.order.length - 1) * itemWidth - 40, startY + itemHeight + 20, {
                size: '10px',
                color: colors.textMuted
            });
        }
    }
};

window.lruCacheVisualizer = lruCacheVisualizer;