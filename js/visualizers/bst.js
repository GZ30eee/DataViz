/* Binary Search Tree Visualizer Logic */

const bstVisualizer = {
    root: null,
    nodeRadius: 20,
    vGap: 80,
    hGapScale: 200,
    frameId: null,

    init() {
        this.setupButtons();
        this.reset();
        this.animate();
    },

    reset() {
        this.root = null;
        [50, 30, 70, 20, 40, 60, 80].forEach(val => this.insert(val));
    },

    setupButtons() {
        const btnInsert = document.getElementById('btnBSTInsert');
        const btnSearch = document.getElementById('btnBSTSearch');
        const btnDelete = document.getElementById('btnBSTDelete');
        const btnReset = document.getElementById('btnBSTReset');

        if (btnInsert) btnInsert.onclick = () => {
            const val = parseInt(document.getElementById('bstVal').value);
            if (!isNaN(val)) {
                this.insert(val);
                engine.toast(`Inserted ${val} into BST`);
            }
        };

        if (btnSearch) btnSearch.onclick = () => {
            const val = parseInt(document.getElementById('bstVal').value);
            if (!isNaN(val)) {
                const found = this.search(this.root, val);
                if (found) {
                    engine.toast(`Found ${val} in BST`, 'success');
                } else {
                    engine.toast(`${val} not found`, 'error');
                }
            }
        };

        if (btnDelete) btnDelete.onclick = () => {
            const val = parseInt(document.getElementById('bstVal').value);
            if (!isNaN(val)) {
                this.root = this.deleteNode(this.root, val);
                engine.toast(`Deleted ${val} from BST`);
            }
        };

        const btnRandom = document.getElementById('btnRandom');
        if (btnRandom) btnRandom.onclick = () => {
            this.root = null;
            const size = Math.floor(Math.random() * 5) + 5;
            const vals = new Set();
            while(vals.size < size) vals.add(Math.floor(Math.random() * 99) + 1);
            vals.forEach(v => this.insert(v));
            engine.toast('Generated random BST');
        };

        if (btnReset) btnReset.onclick = () => {
            this.reset();
            engine.toast('Reset BST');
        };
    },

    insert(val) {
        const newNode = { value: val, left: null, right: null };
        if (!this.root) {
            this.root = newNode;
        } else {
            this._insertNode(this.root, newNode);
        }
    },

    _insertNode(node, newNode) {
        if (newNode.value < node.value) {
            if (!node.left) node.left = newNode;
            else this._insertNode(node.left, newNode);
        } else if (newNode.value > node.value) {
            if (!node.right) node.right = newNode;
            else this._insertNode(node.right, newNode);
        }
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

    animate() {
        this.draw();
        this.frameId = requestAnimationFrame(() => this.animate());
    },

    stop() {
        cancelAnimationFrame(this.frameId);
    },

    draw() {
        engine.clear();
        const { ctx, colors } = engine;
        const centerX = engine.canvas.width / 4; // Mid-point
        
        if (this.root) {
            this.drawNode(this.root, 400, 100, 200);
        }

        // Legend
        engine.drawText(`Binary Search Tree (BST)`, 50, 50, { align: 'left', weight: '600' });
    },

    drawNode(node, x, y, hGap) {
        const { colors } = engine;
        
        // Draw connections
        if (node.left) {
            engine.drawArrow(x, y, x - hGap, y + this.vGap, { color: colors.border });
            this.drawNode(node.left, x - hGap, y + this.vGap, hGap / 2);
        }
        if (node.right) {
            engine.drawArrow(x, y, x + hGap, y + this.vGap, { color: colors.border });
            this.drawNode(node.right, x + hGap, y + this.vGap, hGap / 2);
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
            size: '14px'
        });
    }
};

window.bstVisualizer = bstVisualizer;
