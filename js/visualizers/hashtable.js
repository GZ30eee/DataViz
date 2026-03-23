/* Hash Table Visualizer Logic */

const hashVisualizer = {
    size: 10,
    table: [],
    type: 'chaining', // or 'probing'
    bucketHeight: 40,
    bucketWidth: 120,
    startX: 100,
    startY: 80,
    frameId: null,

    init() {
        this.setupButtons();
        this.reset();
        this.animate();
    },

    reset() {
        this.table = new Array(this.size).fill(null);
        if (this.type === 'chaining') {
            this.table = this.table.map(() => []);
        }
    },

    setupButtons() {
        const btnInsert = document.getElementById('btnHashInsert');
        const btnSearch = document.getElementById('btnHashSearch');
        const btnDelete = document.getElementById('btnHashDelete');
        const btnReset = document.getElementById('btnHashReset');

        if (btnInsert) btnInsert.onclick = () => {
            const key = document.getElementById('hashKey').value;
            const val = parseInt(document.getElementById('hashVal').value);
            if (key && !isNaN(val)) {
                this.insert(key, val);
                engine.toast(`Inserted (${key}, ${val}) into hash table`);
            }
        };

        if (btnSearch) btnSearch.onclick = () => {
             const key = document.getElementById('hashKey').value;
             if (key) {
                const found = this.search(key);
                if (found !== null) engine.toast(`Found value: ${found}`, 'success');
                else engine.toast(`Key ${key} not found`, 'error');
             }
        };

        if (btnDelete) btnDelete.onclick = () => {
            const key = document.getElementById('hashKey').value;
            if (key) {
                this.delete(key);
                engine.toast(`Deleted key ${key}`);
            }
        };

        const btnRandom = document.getElementById('btnRandom');
        if (btnRandom) btnRandom.onclick = () => {
            this.reset();
            const keys = ['apple', 'pear', 'grape', 'data', 'viz', 'key', 'item', 'test'];
            const size = Math.floor(Math.random() * 3) + 3;
            for(let i=0; i<size; i++) {
                const k = keys[Math.floor(Math.random() * keys.length)];
                const v = Math.floor(Math.random() * 99) + 1;
                this.insert(k, v);
            }
            engine.toast('Generated random hash table');
        };

        if (btnReset) btnReset.onclick = () => {
            this.reset();
            engine.toast('Reset hash table');
        };
    },

    hash(key) {
        let total = 0;
        for (let i = 0; i < key.length; i++) {
            total += key.charCodeAt(i);
        }
        return total % this.size;
    },

    insert(key, val) {
        const idx = this.hash(key);
        if (this.type === 'chaining') {
            const bucket = this.table[idx];
            const existing = bucket.find(item => item.key === key);
            if (existing) existing.val = val;
            else bucket.push({ key, val });
        } else {
            // Linear Probing
            let i = 0;
            while (i < this.size) {
                const pos = (idx + i) % this.size;
                if (!this.table[pos] || this.table[pos].key === key) {
                    this.table[pos] = { key, val };
                    return;
                }
                i++;
            }
            engine.toast('Hash table full!', 'error');
        }
    },

    search(key) {
        const idx = this.hash(key);
        if (this.type === 'chaining') {
            const bucket = this.table[idx];
            const item = bucket.find(item => item.key === key);
            return item ? item.val : null;
        } else {
             let i = 0;
            while (i < this.size) {
                 const pos = (idx + i) % this.size;
                 if (!this.table[pos]) return null;
                 if (this.table[pos].key === key) return this.table[pos].val;
                 i++;
            }
            return null;
        }
    },

    delete(key) {
        const idx = this.hash(key);
        if (this.type === 'chaining') {
             this.table[idx] = this.table[idx].filter(i => i.key !== key);
        } else {
             // Linear Probing delete is tricky, we'll just set it to null 
             // (in real impl we use lazy deletion/tombstones)
             let i = 0;
             while (i < this.size) {
                 const pos = (idx + i) % this.size;
                 if (this.table[pos] && this.table[pos].key === key) {
                     this.table[pos] = null;
                     return;
                 }
                 i++;
             }
        }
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
        
        for (let i = 0; i < this.size; i++) {
            const x = this.startX;
            const y = this.startY + i * (this.bucketHeight + 5);

            // Index
            engine.drawText(`[${i}]`, x - 30, y + this.bucketHeight / 2, { color: colors.textMuted, size: '12px' });

            // Bucket
            engine.drawRect(x, y, this.bucketWidth, this.bucketHeight, {
                fill: colors.surface,
                stroke: colors.primary,
                lineWidth: 1,
                radius: 4,
                shadow: false
            });

            // Content
            if (this.type === 'chaining') {
                const bucket = this.table[i];
                bucket.forEach((item, j) => {
                    const nodeX = x + this.bucketWidth + 20 + j * 110;
                    const nodeY = y;
                    
                    // Arrow
                    engine.drawArrow(x + this.bucketWidth + (j > 0 ? (j-1)*110 + 90 : -10), y + 20, nodeX, nodeY + 20, { color: colors.primary });
                    
                    // Node
                    engine.drawRect(nodeX, nodeY, 100, this.bucketHeight, {
                        fill: colors.surface,
                        stroke: colors.secondary,
                        lineWidth: 1,
                        radius: 4
                    });
                    engine.drawText(`${item.key}:${item.val}`, nodeX + 50, nodeY + 20, { size: '12px' });
                });
            } else {
                 if (this.table[i]) {
                     engine.drawText(`${this.table[i].key}:${this.table[i].val}`, x + this.bucketWidth / 2, y + 20, { size: '12px' });
                 }
            }
        }

        // Legend
        engine.drawText(`Hash Table (Chaining)`, 50, 40, { align: 'left', weight: '600' });
    }
};

window.hashVisualizer = hashVisualizer;
