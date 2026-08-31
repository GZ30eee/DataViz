const disjointSetVisualizer = {
    parent: [],
    rank: [],
    size: 0,
    frameId: null,

    init() {
        this.setupButtons();
        this.initSet(10);
        this.startRenderLoop();
        this.updateStatusBar('Ready');
        this.updateSizeBadge();
    },

    initSet(n) {
        this.size = n;
        this.parent = Array.from({ length: n }, (_, i) => i);
        this.rank = new Array(n).fill(0);
        this.updateSizeBadge();
    },

    setupButtons() {
        const btnInit = document.getElementById('btnDSInit');
        const btnUnion = document.getElementById('btnDSUnion');
        const btnFind = document.getElementById('btnDSFind');
        const btnReset = document.getElementById('btnDSReset');
        const btnRandom = document.getElementById('btnRandom');
        const sizeInput = document.getElementById('dsSize');
        const aInput = document.getElementById('dsA');
        const bInput = document.getElementById('dsB');

        if (btnInit) {
            btnInit.onclick = () => {
                const n = parseInt(sizeInput.value) || 10;
                if (n >= 1 && n <= 20) {
                    this.initSet(n);
                    this.updateStatusBar(`Initialized with ${n} elements`);
                    engine.toast(`Initialized with ${n} elements`, 'success');
                    this.updateSizeBadge();
                } else {
                    engine.toast('Size must be between 1 and 20', 'error');
                }
            };
        }

        if (btnUnion) {
            btnUnion.onclick = () => {
                const a = parseInt(aInput.value);
                const b = parseInt(bInput.value);
                if (!isNaN(a) && !isNaN(b) && a >= 0 && b >= 0 && a < this.size && b < this.size) {
                    this.union(a, b);
                    this.updateStatusBar(`Union(${a}, ${b})`);
                    engine.toast(`Union(${a}, ${b})`, 'success');
                    this.updateSizeBadge();
                    aInput.value = '';
                    bInput.value = '';
                } else {
                    engine.toast(`Enter valid indices (0-${this.size - 1})`, 'error');
                }
            };
        }

        if (btnFind) {
            btnFind.onclick = () => {
                const a = parseInt(aInput.value);
                if (!isNaN(a) && a >= 0 && a < this.size) {
                    const root = this.find(a);
                    engine.toast(`Find(${a}) = ${root}`, 'success');
                    this.updateStatusBar(`Find(${a}) = ${root}`);
                    aInput.value = '';
                } else {
                    engine.toast(`Enter valid index (0-${this.size - 1})`, 'error');
                }
            };
        }

        if (btnReset) {
            btnReset.onclick = () => {
                this.initSet(10);
                // Create some default unions
                this.union(0, 1);
                this.union(2, 3);
                this.union(4, 5);
                this.union(6, 7);
                this.union(0, 2);
                this.updateStatusBar('Reset to default');
                this.updateSizeBadge();
                engine.toast('Reset to default disjoint set', 'info');
            };
        }

        if (btnRandom) {
            btnRandom.onclick = () => {
                const n = Math.floor(Math.random() * 8) + 5;
                this.initSet(n);
                const unions = Math.floor(Math.random() * n * 1.5);
                for (let i = 0; i < unions; i++) {
                    const a = Math.floor(Math.random() * n);
                    let b;
                    do {
                        b = Math.floor(Math.random() * n);
                    } while (b === a);
                    this.union(a, b);
                }
                this.updateStatusBar('Random disjoint set generated');
                this.updateSizeBadge();
                engine.toast('Random disjoint set generated', 'success');
            };
        }

        // Playback controls (placeholder)
        const btnPlay = document.getElementById('btnPlayPause');
        const btnStepF = document.getElementById('btnStepForward');
        const btnStepB = document.getElementById('btnStepBack');
        if (btnPlay) {
            btnPlay.onclick = () => {
                engine.toast('Playback not supported for disjoint set', 'info');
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

    find(x) {
        if (this.parent[x] !== x) {
            this.parent[x] = this.find(this.parent[x]);
        }
        return this.parent[x];
    },

    union(a, b) {
        const ra = this.find(a);
        const rb = this.find(b);
        if (ra === rb) return;
        if (this.rank[ra] < this.rank[rb]) {
            this.parent[ra] = rb;
        } else if (this.rank[ra] > this.rank[rb]) {
            this.parent[rb] = ra;
        } else {
            this.parent[rb] = ra;
            this.rank[ra]++;
        }
    },

    updateStatusBar(msg) {
        const statusMsg = document.getElementById('statusMsg');
        if (statusMsg) statusMsg.innerText = msg || 'Ready';
    },

    updateSizeBadge() {
        const badge = document.getElementById('sizeBadge');
        if (badge) {
            const roots = new Set(this.parent.map((_, i) => this.find(i)));
            badge.innerText = `Sets: ${roots.size}`;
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
            engine.drawText('Initialize the disjoint set', logicalWidth / 2, logicalHeight / 2, {
                size: '18px',
                color: colors.textMuted
            });
            return;
        }

        const cols = Math.min(this.size, 8);
        const rows = Math.ceil(this.size / cols);
        const cellWidth = Math.min(120, (logicalWidth - 100) / cols);
        const cellHeight = 80;
        const startX = (logicalWidth - cols * cellWidth) / 2;
        const startY = Math.max(60, (logicalHeight - rows * cellHeight) / 2);

        // Group elements by root
        const groups = {};
        for (let i = 0; i < this.size; i++) {
            const root = this.find(i);
            if (!groups[root]) groups[root] = [];
            groups[root].push(i);
        }

        // Draw each element
        Object.entries(groups).forEach(([root, members], groupIndex) => {
            const groupColor = `hsl(${(groupIndex * 60 + 30) % 360}, 70%, 50%)`;
            
            members.forEach((member, memberIndex) => {
                const col = (member % cols);
                const row = Math.floor(member / cols);
                const x = startX + col * cellWidth + cellWidth / 2;
                const y = startY + row * cellHeight + cellHeight / 2;

                // Draw circle
                const radius = 22;
                engine.drawCircle(x, y, radius, {
                    fill: colors.surface,
                    stroke: groupColor,
                    lineWidth: 2.5
                });
                engine.drawText(String(member), x, y, {
                    size: '12px',
                    color: colors.textMain,
                    weight: '500'
                });

                // Show parent pointer
                if (this.parent[member] !== member) {
                    const parentCol = (this.parent[member] % cols);
                    const parentRow = Math.floor(this.parent[member] / cols);
                    const px = startX + parentCol * cellWidth + cellWidth / 2;
                    const py = startY + parentRow * cellHeight + cellHeight / 2;
                    
                    engine.drawArrow(x, y + radius + 5, px, py - radius - 5, {
                        color: colors.textMuted,
                        lineWidth: 1,
                        headSize: 6
                    });
                }

                // Highlight root
                if (this.parent[member] === member) {
                    const ctx = engine.ctx;
                    ctx.beginPath();
                    ctx.arc(x, y, radius + 4, 0, Math.PI * 2);
                    ctx.setLineDash([4, 4]);
                    ctx.strokeStyle = colors.primary;
                    ctx.lineWidth = 1;
                    ctx.stroke();
                    ctx.setLineDash([]);
                }
            });
        });

        // Legend
        engine.drawText('Disjoint Set (Union-Find)', 50, 30, {
            align: 'left',
            weight: '600'
        });
        engine.drawText(`Elements: ${this.size}`, logicalWidth - 150, 30, {
            align: 'left',
            size: '10px',
            color: colors.textMuted
        });
    }
};

window.disjointSetVisualizer = disjointSetVisualizer;