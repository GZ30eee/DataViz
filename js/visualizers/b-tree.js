const bTreeVisualizer = {
    root: null,
    t: 3,
    keyCount: 0,
    frameId: null,

    init() {
        this.setupButtons();
        this.reset();
        this.startRenderLoop();
        this.updateStatusBar('Ready');
        this.updateSizeBadge();
    },

    reset() {
        this.root = null;
        this.keyCount = 0;
        this.updateSizeBadge();
        const degreeInput = document.getElementById('bTreeDegree');
        if (degreeInput) {
            this.t = parseInt(degreeInput.value) || 3;
        }
    },

    setupButtons() {
        const btnInsert = document.getElementById('btnBTreeInsert');
        const btnSearch = document.getElementById('btnBTreeSearch');
        const btnDelete = document.getElementById('btnBTreeDelete');
        const btnReset = document.getElementById('btnBTreeReset');
        const btnRandom = document.getElementById('btnRandom');
        const valInput = document.getElementById('bTreeVal');
        const degreeInput = document.getElementById('bTreeDegree');

        if (degreeInput) {
            degreeInput.onchange = () => {
                this.t = parseInt(degreeInput.value) || 3;
                this.reset();
                engine.toast(`Degree set to ${this.t}`, 'info');
            };
        }

        if (btnInsert) {
            btnInsert.onclick = () => {
                const val = parseInt(valInput.value);
                if (!isNaN(val)) {
                    if (!this.root) {
                        this.root = { keys: [val], children: [], isLeaf: true };
                        this.keyCount++;
                    } else {
                        this.root = this.insert(this.root, val);
                    }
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
                    const found = this.search(this.root, val);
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
                    if (this.root) {
                        this.root = this.delete(this.root, val);
                        if (this.root && this.root.keys.length === 0) {
                            this.root = this.root.children[0] || null;
                        }
                        this.updateStatusBar(`Deleted ${val}`);
                        engine.toast(`Deleted ${val}`, 'success');
                        this.updateSizeBadge();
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
                [10, 20, 5, 15, 25, 30, 35, 40, 45, 50].forEach(v => {
                    if (!this.root) {
                        this.root = { keys: [v], children: [], isLeaf: true };
                        this.keyCount++;
                    } else {
                        this.root = this.insert(this.root, v);
                    }
                });
                this.updateStatusBar('Reset to default');
                this.updateSizeBadge();
                engine.toast('Reset to default B-Tree', 'info');
            };
        }

        if (btnRandom) {
            btnRandom.onclick = () => {
                this.reset();
                const nums = [];
                for (let i = 0; i < 12; i++) {
                    let n;
                    do {
                        n = Math.floor(Math.random() * 90) + 10;
                    } while (nums.includes(n));
                    nums.push(n);
                    if (!this.root) {
                        this.root = { keys: [n], children: [], isLeaf: true };
                        this.keyCount++;
                    } else {
                        this.root = this.insert(this.root, n);
                    }
                }
                this.updateStatusBar('Random B-Tree generated');
                this.updateSizeBadge();
                engine.toast('Random B-Tree generated', 'success');
            };
        }

        // Playback controls (placeholder)
        const btnPlay = document.getElementById('btnPlayPause');
        const btnStepF = document.getElementById('btnStepForward');
        const btnStepB = document.getElementById('btnStepBack');
        if (btnPlay) {
            btnPlay.onclick = () => {
                engine.toast('Playback not supported for B-Tree', 'info');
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

    splitChild(parent, index) {
        const node = parent.children[index];
        const mid = Math.floor(node.keys.length / 2);
        const newChild = { keys: node.keys.splice(mid + 1), children: [], isLeaf: node.isLeaf };
        if (!node.isLeaf) {
            newChild.children = node.children.splice(mid + 1);
        }
        parent.keys.splice(index, 0, node.keys.pop());
        parent.children.splice(index + 1, 0, newChild);
    },

    insertNonFull(node, val) {
        let i = node.keys.length - 1;
        if (node.isLeaf) {
            while (i >= 0 && val < node.keys[i]) {
                i--;
            }
            node.keys.splice(i + 1, 0, val);
            this.keyCount++;
        } else {
            while (i >= 0 && val < node.keys[i]) {
                i--;
            }
            i++;
            if (node.children[i].keys.length === 2 * this.t - 1) {
                this.splitChild(node, i);
                if (val > node.keys[i]) i++;
            }
            this.insertNonFull(node.children[i], val);
        }
    },

    insert(node, val) {
        if (node.keys.length === 2 * this.t - 1) {
            const newRoot = { keys: [], children: [node], isLeaf: false };
            this.splitChild(newRoot, 0);
            this.insertNonFull(newRoot, val);
            return newRoot;
        }
        this.insertNonFull(node, val);
        return node;
    },

    search(node, val) {
        if (!node) return false;
        let i = 0;
        while (i < node.keys.length && val > node.keys[i]) i++;
        if (i < node.keys.length && val === node.keys[i]) return true;
        if (node.isLeaf) return false;
        return this.search(node.children[i], val);
    },

    delete(node, val) {
        let i = 0;
        while (i < node.keys.length && val > node.keys[i]) i++;
        
        if (i < node.keys.length && val === node.keys[i]) {
            if (node.isLeaf) {
                node.keys.splice(i, 1);
                this.keyCount--;
                return node;
            }
            let successor = node.children[i + 1];
            while (!successor.isLeaf) {
                successor = successor.children[0];
            }
            node.keys[i] = successor.keys[0];
            this.delete(node.children[i + 1], successor.keys[0]);
            return node;
        }
        
        if (node.isLeaf) return node;
        
        const child = node.children[i];
        if (child.keys.length <= this.t - 1) {
            return node;
        }
        this.delete(child, val);
        return node;
    },

    updateStatusBar(msg) {
        const statusMsg = document.getElementById('statusMsg');
        if (statusMsg) statusMsg.innerText = msg || 'Ready';
    },

    updateSizeBadge() {
        const badge = document.getElementById('sizeBadge');
        if (badge) {
            badge.innerText = `Keys: ${this.keyCount}`;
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

        if (!this.root) {
            engine.drawText('Empty B-Tree', logicalWidth / 2, logicalHeight / 2, {
                size: '18px',
                color: colors.textMuted
            });
            return;
        }

        const getHeight = (node) => {
            if (!node || node.isLeaf) return 1;
            return 1 + getHeight(node.children[0]);
        };

        const treeHeight = getHeight(this.root);
        const levelHeight = 70;

        const drawNode = (node, x, y, level) => {
            if (!node) return;
            
            const keyWidth = 32;
            const padding = 8;
            const totalWidth = node.keys.length * (keyWidth + padding) - padding + 20;
            const startX = x - totalWidth / 2;

            // Draw node box
            engine.drawRect(startX, y - 20, totalWidth, 40, {
                fill: colors.surface,
                stroke: colors.primary,
                lineWidth: 2,
                radius: 4,
                shadow: true
            });

            // Draw keys
            node.keys.forEach((key, idx) => {
                const kx = startX + 10 + idx * (keyWidth + padding) + keyWidth / 2;
                engine.drawText(String(key), kx, y, {
                    size: '12px',
                    color: colors.textMain,
                    weight: '500'
                });
            });

            // Draw children
            if (!node.isLeaf) {
                const spacing = totalWidth + 30;
                const childStartX = x - (node.children.length - 1) * spacing / 2;
                const ctx = engine.ctx;
                node.children.forEach((child, idx) => {
                    const childX = childStartX + idx * spacing;
                    const childY = y + levelHeight;
                    ctx.beginPath();
                    ctx.moveTo(x, y + 20);
                    ctx.lineTo(childX, childY - 20);
                    ctx.strokeStyle = colors.border;
                    ctx.lineWidth = 1.5;
                    ctx.stroke();
                    drawNode(child, childX, childY, level + 1);
                });
            }
        };

        const startX = logicalWidth / 2;
        const startY = 60;
        drawNode(this.root, startX, startY, 0);

        engine.drawText('B-Tree', 50, 30, {
            align: 'left',
            weight: '600'
        });
        engine.drawText(`t=${this.t}`, logicalWidth - 80, 30, {
            align: 'left',
            size: '10px',
            color: colors.textMuted
        });
    }
};

window.bTreeVisualizer = bTreeVisualizer;