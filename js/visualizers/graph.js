/* Graph Visualizer Logic */

const graphVisualizer = {
    nodes: [],
    edges: [],
    dragging: null,
    activeTraversal: [],
    traversalStep: 0,
    traversalTimer: null,
    frameId: null,

    init() {
        this.setupButtons();
        this.setupInteractions();
        this.reset();
        this.animate();
    },

    reset() {
        this.nodes = [
            { id: 0, x: 200, y: 150 },
            { id: 1, x: 400, y: 150 },
            { id: 2, x: 300, y: 300 }
        ];
        this.edges = [{ u: 0, v: 1 }, { u: 1, v: 2 }, { u: 2, v: 0 }];
        this.activeTraversal = [];
        this.traversalStep = 0;
    },

    setupButtons() {
        const btnBFS = document.getElementById('btnGraphBFS');
        const btnDFS = document.getElementById('btnGraphDFS');
        const btnReset = document.getElementById('btnGraphReset');

        if (btnBFS) btnBFS.onclick = () => this.runBFS(0);
        if (btnDFS) btnDFS.onclick = () => this.runDFS(0);

        const btnRandom = document.getElementById('btnRandom');
        if (btnRandom) btnRandom.onclick = () => {
            this.nodes = [];
            this.edges = [];
            const size = Math.floor(Math.random() * 3) + 4;
            for(let i=0; i<size; i++) {
                this.nodes.push({ id: i, x: Math.random() * 400 + 100, y: Math.random() * 300 + 100 });
            }
            for(let i=0; i<size; i++) {
                const u = i;
                const v = Math.floor(Math.random() * size);
                if (u !== v) this.edges.push({ u, v });
            }
            engine.toast('Generated random graph');
        };

        if (btnReset) btnReset.onclick = () => this.reset();
    },

    setupInteractions() {
        const canvas = engine.canvas;
        canvas.onmousedown = (e) => {
            const rect = canvas.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            // Check if clicked on a node
            const clickedNode = this.nodes.find(n => Math.hypot(n.x - x, n.y - y) < 25);
            if (clickedNode) {
                this.dragging = clickedNode;
            } else {
                // Add new node
                this.nodes.push({ id: this.nodes.length, x, y });
                engine.toast(`Added Node ${this.nodes.length - 1}`);
            }
        };

        canvas.onmousemove = (e) => {
            if (this.dragging) {
                const rect = canvas.getBoundingClientRect();
                this.dragging.x = e.clientX - rect.left;
                this.dragging.y = e.clientY - rect.top;
            }
        };

        canvas.onmouseup = () => this.dragging = null;
    },

    runBFS(startIdx) {
        let queue = [startIdx];
        let visited = new Set();
        let bfsOrder = [];
        
        while (queue.length > 0) {
            let u = queue.shift();
            if (!visited.has(u)) {
                visited.add(u);
                bfsOrder.push(u);
                this.edges.filter(e => e.u === u || e.v === u).forEach(e => {
                    let v = (e.u === u) ? e.v : e.u;
                    if (!visited.has(v)) queue.push(v);
                });
            }
        }
        this.animateTraversal(bfsOrder, 'BFS');
    },

    runDFS(startIdx) {
        let visited = new Set();
        let dfsOrder = [];
        const dfs = (u) => {
            visited.add(u);
            dfsOrder.push(u);
            this.edges.filter(e => e.u === u || e.v === u).forEach(e => {
                let v = (e.u === u) ? e.v : e.u;
                if (!visited.has(v)) dfs(v);
            });
        };
        dfs(startIdx);
        this.animateTraversal(dfsOrder, 'DFS');
    },

    animateTraversal(order, type) {
        this.activeTraversal = order;
        this.traversalStep = 0;
        if (this.traversalTimer) clearInterval(this.traversalTimer);
        
        this.traversalTimer = setInterval(() => {
            if (this.traversalStep < this.activeTraversal.length) {
                this.traversalStep++;
            } else {
                clearInterval(this.traversalTimer);
                engine.toast(`${type} Complete: Order [${order.join(', ')}]`);
            }
        }, 1000);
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
        
        // Draw Edges
        this.edges.forEach(e => {
            const u = this.nodes.find(n => n.id === e.u);
            const v = this.nodes.find(n => n.id === e.v);
            if (u && v) {
                engine.drawArrow(u.x, u.y, v.x, v.y, { color: colors.border, headSize: 0, lineWidth: 2 });
            }
        });

        // Draw Nodes
        this.nodes.forEach((n, i) => {
            const isVisited = this.activeTraversal.slice(0, this.traversalStep).includes(n.id);
            const isCurrent = this.activeTraversal[this.traversalStep - 1] === n.id;
            
            const fill = isCurrent ? colors.accent : (isVisited ? colors.success : colors.surface);
            const stroke = isVisited ? 'transparent' : colors.primary;

            engine.drawCircle(n.x, n.y, 25, {
                fill: fill,
                stroke: stroke,
                lineWidth: 2,
                shadow: true
            });

            engine.drawText(n.id.toString(), n.x, n.y, {
                weight: '700',
                color: (isVisited || isCurrent) ? 'white' : colors.textMain
            });
        });

        // Legend
        engine.drawText(`Graph (Undirected)`, 50, 50, { align: 'left', weight: '600' });
    }
};

window.graphVisualizer = graphVisualizer;
