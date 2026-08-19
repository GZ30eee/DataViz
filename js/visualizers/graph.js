/* Graph Visualizer Logic — with status bar, edge creation, node deletion, and traversal playback */

const graphVisualizer = {
    nodes: [],
    edges: [],
    nodeRadius: 22,
    nextNodeId: 0,
    frameId: null,
    traversalOrder: [],
    traversalStep: 0,
    isTraversalPlaying: false,
    traversalTimer: null,
    mode: 'select', // 'select' | 'edge' | 'delete'
    edgeStart: null, // node id for edge creation

    // state for animation engine (simplified — we store serializable data)
    currentState: {
        nodes: [],
        edges: [],
        traversalOrder: [],
        traversalStep: 0,
        message: 'Graph ready'
    },

    init() {
        // Set up engine with initial state
        this.reset();

        // Override engine.animation.onStateChange to handle our state
        // but we'll manage state manually since graph has complex interactions
        this.setupButtons();
        this.setupInteractions();
        this.startRenderLoop();
        this.updateStatusBar('Graph ready');
        this.updateSizeBadge();
    },

    reset() {
        this.nodes = [
            { id: 0, x: 200, y: 150 },
            { id: 1, x: 450, y: 150 },
            { id: 2, x: 325, y: 350 }
        ];
        this.edges = [
            { u: 0, v: 1 },
            { u: 1, v: 2 },
            { u: 2, v: 0 }
        ];
        this.nextNodeId = 3;
        this.traversalOrder = [];
        this.traversalStep = 0;
        this.isTraversalPlaying = false;
        this.edgeStart = null;
        this.mode = 'select';
        this.clearTraversal();
        this.updateUI();
        engine.toast('Graph reset');
    },

    clearGraph() {
        this.nodes = [];
        this.edges = [];
        this.nextNodeId = 0;
        this.clearTraversal();
        this.updateUI();
        engine.toast('Graph cleared');
    },

    clearTraversal() {
        this.traversalOrder = [];
        this.traversalStep = 0;
        this.isTraversalPlaying = false;
        if (this.traversalTimer) {
            clearInterval(this.traversalTimer);
            this.traversalTimer = null;
        }
        // reset play button
        const btnPlay = document.getElementById('btnPlayPause');
        if (btnPlay) btnPlay.innerText = 'Play';
    },

    setupButtons() {
        const btnBFS = document.getElementById('btnGraphBFS');
        const btnDFS = document.getElementById('btnGraphDFS');
        const btnReset = document.getElementById('btnGraphReset');
        const btnClear = document.getElementById('btnGraphClear');
        const btnRandom = document.getElementById('btnRandom');
        const btnModeSelect = document.getElementById('modeSelect');
        const btnModeEdge = document.getElementById('modeEdge');
        const btnModeDelete = document.getElementById('modeDelete');

        // Playback Controls
        const btnPlayPause = document.getElementById('btnPlayPause');
        const btnStepForward = document.getElementById('btnStepForward');
        const btnStepBack = document.getElementById('btnStepBack');
        const animSpeed = document.getElementById('animSpeed');

        // BFS
        if (btnBFS) {
            btnBFS.onclick = () => {
                if (this.nodes.length === 0) {
                    engine.toast('Graph is empty!', 'error');
                    return;
                }
                this.runBFS(0);
            };
        }

        // DFS
        if (btnDFS) {
            btnDFS.onclick = () => {
                if (this.nodes.length === 0) {
                    engine.toast('Graph is empty!', 'error');
                    return;
                }
                this.runDFS(0);
            };
        }

        // Reset
        if (btnReset) btnReset.onclick = () => this.reset();

        // Clear
        if (btnClear) btnClear.onclick = () => this.clearGraph();

        // Random
        if (btnRandom) {
            btnRandom.onclick = () => {
                this.clearTraversal();
                this.nodes = [];
                this.edges = [];
                const size = Math.floor(Math.random() * 4) + 4;
                for (let i = 0; i < size; i++) {
                    this.nodes.push({
                        id: this.nextNodeId++,
                        x: 80 + Math.random() * (engine.canvas.width / (window.devicePixelRatio || 1) - 160),
                        y: 80 + Math.random() * (engine.canvas.height / (window.devicePixelRatio || 1) - 160)
                    });
                }
                // Add random edges (ensure connectivity)
                for (let i = 0; i < this.nodes.length; i++) {
                    for (let j = i + 1; j < this.nodes.length; j++) {
                        if (Math.random() < 0.4) {
                            this.edges.push({ u: this.nodes[i].id, v: this.nodes[j].id });
                        }
                    }
                }
                // ensure at least some edges
                if (this.edges.length === 0 && this.nodes.length > 1) {
                    for (let i = 0; i < this.nodes.length - 1; i++) {
                        this.edges.push({ u: this.nodes[i].id, v: this.nodes[i + 1].id });
                    }
                }
                this.updateUI();
                engine.toast('Random graph generated');
            };
        }

        // Mode buttons
        if (btnModeSelect) {
            btnModeSelect.onclick = () => {
                this.mode = 'select';
                this.edgeStart = null;
                this.updateModeUI();
                document.getElementById('graphContainer').classList.remove('edge-mode');
            };
        }
        if (btnModeEdge) {
            btnModeEdge.onclick = () => {
                this.mode = 'edge';
                this.edgeStart = null;
                this.updateModeUI();
                document.getElementById('graphContainer').classList.add('edge-mode');
                engine.toast('Click two nodes to connect them', 'info');
            };
        }
        if (btnModeDelete) {
            btnModeDelete.onclick = () => {
                this.mode = 'delete';
                this.edgeStart = null;
                this.updateModeUI();
                document.getElementById('graphContainer').classList.remove('edge-mode');
                engine.toast('Click a node to delete it', 'info');
            };
        }

        // Playback
        if (btnPlayPause) {
            btnPlayPause.onclick = () => {
                if (this.traversalOrder.length === 0) {
                    engine.toast('Run BFS or DFS first', 'error');
                    return;
                }
                if (this.isTraversalPlaying) {
                    this.isTraversalPlaying = false;
                    btnPlayPause.innerText = 'Play';
                    if (this.traversalTimer) {
                        clearInterval(this.traversalTimer);
                        this.traversalTimer = null;
                    }
                } else {
                    // if at end, restart
                    if (this.traversalStep >= this.traversalOrder.length) {
                        this.traversalStep = 0;
                    }
                    this.isTraversalPlaying = true;
                    btnPlayPause.innerText = 'Pause';
                    this.playTraversalStep();
                }
            };
        }

        if (btnStepForward) {
            btnStepForward.onclick = () => {
                if (this.traversalOrder.length === 0) {
                    engine.toast('Run BFS or DFS first', 'error');
                    return;
                }
                this.isTraversalPlaying = false;
                if (btnPlayPause) btnPlayPause.innerText = 'Play';
                if (this.traversalTimer) {
                    clearInterval(this.traversalTimer);
                    this.traversalTimer = null;
                }
                if (this.traversalStep < this.traversalOrder.length) {
                    this.traversalStep++;
                    this.updateUI();
                    this.updateStatusBar(`Step ${this.traversalStep}/${this.traversalOrder.length}`);
                }
            };
        }

        if (btnStepBack) {
            btnStepBack.onclick = () => {
                if (this.traversalOrder.length === 0) {
                    engine.toast('Run BFS or DFS first', 'error');
                    return;
                }
                this.isTraversalPlaying = false;
                if (btnPlayPause) btnPlayPause.innerText = 'Play';
                if (this.traversalTimer) {
                    clearInterval(this.traversalTimer);
                    this.traversalTimer = null;
                }
                if (this.traversalStep > 0) {
                    this.traversalStep--;
                    this.updateUI();
                    this.updateStatusBar(`Step ${this.traversalStep}/${this.traversalOrder.length}`);
                }
            };
        }

        if (animSpeed) {
            animSpeed.oninput = (e) => {
                // speed is used in traversal step interval
                if (this.traversalTimer) {
                    clearInterval(this.traversalTimer);
                    this.traversalTimer = null;
                    if (this.isTraversalPlaying) {
                        this.playTraversalStep();
                    }
                }
            };
        }

        // Set initial mode
        this.updateModeUI();
    },

    playTraversalStep() {
        const speed = parseInt(document.getElementById('animSpeed')?.value || 800);
        this.traversalTimer = setInterval(() => {
            if (this.traversalStep < this.traversalOrder.length) {
                this.traversalStep++;
                this.updateUI();
                this.updateStatusBar(`Step ${this.traversalStep}/${this.traversalOrder.length}`);
                // Show which node is being visited
                const nodeId = this.traversalOrder[this.traversalStep - 1];
                const node = this.nodes.find(n => n.id === nodeId);
                if (node) {
                    engine.toast(`Visiting node ${nodeId}`, 'info');
                }
            } else {
                clearInterval(this.traversalTimer);
                this.traversalTimer = null;
                this.isTraversalPlaying = false;
                const btnPlay = document.getElementById('btnPlayPause');
                if (btnPlay) btnPlay.innerText = 'Play';
                engine.toast(`Traversal complete: [${this.traversalOrder.join(', ')}]`, 'success');
            }
        }, speed);
    },

    updateModeUI() {
        const indicator = document.getElementById('modeIndicator');
        if (indicator) {
            const labels = { select: 'Select', edge: 'Edge Mode', delete: 'Delete Mode' };
            indicator.textContent = labels[this.mode] || 'Select';
            indicator.className = 'mode-indicator active';
        }
        // update button styles
        const btnSelect = document.getElementById('modeSelect');
        const btnEdge = document.getElementById('modeEdge');
        const btnDelete = document.getElementById('modeDelete');
        [btnSelect, btnEdge, btnDelete].forEach(b => b && (b.style.borderColor = 'var(--border)'));
        if (this.mode === 'select' && btnSelect) btnSelect.style.borderColor = 'var(--primary)';
        else if (this.mode === 'edge' && btnEdge) btnEdge.style.borderColor = 'var(--primary)';
        else if (this.mode === 'delete' && btnDelete) btnDelete.style.borderColor = 'var(--primary)';
    },

    setupInteractions() {
        const canvas = engine.canvas;
        const container = document.getElementById('graphContainer');

        canvas.onmousedown = (e) => {
            const rect = canvas.getBoundingClientRect();
            const dpr = window.devicePixelRatio || 1;
            const x = (e.clientX - rect.left) * (canvas.width / (rect.width * dpr));
            const y = (e.clientY - rect.top) * (canvas.height / (rect.height * dpr));

            const clickedNode = this.nodes.find(n => Math.hypot(n.x - x, n.y - y) < this.nodeRadius + 5);

            if (this.mode === 'select') {
                if (clickedNode) {
                    this.dragging = clickedNode;
                    this.dragOffsetX = x - clickedNode.x;
                    this.dragOffsetY = y - clickedNode.y;
                }
            } else if (this.mode === 'edge') {
                if (clickedNode) {
                    if (this.edgeStart === null) {
                        this.edgeStart = clickedNode.id;
                        engine.toast(`Selected node ${clickedNode.id}. Click another node to connect.`, 'info');
                    } else if (this.edgeStart !== clickedNode.id) {
                        // Check if edge already exists
                        const exists = this.edges.some(e =>
                            (e.u === this.edgeStart && e.v === clickedNode.id) ||
                            (e.u === clickedNode.id && e.v === this.edgeStart)
                        );
                        if (!exists) {
                            this.edges.push({ u: this.edgeStart, v: clickedNode.id });
                            this.clearTraversal();
                            this.updateUI();
                            engine.toast(`Connected ${this.edgeStart} — ${clickedNode.id}`, 'success');
                        } else {
                            engine.toast('Edge already exists!', 'error');
                        }
                        this.edgeStart = null;
                    } else {
                        this.edgeStart = null;
                        engine.toast('Cancelled edge creation', 'info');
                    }
                } else {
                    // Click on empty space cancels edge mode
                    if (this.edgeStart !== null) {
                        this.edgeStart = null;
                        engine.toast('Cancelled edge creation', 'info');
                    }
                }
            } else if (this.mode === 'delete') {
                if (clickedNode) {
                    // Delete node and its edges
                    const id = clickedNode.id;
                    this.nodes = this.nodes.filter(n => n.id !== id);
                    this.edges = this.edges.filter(e => e.u !== id && e.v !== id);
                    this.clearTraversal();
                    this.updateUI();
                    engine.toast(`Deleted node ${id}`, 'info');
                }
            }
        };

        canvas.onmousemove = (e) => {
            if (this.dragging && this.mode === 'select') {
                const rect = canvas.getBoundingClientRect();
                const dpr = window.devicePixelRatio || 1;
                const x = (e.clientX - rect.left) * (canvas.width / (rect.width * dpr));
                const y = (e.clientY - rect.top) * (canvas.height / (rect.height * dpr));
                this.dragging.x = Math.max(this.nodeRadius, Math.min(canvas.width / dpr - this.nodeRadius, x));
                this.dragging.y = Math.max(this.nodeRadius, Math.min(canvas.height / dpr - this.nodeRadius, y));
                this.clearTraversal();
                // no need to re-render, animation loop handles it
            }
        };

        canvas.onmouseup = () => {
            this.dragging = null;
        };

        // Double-click to add node
        canvas.ondblclick = (e) => {
            if (this.mode === 'select') {
                const rect = canvas.getBoundingClientRect();
                const dpr = window.devicePixelRatio || 1;
                const x = (e.clientX - rect.left) * (canvas.width / (rect.width * dpr));
                const y = (e.clientY - rect.top) * (canvas.height / (rect.height * dpr));
                // Check not overlapping existing nodes
                const overlap = this.nodes.some(n => Math.hypot(n.x - x, n.y - y) < this.nodeRadius * 2);
                if (!overlap) {
                    this.nodes.push({ id: this.nextNodeId++, x, y });
                    this.clearTraversal();
                    this.updateUI();
                    engine.toast(`Added node ${this.nextNodeId - 1}`, 'success');
                }
            }
        };
    },

    runBFS(startIdx) {
        this.clearTraversal();
        const startNode = this.nodes.find(n => n.id === startIdx);
        if (!startNode) {
            engine.toast(`Node ${startIdx} not found`, 'error');
            return;
        }

        const visited = new Set();
        const queue = [startIdx];
        const order = [];

        while (queue.length > 0) {
            const u = queue.shift();
            if (!visited.has(u)) {
                visited.add(u);
                order.push(u);
                // Find neighbors
                const neighbors = [];
                this.edges.forEach(e => {
                    if (e.u === u && !visited.has(e.v)) neighbors.push(e.v);
                    if (e.v === u && !visited.has(e.u)) neighbors.push(e.u);
                });
                // Add unvisited neighbors to queue
                neighbors.forEach(v => {
                    if (!visited.has(v) && !queue.includes(v)) queue.push(v);
                });
            }
        }

        this.traversalOrder = order;
        this.traversalStep = 0;
        this.isTraversalPlaying = false;
        this.updateUI();
        this.updateStatusBar(`BFS order: [${order.join(', ')}]`);
        engine.toast(`BFS complete: ${order.length} nodes visited`);
        // Auto-play
        const btnPlay = document.getElementById('btnPlayPause');
        if (btnPlay) {
            this.isTraversalPlaying = true;
            btnPlay.innerText = 'Pause';
            this.playTraversalStep();
        }
    },

    runDFS(startIdx) {
        this.clearTraversal();
        const startNode = this.nodes.find(n => n.id === startIdx);
        if (!startNode) {
            engine.toast(`Node ${startIdx} not found`, 'error');
            return;
        }

        const visited = new Set();
        const order = [];

        const dfs = (u) => {
            visited.add(u);
            order.push(u);
            // Find neighbors
            const neighbors = [];
            this.edges.forEach(e => {
                if (e.u === u && !visited.has(e.v)) neighbors.push(e.v);
                if (e.v === u && !visited.has(e.u)) neighbors.push(e.u);
            });
            neighbors.forEach(v => {
                if (!visited.has(v)) dfs(v);
            });
        };

        dfs(startIdx);

        this.traversalOrder = order;
        this.traversalStep = 0;
        this.isTraversalPlaying = false;
        this.updateUI();
        this.updateStatusBar(`DFS order: [${order.join(', ')}]`);
        engine.toast(`DFS complete: ${order.length} nodes visited`);
        // Auto-play
        const btnPlay = document.getElementById('btnPlayPause');
        if (btnPlay) {
            this.isTraversalPlaying = true;
            btnPlay.innerText = 'Pause';
            this.playTraversalStep();
        }
    },

    updateStatusBar(msg) {
        const statusMsg = document.getElementById('statusMsg');
        if (statusMsg) statusMsg.innerText = msg || 'Ready';
    },

    updateSizeBadge() {
        const badge = document.getElementById('sizeBadge');
        if (badge) {
            badge.innerText = `V: ${this.nodes.length} | E: ${this.edges.length}`;
        }
    },

    updateUI() {
        this.updateSizeBadge();
        // status bar message is updated from operations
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
        if (this.traversalTimer) {
            clearInterval(this.traversalTimer);
            this.traversalTimer = null;
        }
    },

    draw() {
        engine.clear();
        const { ctx, colors } = engine;

        // Get logical dimensions
        const dpr = window.devicePixelRatio || 1;
        const logicalWidth = engine.canvas.width / dpr;
        const logicalHeight = engine.canvas.height / dpr;

        // Draw edges
        this.edges.forEach(e => {
            const u = this.nodes.find(n => n.id === e.u);
            const v = this.nodes.find(n => n.id === e.v);
            if (u && v) {
                // Check if edge is in traversal (both nodes visited)
                const uVisited = this.traversalOrder.slice(0, this.traversalStep).includes(u.id);
                const vVisited = this.traversalOrder.slice(0, this.traversalStep).includes(v.id);
                const isTraversalEdge = uVisited && vVisited;

                engine.drawArrow(u.x, u.y, v.x, v.y, {
                    color: isTraversalEdge ? colors.accent : colors.border,
                    lineWidth: isTraversalEdge ? 3 : 1.5,
                    headSize: 0,
                    offset: 0
                });

                // Add small label for edge (u,v)
                const midX = (u.x + v.x) / 2;
                const midY = (u.y + v.y) / 2 - 10;
                // engine.drawText(`(${e.u},${e.v})`, midX, midY, { size: '8px', color: colors.textMuted });
            }
        });

        // Draw nodes
        this.nodes.forEach((n) => {
            const visitedIdx = this.traversalOrder.indexOf(n.id);
            const isVisited = visitedIdx !== -1 && visitedIdx < this.traversalStep;
            const isCurrent = visitedIdx === this.traversalStep - 1;
            const isPending = visitedIdx !== -1 && visitedIdx >= this.traversalStep;

            let fill = colors.surface;
            let stroke = colors.primary;
            let textColor = colors.textMain;

            if (isCurrent) {
                fill = colors.accent;
                stroke = colors.accent;
                textColor = '#ffffff';
            } else if (isVisited) {
                fill = colors.success || colors.primary;
                stroke = colors.success || colors.primary;
                textColor = '#ffffff';
            } else if (isPending) {
                fill = colors.surface;
                stroke = colors.primary;
                textColor = colors.textMain;
            }

            // Shadow for current
            engine.drawCircle(n.x, n.y, this.nodeRadius, {
                fill: fill,
                stroke: stroke,
                lineWidth: isCurrent ? 3 : 2,
                shadow: isCurrent
            });

            // Node ID
            engine.drawText(n.id.toString(), n.x, n.y, {
                weight: '600',
                size: '14px',
                color: textColor
            });

            // Small indicator for edge mode start
            if (this.mode === 'edge' && this.edgeStart === n.id) {
                engine.drawCircle(n.x, n.y, this.nodeRadius + 6, {
                    fill: 'transparent',
                    stroke: colors.accent,
                    lineWidth: 2
                });
            }
        });

        // Legend
        engine.drawText(`Graph (Undirected)`, 50, 50, { align: 'left', weight: '600' });

        if (this.traversalOrder.length > 0) {
            engine.drawText(`Step: ${this.traversalStep}/${this.traversalOrder.length}`, 50, 80, {
                align: 'left',
                color: colors.textMuted,
                size: '12px'
            });
            // Show current node being visited
            if (this.traversalStep > 0 && this.traversalStep <= this.traversalOrder.length) {
                const currentId = this.traversalOrder[this.traversalStep - 1];
                engine.drawText(`Visiting: ${currentId}`, 50, 105, {
                    align: 'left',
                    color: colors.accent,
                    size: '12px',
                    weight: '600'
                });
            }
        } else {
            engine.drawText(`Click a node and run BFS/DFS`, 50, 80, {
                align: 'left',
                color: colors.textMuted,
                size: '12px'
            });
        }

        // Draw mode hint on canvas
        const modeLabels = {
            select: 'Select mode: click & drag to move, double-click to add',
            edge: 'Edge mode: click two nodes to connect',
            delete: 'Delete mode: click a node to remove it'
        };
        engine.drawText(modeLabels[this.mode] || '', 50, logicalHeight - 30, {
            align: 'left',
            color: colors.textMuted,
            size: '11px'
        });

        // Update badge periodically (called from draw loop)
        this.updateSizeBadge();
    }
};

window.graphVisualizer = graphVisualizer;