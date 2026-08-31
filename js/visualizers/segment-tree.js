const segmentTreeVisualizer = {
    arr: [],
    tree: [],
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
        this.arr = [3, 5, 2, 8, 1, 7, 4, 6];
        this.size = this.arr.length;
        this.tree = new Array(4 * this.size).fill(0);
        this.build(1, 0, this.size - 1);
        this.updateSizeBadge();
    },

    build(node, l, r) {
        if (l === r) {
            this.tree[node] = this.arr[l];
            return;
        }
        const mid = Math.floor((l + r) / 2);
        this.build(node * 2, l, mid);
        this.build(node * 2 + 1, mid + 1, r);
        this.tree[node] = this.tree[node * 2] + this.tree[node * 2 + 1];
    },

    setupButtons() {
        const btnBuild = document.getElementById('btnSegBuild');
        const btnUpdate = document.getElementById('btnSegUpdate');
        const btnQuery = document.getElementById('btnSegQuery');
        const btnReset = document.getElementById('btnSegReset');
        const btnRandom = document.getElementById('btnRandom');
        const indexInput = document.getElementById('segIndex');
        const valueInput = document.getElementById('segValue');
        const rangeInput = document.getElementById('segRange');

        if (btnBuild) {
            btnBuild.onclick = () => {
                this.arr = [3, 5, 2, 8, 1, 7, 4, 6];
                this.size = this.arr.length;
                this.tree = new Array(4 * this.size).fill(0);
                this.build(1, 0, this.size - 1);
                this.updateStatusBar('Built segment tree');
                this.updateSizeBadge();
                engine.toast('Segment tree built', 'success');
            };
        }

        if (btnUpdate) {
            btnUpdate.onclick = () => {
                const idx = parseInt(indexInput.value);
                const val = parseInt(valueInput.value);
                if (!isNaN(idx) && !isNaN(val) && idx >= 0 && idx < this.size) {
                    const diff = val - this.arr[idx];
                    this.arr[idx] = val;
                    this.update(1, 0, this.size - 1, idx, diff);
                    this.updateStatusBar(`Updated index ${idx} to ${val}`);
                    this.updateSizeBadge();
                    engine.toast(`Updated index ${idx} to ${val}`, 'success');
                    indexInput.value = '';
                    valueInput.value = '';
                } else {
                    engine.toast(`Enter valid index (0-${this.size - 1}) and value`, 'error');
                }
            };
        }

        if (btnQuery) {
            btnQuery.onclick = () => {
                const range = rangeInput.value.trim();
                const parts = range.split(',').map(s => parseInt(s.trim()));
                if (parts.length === 2 && !isNaN(parts[0]) && !isNaN(parts[1])) {
                    const [l, r] = parts;
                    if (l >= 0 && r < this.size && l <= r) {
                        const result = this.query(1, 0, this.size - 1, l, r);
                        engine.toast(`Sum [${l},${r}] = ${result}`, 'success');
                        this.updateStatusBar(`Sum [${l},${r}] = ${result}`);
                    } else {
                        engine.toast(`Invalid range (0-${this.size - 1})`, 'error');
                    }
                    rangeInput.value = '';
                } else {
                    engine.toast('Enter range as: L,R (e.g. 0,4)', 'error');
                }
            };
        }

        if (btnReset) {
            btnReset.onclick = () => {
                this.reset();
                this.updateStatusBar('Reset to default');
                this.updateSizeBadge();
                engine.toast('Reset to default segment tree', 'info');
            };
        }

        if (btnRandom) {
            btnRandom.onclick = () => {
                this.arr = Array.from({ length: 8 }, () => Math.floor(Math.random() * 9) + 1);
                this.size = this.arr.length;
                this.tree = new Array(4 * this.size).fill(0);
                this.build(1, 0, this.size - 1);
                this.updateStatusBar('Random segment tree generated');
                this.updateSizeBadge();
                engine.toast('Random segment tree generated', 'success');
            };
        }

        // Playback controls (placeholder)
        const btnPlay = document.getElementById('btnPlayPause');
        const btnStepF = document.getElementById('btnStepForward');
        const btnStepB = document.getElementById('btnStepBack');
        if (btnPlay) {
            btnPlay.onclick = () => {
                engine.toast('Playback not supported for segment tree', 'info');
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

    update(node, l, r, idx, diff) {
        if (l === r) {
            this.tree[node] += diff;
            return;
        }
        const mid = Math.floor((l + r) / 2);
        if (idx <= mid) {
            this.update(node * 2, l, mid, idx, diff);
        } else {
            this.update(node * 2 + 1, mid + 1, r, idx, diff);
        }
        this.tree[node] = this.tree[node * 2] + this.tree[node * 2 + 1];
    },

    query(node, l, r, ql, qr) {
        if (ql <= l && r <= qr) return this.tree[node];
        if (qr < l || r < ql) return 0;
        const mid = Math.floor((l + r) / 2);
        return this.query(node * 2, l, mid, ql, qr) + this.query(node * 2 + 1, mid + 1, r, ql, qr);
    },

    updateStatusBar(msg) {
        const statusMsg = document.getElementById('statusMsg');
        if (statusMsg) statusMsg.innerText = msg || 'Ready';
    },

    updateSizeBadge() {
        const badge = document.getElementById('sizeBadge');
        if (badge) {
            badge.innerText = `Size: ${this.size}`;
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
            engine.drawText('Build the segment tree', logicalWidth / 2, logicalHeight / 2, {
                size: '18px',
                color: colors.textMuted
            });
            return;
        }

        // Draw array at bottom
        const arrY = logicalHeight - 70;
        const arrWidth = 50;
        const arrStartX = (logicalWidth - this.size * (arrWidth + 6)) / 2;

        // Draw tree levels
        const ctx = engine.ctx;
        const drawTreeLevel = (node, l, r, x, y, level) => {
            const nodeWidth = Math.max(30, 80 / Math.pow(1.5, level));
            const h = Math.max(30, 50 / Math.pow(1.3, level));

            // Draw node
            engine.drawRect(x - nodeWidth / 2, y - h / 2, nodeWidth, h, {
                fill: colors.surface,
                stroke: colors.primary,
                lineWidth: 1.5,
                radius: 4,
                shadow: true
            });
            engine.drawText(String(this.tree[node]), x, y, {
                size: `${Math.max(8, 12 - level)}px`,
                color: colors.textMain,
                weight: '500'
            });

            // Show range
            engine.drawText(`[${l},${r}]`, x, y + h / 2 + 12, {
                size: '8px',
                color: colors.textMuted
            });

            if (l !== r) {
                const mid = Math.floor((l + r) / 2);
                const childSpacing = nodeWidth + 40;
                const childY = y + h + 25;
                
                // Draw edges
                ctx.beginPath();
                ctx.moveTo(x, y + h / 2);
                ctx.lineTo(x - childSpacing / 2, childY - h / 2);
                ctx.strokeStyle = colors.border;
                ctx.lineWidth = 1;
                ctx.stroke();
                
                ctx.beginPath();
                ctx.moveTo(x, y + h / 2);
                ctx.lineTo(x + childSpacing / 2, childY - h / 2);
                ctx.strokeStyle = colors.border;
                ctx.lineWidth = 1;
                ctx.stroke();

                drawTreeLevel(node * 2, l, mid, x - childSpacing / 2, childY, level + 1);
                drawTreeLevel(node * 2 + 1, mid + 1, r, x + childSpacing / 2, childY, level + 1);
            }
        };

        const treeStartY = 80;
        drawTreeLevel(1, 0, this.size - 1, logicalWidth / 2, treeStartY, 0);

        // Draw array at bottom
        this.arr.forEach((val, idx) => {
            const x = arrStartX + idx * (arrWidth + 6);
            engine.drawRect(x, arrY, arrWidth, 40, {
                fill: colors.surface,
                stroke: colors.border,
                lineWidth: 1.5,
                radius: 4
            });
            engine.drawText(String(val), x + arrWidth / 2, arrY + 20, {
                size: '12px',
                color: colors.textMain,
                weight: '500'
            });
            engine.drawText(String(idx), x + arrWidth / 2, arrY + 40 + 12, {
                size: '8px',
                color: colors.textMuted
            });
        });

        // Legend
        engine.drawText('Segment Tree (Range Sum)', 50, 30, {
            align: 'left',
            weight: '600'
        });
        engine.drawText('Array', logicalWidth - 80, arrY + 20, {
            align: 'left',
            size: '10px',
            color: colors.textMuted
        });
    }
};

window.segmentTreeVisualizer = segmentTreeVisualizer;