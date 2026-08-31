const skipListVisualizer = {
    head: null,
    maxLevel: 4,
    size: 0,
    frameId: null,

    init() {
        this.setupButtons();
        this.reset();
        this.startRenderLoop();
        this.updateStatusBar('Ready');
        this.updateSizeBadge();
    },

    reset() {
        this.head = { val: -Infinity, next: [], prev: [] };
        for (let i = 0; i <= this.maxLevel; i++) {
            this.head.next[i] = null;
            this.head.prev[i] = null;
        }
        this.size = 0;
        this.updateSizeBadge();
    },

    randomLevel() {
        let level = 0;
        while (level < this.maxLevel && Math.random() < 0.5) {
            level++;
        }
        return level;
    },

    setupButtons() {
        const btnInsert = document.getElementById('btnSkipInsert');
        const btnSearch = document.getElementById('btnSkipSearch');
        const btnDelete = document.getElementById('btnSkipDelete');
        const btnReset = document.getElementById('btnSkipReset');
        const btnRandom = document.getElementById('btnRandom');
        const valInput = document.getElementById('skipVal');

        if (btnInsert) {
            btnInsert.onclick = () => {
                const val = parseInt(valInput.value);
                if (!isNaN(val)) {
                    this.insert(val);
                    this.updateStatusBar(`Inserted ${val}`);
                    engine.toast(`Inserted ${val}`, 'success');
                    this.updateSizeBadge();
                    valInput.value = '';
                } else {
                    engine.toast('Please enter a valid number', 'error');
                }
            };
        }

        if (btnSearch) {
            btnSearch.onclick = () => {
                const val = parseInt(valInput.value);
                if (!isNaN(val)) {
                    const found = this.search(val);
                    if (found) {
                        engine.toast(`Found ${val}`, 'success');
                        this.updateStatusBar(`Found ${val}`);
                    } else {
                        engine.toast(`${val} not found`, 'error');
                        this.updateStatusBar(`${val} not found`);
                    }
                    valInput.value = '';
                } else {
                    engine.toast('Please enter a valid number', 'error');
                }
            };
        }

        if (btnDelete) {
            btnDelete.onclick = () => {
                const val = parseInt(valInput.value);
                if (!isNaN(val)) {
                    const deleted = this.delete(val);
                    if (deleted) {
                        engine.toast(`Deleted ${val}`, 'success');
                        this.updateStatusBar(`Deleted ${val}`);
                        this.updateSizeBadge();
                    } else {
                        engine.toast(`${val} not found`, 'error');
                        this.updateStatusBar(`${val} not found for deletion`);
                    }
                    valInput.value = '';
                } else {
                    engine.toast('Please enter a valid number', 'error');
                }
            };
        }

        if (btnReset) {
            btnReset.onclick = () => {
                this.reset();
                [5, 15, 25, 35, 45, 55, 65, 75].forEach(v => this.insert(v));
                this.updateStatusBar('Reset to default');
                this.updateSizeBadge();
                engine.toast('Reset to default skip list', 'info');
            };
        }

        if (btnRandom) {
            btnRandom.onclick = () => {
                this.reset();
                const nums = [];
                for (let i = 0; i < 10; i++) {
                    let n;
                    do {
                        n = Math.floor(Math.random() * 90) + 10;
                    } while (nums.includes(n));
                    nums.push(n);
                    this.insert(n);
                }
                this.updateStatusBar('Random skip list generated');
                this.updateSizeBadge();
                engine.toast('Random skip list generated', 'success');
            };
        }

        // Playback controls (placeholder)
        const btnPlay = document.getElementById('btnPlayPause');
        const btnStepF = document.getElementById('btnStepForward');
        const btnStepB = document.getElementById('btnStepBack');
        if (btnPlay) {
            btnPlay.onclick = () => {
                engine.toast('Playback not supported for skip list', 'info');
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

    insert(val) {
        const update = new Array(this.maxLevel + 1).fill(null);
        let current = this.head;
        for (let i = this.maxLevel; i >= 0; i--) {
            while (current.next[i] && current.next[i].val < val) {
                current = current.next[i];
            }
            update[i] = current;
        }
        const level = this.randomLevel();
        const newNode = { val, next: [], prev: [] };
        for (let i = 0; i <= level; i++) {
            newNode.next[i] = update[i].next[i] || null;
            newNode.prev[i] = update[i];
            if (update[i].next[i]) {
                update[i].next[i].prev[i] = newNode;
            }
            update[i].next[i] = newNode;
        }
        this.size++;
    },

    search(val) {
        let current = this.head;
        for (let i = this.maxLevel; i >= 0; i--) {
            while (current.next[i] && current.next[i].val < val) {
                current = current.next[i];
            }
        }
        current = current.next[0];
        return current && current.val === val;
    },

    delete(val) {
        const update = new Array(this.maxLevel + 1).fill(null);
        let current = this.head;
        for (let i = this.maxLevel; i >= 0; i--) {
            while (current.next[i] && current.next[i].val < val) {
                current = current.next[i];
            }
            update[i] = current;
        }
        current = current.next[0];
        if (!current || current.val !== val) return false;
        for (let i = 0; i <= this.maxLevel; i++) {
            if (update[i].next[i] !== current) break;
            update[i].next[i] = current.next[i];
            if (current.next[i]) {
                current.next[i].prev[i] = update[i];
            }
        }
        this.size--;
        return true;
    },

    updateStatusBar(msg) {
        const statusMsg = document.getElementById('statusMsg');
        if (statusMsg) statusMsg.innerText = msg || 'Ready';
    },

    updateSizeBadge() {
        const badge = document.getElementById('sizeBadge');
        if (badge) {
            badge.innerText = `n = ${this.size}`;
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

        if (this.size === 0) {
            engine.drawText('Empty skip list', logicalWidth / 2, logicalHeight / 2, {
                size: '18px',
                color: colors.textMuted
            });
            return;
        }

        // Collect all nodes
        const nodes = [];
        let current = this.head.next[0];
        while (current) {
            nodes.push(current);
            current = current.next[0];
        }

        const nodeWidth = 50;
        const nodeHeight = 30;
        const levelHeight = 32;
        const startX = Math.max(60, (logicalWidth - nodes.length * (nodeWidth + 10)) / 2);
        const startY = 60;

        // Draw each level
        for (let level = this.maxLevel; level >= 0; level--) {
            const y = startY + (this.maxLevel - level) * levelHeight;
            
            // Draw level label
            engine.drawText(`L${level}`, startX - 35, y + nodeHeight / 2, {
                size: '10px',
                color: colors.textMuted
            });

            // Draw nodes at this level
            let node = this.head.next[level];
            let x = startX;
            
            // Draw head
            engine.drawRect(startX - 10, y, 10, nodeHeight, {
                fill: colors.primary,
                stroke: colors.primary,
                lineWidth: 1,
                radius: 2
            });

            while (node) {
                // Draw node
                const hasNode = node.next[level] !== null || node.prev[level] !== null;
                if (hasNode || level === 0) {
                    engine.drawRect(x, y, nodeWidth, nodeHeight, {
                        fill: level === 0 ? colors.surface : colors.surface,
                        stroke: colors.primary,
                        lineWidth: level === 0 ? 2 : 1,
                        radius: 4,
                        shadow: level === 0
                    });
                    
                    if (level === 0 || nodes.length < 15) {
                        engine.drawText(String(node.val), x + nodeWidth / 2, y + nodeHeight / 2, {
                            size: '10px',
                            color: colors.textMain,
                            weight: '500'
                        });
                    }

                    // Draw arrow to next
                    if (node.next[level]) {
                        engine.drawArrow(x + nodeWidth, y + nodeHeight / 2, 
                                        x + nodeWidth + 10, y + nodeHeight / 2, {
                            color: colors.border,
                            headSize: 6,
                            lineWidth: 1
                        });
                    }
                }
                x += nodeWidth + 10;
                node = node.next[level];
            }
        }

        // Legend
        engine.drawText('Skip List', 50, 30, {
            align: 'left',
            weight: '600'
        });
        engine.drawText(`Levels: ${this.maxLevel + 1}`, logicalWidth - 130, 30, {
            align: 'left',
            size: '10px',
            color: colors.textMuted
        });
    }
};

window.skipListVisualizer = skipListVisualizer;