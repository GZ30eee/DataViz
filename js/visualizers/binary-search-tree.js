/* Binary Search Tree Visualizer Logic — with status bar, dynamic layout, and theme support */

const bstVisualizer = {
    nodeRadius: 20,
    vGap: 80,
    hGap: 160, // will be adjusted based on tree depth
    frameId: null,

    currentState: {
        root: null,
        message: 'Initial BST created'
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
        this.reset(); // load default tree
        this.startRenderLoop();
    },

    reset() {
        let currentRoot = null;
        [50, 30, 70, 20, 40, 60, 80].forEach(val => {
            currentRoot = this._insertNodeLogic(currentRoot, { value: val, left: null, right: null });
        });
        engine.animation.addState({ root: currentRoot, message: 'Default BST loaded' });
        this.resetPlaybackUI();
    },

    setupButtons() {
        const btnInsert = document.getElementById('btnBSTInsert');
        const btnSearch = document.getElementById('btnBSTSearch');
        const btnDelete = document.getElementById('btnBSTDelete');
        const btnReset = document.getElementById('btnBSTReset');
        const btnRandom = document.getElementById('btnRandom');
        const valInput = document.getElementById('bstVal');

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

        // Insert
        if (btnInsert) {
            btnInsert.onclick = () => {
                const val = parseInt(valInput.value);
                if (!isNaN(val)) {
                    let newRoot = JSON.parse(JSON.stringify(this.currentState.root));
                    newRoot = this._insertNodeLogic(newRoot, { value: val, left: null, right: null });
                    engine.animation.addState({ root: newRoot, message: `Inserted ${val}` });
                    this.resetPlaybackUI();
                    valInput.value = '';
                } else {
                    engine.toast('Please enter a valid number', 'error');
                }
            };
        }

        // Search
        if (btnSearch) {
            btnSearch.onclick = () => {
                const val = parseInt(valInput.value);
                if (!isNaN(val)) {
                    const found = this.search(this.currentState.root, val);
                    if (found) {
                        engine.toast(`Found ${val} in BST`, 'success');
                    } else {
                        engine.toast(`${val} not found`, 'error');
                        engine.shakeCanvas();
                    }
                } else {
                    engine.toast('Please enter a valid number', 'error');
                }
            };
        }

        // Delete
        if (btnDelete) {
            btnDelete.onclick = () => {
                const val = parseInt(valInput.value);
                if (!isNaN(val)) {
                    let newRoot = JSON.parse(JSON.stringify(this.currentState.root));
                    const oldSize = this.countNodes(newRoot);
                    newRoot = this.deleteNode(newRoot, val);
                    const newSize = this.countNodes(newRoot);
                    if (newSize === oldSize) {
                        engine.toast(`Value ${val} not found for deletion`, 'error');
                        engine.shakeCanvas();
                    } else {
                        engine.animation.addState({ root: newRoot, message: `Deleted ${val}` });
                        this.resetPlaybackUI();
                    }
                    valInput.value = '';
                } else {
                    engine.toast('Please enter a valid number', 'error');
                }
            };
        }

        // Random
        if (btnRandom) {
            btnRandom.onclick = () => {
                let newRoot = null;
                const size = Math.floor(Math.random() * 5) + 5;
                const vals = new Set();
                while (vals.size < size) vals.add(Math.floor(Math.random() * 99) + 1);
                vals.forEach(v => {
                    newRoot = this._insertNodeLogic(newRoot, { value: v, left: null, right: null });
                });
                engine.animation.addState({ root: newRoot, message: 'Random BST generated' });
                this.resetPlaybackUI();
            };
        }

        // Reset
        if (btnReset) {
            btnReset.onclick = () => {
                this.reset();
                // also reset type dropdown if any
                engine.toast('BST reset');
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
            const n = this.countNodes(this.currentState.root);
            badge.innerText = `n = ${n}`;
        }
    },

    countNodes(node) {
        if (!node) return 0;
        return 1 + this.countNodes(node.left) + this.countNodes(node.right);
    },

    _insertNodeLogic(node, newNode) {
        if (!node) return newNode;
        if (newNode.value < node.value) {
            node.left = this._insertNodeLogic(node.left, newNode);
        } else if (newNode.value > node.value) {
            node.right = this._insertNodeLogic(node.right, newNode);
        }
        return node;
    },

    search(node, val) {
        if (!node) return false;
        if (val === node.value) return true;
        if (val < node.value) return this.search(node.left, val);
        return this.search(node.right, val);
    },

    deleteNode(node, val) {
        if (!node) return null;
        if (val < node.value) {
            node.left = this.deleteNode(node.left, val);
            return node;
        } else if (val > node.value) {
            node.right = this.deleteNode(node.right, val);
            return node;
        } else {
            // Case 1: No child
            if (!node.left && !node.right) return null;
            // Case 2: One child
            if (!node.left) return node.right;
            if (!node.right) return node.left;
            // Case 3: Two children
            let temp = this.findMin(node.right);
            node.value = temp.value;
            node.right = this.deleteNode(node.right, temp.value);
            return node;
        }
    },

    findMin(node) {
        while (node.left) node = node.left;
        return node;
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

    // compute tree depth for layout
    getDepth(node) {
        if (!node) return 0;
        return 1 + Math.max(this.getDepth(node.left), this.getDepth(node.right));
    },

    draw() {
        engine.clear();
        const { ctx, colors } = engine;
        const root = this.currentState.root;
        if (!root) {
            // show empty message
            engine.drawText('(empty tree)', engine.canvas.width / (2 * (window.devicePixelRatio || 1)), 200, {
                color: colors.textMuted,
                size: '20px'
            });
            // legend
            engine.drawText('Binary Search Tree (BST)', 50, 50, { align: 'left', weight: '600' });
            engine.drawText(`Step: ${engine.animation.currentIndex + 1} / ${engine.animation.states.length}`, 50, 80, { align: 'left', color: colors.textMuted });
            return;
        }

        // Compute logical width
        const dpr = window.devicePixelRatio || 1;
        const logicalWidth = engine.canvas.width / dpr;
        const startX = logicalWidth / 2;

        // adjust horizontal gap based on tree depth to prevent overlap
        const depth = this.getDepth(root);
        // hGap = max(120, min(200, (logicalWidth - 100) / (2^(depth-1)) ) )
        let hGap = Math.min(200, Math.max(120, (logicalWidth - 100) / (Math.pow(2, depth-1)) ));
        if (depth <= 1) hGap = 160; // default

        this.drawNode(root, startX, 100, hGap);

        // Legend
        engine.drawText('Binary Search Tree (BST)', 50, 50, { align: 'left', weight: '600' });
        engine.drawText(`Step: ${engine.animation.currentIndex + 1} / ${engine.animation.states.length}`, 50, 80, { align: 'left', color: colors.textMuted });
    },

    drawNode(node, x, y, hGap) {
        const { colors } = engine;
        
        // Draw connections (edges) first so they are behind nodes
        if (node.left) {
            const childX = x - hGap;
            const childY = y + this.vGap;
            // draw line from center of parent to center of child, but with offset to avoid arrow overlapping circle
            const startX = x;
            const startY = y + this.nodeRadius * 0.7; // start from just below center
            const endX = childX;
            const endY = childY - this.nodeRadius * 0.7;
            engine.drawArrow(startX, startY, endX, endY, {
                color: colors.border,
                headSize: 8,
                lineWidth: 1.5
            });
            this.drawNode(node.left, childX, childY, hGap / 1.8);
        }
        if (node.right) {
            const childX = x + hGap;
            const childY = y + this.vGap;
            const startX = x;
            const startY = y + this.nodeRadius * 0.7;
            const endX = childX;
            const endY = childY - this.nodeRadius * 0.7;
            engine.drawArrow(startX, startY, endX, endY, {
                color: colors.border,
                headSize: 8,
                lineWidth: 1.5
            });
            this.drawNode(node.right, childX, childY, hGap / 1.8);
        }

        // Draw Node Circle
        engine.drawCircle(x, y, this.nodeRadius, {
            fill: colors.surface,
            stroke: colors.primary,
            lineWidth: 2,
            shadow: true
        });

        // Draw Value
        engine.drawText(node.value.toString(), x, y, {
            weight: '600',
            size: '14px',
            color: colors.textMain
        });
    }
};

window.bstVisualizer = bstVisualizer;