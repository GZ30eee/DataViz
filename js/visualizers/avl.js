const avlVisualizer = {
    root: null,
    size: 0,
    frameId: null,

    init() {
        this.reset();
        this.setupButtons();
        this.startRenderLoop();
        this.updateStatusBar('Ready');
        this.updateSizeBadge();
    },

    reset() {
        this.root = null;
        this.size = 0;
        this.updateSizeBadge();
    },

    setupButtons() {
        const btnInsert = document.getElementById('btnAVLInsert');
        const btnSearch = document.getElementById('btnAVLSearch');
        const btnDelete = document.getElementById('btnAVLDelete');
        const btnReset = document.getElementById('btnAVLReset');
        const btnRandom = document.getElementById('btnRandom');
        const valInput = document.getElementById('avlVal');

        if (btnInsert) {
            btnInsert.onclick = () => {
                const val = parseInt(valInput.value);
                if (!isNaN(val)) {
                    this.root = this.insert(this.root, val);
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
                    const oldSize = this.size;
                    this.root = this.delete(this.root, val);
                    if (this.size < oldSize) {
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
                [10, 5, 15, 3, 7, 12, 17].forEach(v => {
                    this.root = this.insert(this.root, v);
                });
                this.updateStatusBar('Reset to default');
                this.updateSizeBadge();
                engine.toast('Reset to default AVL tree', 'info');
            };
        }

        if (btnRandom) {
            btnRandom.onclick = () => {
                this.reset();
                const nums = [];
                for (let i = 0; i < 7; i++) {
                    let n;
                    do {
                        n = Math.floor(Math.random() * 90) + 10;
                    } while (nums.includes(n));
                    nums.push(n);
                    this.root = this.insert(this.root, n);
                }
                this.updateStatusBar('Random AVL tree generated');
                this.updateSizeBadge();
                engine.toast('Random AVL tree generated', 'success');
            };
        }

        // Playback controls (placeholder)
        const btnPlay = document.getElementById('btnPlayPause');
        const btnStepF = document.getElementById('btnStepForward');
        const btnStepB = document.getElementById('btnStepBack');
        if (btnPlay) {
            btnPlay.onclick = () => {
                engine.toast('Playback not supported for AVL tree', 'info');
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

    getHeight(node) {
        return node ? node.height : 0;
    },

    getBalance(node) {
        return node ? this.getHeight(node.left) - this.getHeight(node.right) : 0;
    },

    rotateRight(y) {
        const x = y.left;
        const T2 = x.right;
        x.right = y;
        y.left = T2;
        y.height = Math.max(this.getHeight(y.left), this.getHeight(y.right)) + 1;
        x.height = Math.max(this.getHeight(x.left), this.getHeight(x.right)) + 1;
        return x;
    },

    rotateLeft(x) {
        const y = x.right;
        const T2 = y.left;
        y.left = x;
        x.right = T2;
        x.height = Math.max(this.getHeight(x.left), this.getHeight(x.right)) + 1;
        y.height = Math.max(this.getHeight(y.left), this.getHeight(y.right)) + 1;
        return y;
    },

    insert(node, val) {
        if (!node) {
            this.size++;
            return { val, left: null, right: null, height: 1 };
        }
        if (val < node.val) {
            node.left = this.insert(node.left, val);
        } else if (val > node.val) {
            node.right = this.insert(node.right, val);
        } else {
            return node;
        }

        node.height = Math.max(this.getHeight(node.left), this.getHeight(node.right)) + 1;
        const balance = this.getBalance(node);

        // Left Left
        if (balance > 1 && val < node.left.val) {
            return this.rotateRight(node);
        }
        // Right Right
        if (balance < -1 && val > node.right.val) {
            return this.rotateLeft(node);
        }
        // Left Right
        if (balance > 1 && val > node.left.val) {
            node.left = this.rotateLeft(node.left);
            return this.rotateRight(node);
        }
        // Right Left
        if (balance < -1 && val < node.right.val) {
            node.right = this.rotateRight(node.right);
            return this.rotateLeft(node);
        }
        return node;
    },

    search(node, val) {
        if (!node) return false;
        if (val === node.val) return true;
        if (val < node.val) return this.search(node.left, val);
        return this.search(node.right, val);
    },

    delete(node, val) {
        if (!node) return null;

        if (val < node.val) {
            node.left = this.delete(node.left, val);
        } else if (val > node.val) {
            node.right = this.delete(node.right, val);
        } else {
            if (!node.left || !node.right) {
                const temp = node.left || node.right;
                if (!temp) {
                    this.size--;
                    return null;
                }
                this.size--;
                return temp;
            }
            const minNode = this.getMin(node.right);
            node.val = minNode.val;
            node.right = this.delete(node.right, minNode.val);
        }

        if (!node) return null;
        node.height = Math.max(this.getHeight(node.left), this.getHeight(node.right)) + 1;
        const balance = this.getBalance(node);

        // Balance the tree
        if (balance > 1 && this.getBalance(node.left) >= 0) {
            return this.rotateRight(node);
        }
        if (balance > 1 && this.getBalance(node.left) < 0) {
            node.left = this.rotateLeft(node.left);
            return this.rotateRight(node);
        }
        if (balance < -1 && this.getBalance(node.right) <= 0) {
            return this.rotateLeft(node);
        }
        if (balance < -1 && this.getBalance(node.right) > 0) {
            node.right = this.rotateRight(node.right);
            return this.rotateLeft(node);
        }
        return node;
    },

    getMin(node) {
        while (node.left) node = node.left;
        return node;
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

        if (!this.root) {
            engine.drawText('Empty tree', logicalWidth / 2, logicalHeight / 2, {
                size: '18px',
                color: colors.textMuted
            });
            return;
        }

        const getTreeHeight = (node) => {
            if (!node) return 0;
            return 1 + Math.max(getTreeHeight(node.left), getTreeHeight(node.right));
        };

        const treeHeight = getTreeHeight(this.root);
        const nodeRadius = 20;
        const levelHeight = 80;

        const drawNode = (node, x, y, level) => {
            if (!node) return;
            const spacing = Math.max(40, 80 / Math.pow(1.5, level));
            const childOffset = spacing;
            const ctx = engine.ctx;

            // Draw edges
            if (node.left) {
                ctx.beginPath();
                ctx.moveTo(x, y + nodeRadius);
                ctx.lineTo(x - childOffset, y + levelHeight - nodeRadius);
                ctx.strokeStyle = colors.border;
                ctx.lineWidth = 1.5;
                ctx.stroke();
                drawNode(node.left, x - childOffset, y + levelHeight, level + 1);
            }
            if (node.right) {
                ctx.beginPath();
                ctx.moveTo(x, y + nodeRadius);
                ctx.lineTo(x + childOffset, y + levelHeight - nodeRadius);
                ctx.strokeStyle = colors.border;
                ctx.lineWidth = 1.5;
                ctx.stroke();
                drawNode(node.right, x + childOffset, y + levelHeight, level + 1);
            }

            // Draw node
            engine.drawCircle(x, y, nodeRadius, {
                fill: colors.surface,
                stroke: colors.primary,
                lineWidth: 2
            });
            engine.drawText(String(node.val), x, y, {
                size: '14px',
                color: colors.textMain,
                weight: '500'
            });
            
            // Show balance factor
            const balance = this.getBalance(node);
            engine.drawText(`h=${node.height}`, x, y + nodeRadius + 15, {
                size: '9px',
                color: colors.textMuted
            });
            if (balance !== 0) {
                engine.drawText(`b=${balance}`, x, y - nodeRadius - 10, {
                    size: '9px',
                    color: balance > 0 ? '#2e7d32' : '#d32f2f'
                });
            }
        };

        const startX = logicalWidth / 2;
        const startY = 60;
        drawNode(this.root, startX, startY, 0);

        // Legend
        engine.drawText('AVL Tree (Self-Balancing BST)', 50, 30, {
            align: 'left',
            weight: '600'
        });
        engine.drawText('h=height, b=balance factor', logicalWidth - 180, 30, {
            align: 'left',
            size: '10px',
            color: colors.textMuted
        });
    }
};

window.avlVisualizer = avlVisualizer;