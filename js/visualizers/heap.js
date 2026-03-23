/* Heap Visualizer Logic */

const heapVisualizer = {
    data: [90, 80, 70, 60, 50, 40, 30],
    type: 'max',
    nodeRadius: 20,
    vGap: 60,
    frameId: null,

    init() {
        this.setupButtons();
        this.animate();
    },

    setupButtons() {
        const btnInsert = document.getElementById('btnHeapInsert');
        const btnExtract = document.getElementById('btnHeapExtract');
        const btnReset = document.getElementById('btnHeapReset');

        if (btnInsert) btnInsert.onclick = () => {
            const val = parseInt(document.getElementById('heapVal').value);
            if (!isNaN(val)) {
                this.insert(val);
                engine.toast(`Inserted ${val} into ${this.type}-heap`);
            }
        };

        if (btnExtract) btnExtract.onclick = () => {
            if (this.data.length > 0) {
                const root = this.extractRoot();
                engine.toast(`Extracted root: ${root}`, 'success');
            } else {
                engine.toast('Heap is empty', 'error');
            }
        };

        const btnRandom = document.getElementById('btnRandom');
        if (btnRandom) btnRandom.onclick = () => {
            const size = Math.floor(Math.random() * 5) + 5;
            this.data = [];
            while(this.data.length < size) this.insert(Math.floor(Math.random() * 99) + 1);
            engine.toast(`Generated random ${this.type}-heap`);
        };

        if (btnReset) btnReset.onclick = () => {
            this.data = [90, 80, 70, 60, 50, 40, 30, 20];
            engine.toast('Reset heap');
        };
    },

    insert(val) {
        this.data.push(val);
        this.bubbleUp();
    },

    bubbleUp() {
        let idx = this.data.length - 1;
        while (idx > 0) {
            let pIdx = Math.floor((idx - 1) / 2);
            if (this.compare(this.data[idx], this.data[pIdx])) {
                [this.data[idx], this.data[pIdx]] = [this.data[pIdx], this.data[idx]];
                idx = pIdx;
            } else break;
        }
    },

    extractRoot() {
        if (this.data.length === 1) return this.data.pop();
        const root = this.data[0];
        this.data[0] = this.data.pop();
        this.sinkDown(0);
        return root;
    },

    sinkDown(idx) {
        let length = this.data.length;
        let element = this.data[idx];
        while (true) {
            let leftIdx = 2 * idx + 1;
            let rightIdx = 2 * idx + 2;
            let leftChild, rightChild;
            let swap = null;

            if (leftIdx < length) {
                leftChild = this.data[leftIdx];
                if (this.compare(leftChild, element)) swap = leftIdx;
            }

            if (rightIdx < length) {
                rightChild = this.data[rightIdx];
                if (swap === null && this.compare(rightChild, element)) swap = rightIdx;
                else if (swap !== null && this.compare(rightChild, leftChild)) swap = rightIdx;
            }

            if (swap === null) break;
            this.data[idx] = this.data[swap];
            this.data[swap] = element;
            idx = swap;
        }
    },

    compare(v1, v2) {
        return this.type === 'max' ? v1 > v2 : v1 < v2;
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
        const { colors } = engine;
        const centerX = 400;
        const startY = 100;

        this.data.forEach((val, i) => {
            const { x, y } = this.getNodePos(i, centerX, startY);
            
            // Draw connection to parent
            if (i > 0) {
                const pIdx = Math.floor((i - 1) / 2);
                const pPos = this.getNodePos(pIdx, centerX, startY);
                engine.drawArrow(pPos.x, pPos.y, x, y, { color: colors.border });
            }

            // Node
            engine.drawCircle(x, y, this.nodeRadius, {
                fill: colors.surface,
                stroke: colors.secondary,
                lineWidth: 2,
                shadow: true
            });

            // Value
            engine.drawText(val.toString(), x, y, {
                weight: '600',
                size: '12px'
            });
        });

        // Legend
        engine.drawText(`Heap (${this.type.charAt(0).toUpperCase() + this.type.slice(1)}-Heap)`, 50, 50, { align: 'left', weight: '600' });
    },

    getNodePos(i, centerX, startY) {
        const level = Math.floor(Math.log2(i + 1));
        const y = startY + level * this.vGap;
        
        const numOnLevel = Math.pow(2, level);
        const posOnLevel = i - (Math.pow(2, level) - 1);
        const levelWidth = Math.pow(2, level) * 100; // Simplified scale
        
        const x = centerX - (levelWidth / 2) + (posOnLevel + 0.5) * (levelWidth / numOnLevel);
        return { x, y };
    }
};

window.heapVisualizer = heapVisualizer;
