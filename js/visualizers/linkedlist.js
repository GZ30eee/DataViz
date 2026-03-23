/* Linked List Visualizer Logic */

const linkedListVisualizer = {
    nodes: [10, 20, 30],
    type: 'singly',
    nodeWidth: 80,
    nodeHeight: 50,
    gap: 120,
    startY: 150,
    frameId: null,

    init() {
        this.setupButtons();
        this.animate();
    },

    setupButtons() {
        const btnHead = document.getElementById('btnLLInsertHead');
        const btnTail = document.getElementById('btnLLInsertTail');
        const btnDeleteHead = document.getElementById('btnLLDeleteHead');
        const btnDeleteTail = document.getElementById('btnLLDeleteTail');
        const btnReset = document.getElementById('btnLLReset');
        const selectType = document.getElementById('llType');

        if (selectType) selectType.onchange = (e) => this.type = e.target.value;

        if (btnHead) btnHead.onclick = () => {
            const val = parseInt(document.getElementById('llVal').value);
            if (!isNaN(val)) {
                this.nodes.unshift(val);
                engine.toast(`Inserted ${val} at head`);
            }
        };

        if (btnTail) btnTail.onclick = () => {
            const val = parseInt(document.getElementById('llVal').value);
            if (!isNaN(val)) {
                this.nodes.push(val);
                engine.toast(`Inserted ${val} at tail`);
            }
        };

        if (btnDeleteHead) btnDeleteHead.onclick = () => {
            if (this.nodes.length > 0) {
                const removed = this.nodes.shift();
                engine.toast(`Deleted ${removed} from head`);
            }
        };

        if (btnDeleteTail) btnDeleteTail.onclick = () => {
            if (this.nodes.length > 0) {
                const removed = this.nodes.pop();
                engine.toast(`Deleted ${removed} from tail`);
            }
        };

        const btnRandom = document.getElementById('btnRandom');
        if (btnRandom) btnRandom.onclick = () => {
            const size = Math.floor(Math.random() * 4) + 3;
            this.nodes = Array.from({ length: size }, () => Math.floor(Math.random() * 99) + 1);
            engine.toast('Generated random linked list');
        };

        if (btnReset) btnReset.onclick = () => {
            this.nodes = [10, 20, 30];
            engine.toast('Reset linked list');
        };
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
        const startX = 100;

        this.nodes.forEach((val, i) => {
            const x = startX + i * this.gap;
            const y = this.startY;

            // Draw Node Box
            engine.drawRect(x, y, this.nodeWidth, this.nodeHeight, {
                fill: colors.surface,
                stroke: colors.primary,
                lineWidth: 2,
                radius: 8,
                shadow: true
            });

            // Draw Value
            engine.drawText(val.toString(), x + this.nodeWidth / 2, y + this.nodeHeight / 2, {
                weight: '600',
                size: '16px'
            });

            // Draw Next Pointer Arrow
            if (i < this.nodes.length - 1) {
                engine.drawArrow(x + this.nodeWidth, y + this.nodeHeight / 2, x + this.gap, y + this.nodeHeight / 2, {
                    color: colors.primary,
                    headSize: 8
                });
                
                // If Doubly, draw backward arrow
                if (this.type === 'doubly') {
                    engine.drawArrow(x + this.gap, y + this.nodeHeight / 2 + 10, x + this.nodeWidth, y + this.nodeHeight / 2 + 10, {
                        color: colors.secondary,
                        headSize: 8
                    });
                }
            }

            // If Circular and last node, draw arrow back to first
            if (this.type === 'circular' && i === this.nodes.length - 1 && this.nodes.length > 1) {
                const headX = startX;
                const headY = this.startY;
                const lastX = x + this.nodeWidth;
                const lastY = y + this.nodeHeight / 2;

                // Draw Bezier-like curve back to head
                ctx.beginPath();
                ctx.moveTo(lastX, lastY);
                ctx.bezierCurveTo(lastX + 50, lastY + 100, headX - 50, headY + 100, headX, headY + this.nodeHeight / 2);
                ctx.strokeStyle = colors.accent;
                ctx.lineWidth = 2;
                ctx.stroke();

                // Draw Head on the arrow
                const headAngle = Math.atan2((headY + this.nodeHeight / 2) - (headY + 100), headX - (headX - 50));
                ctx.beginPath();
                ctx.moveTo(headX, headY + this.nodeHeight / 2);
                ctx.lineTo(headX - 8 * Math.cos(headAngle - Math.PI / 6), (headY + this.nodeHeight / 2) - 8 * Math.sin(headAngle - Math.PI / 6));
                ctx.lineTo(headX - 8 * Math.cos(headAngle + Math.PI / 6), (headY + this.nodeHeight / 2) - 8 * Math.sin(headAngle + Math.PI / 6));
                ctx.closePath();
                ctx.fillStyle = colors.accent;
                ctx.fill();
            }

            // Head Label
            if (i === 0) {
                engine.drawText('HEAD', x + this.nodeWidth / 2, y - 20, { 
                    size: '12px', 
                    weight: 'bold', 
                    color: colors.primary 
                });
            }

            // Tail Label
            if (i === this.nodes.length - 1) {
                engine.drawText('TAIL', x + this.nodeWidth / 2, y + this.nodeHeight + 25, { 
                    size: '12px', 
                    weight: 'bold', 
                    color: colors.secondary 
                });
            }
        });

        // Legend
        engine.drawText(`Type: ${this.type.charAt(0).toUpperCase() + this.type.slice(1)} Linked List`, 50, 50, { align: 'left', weight: '600' });
    }
};

window.linkedListVisualizer = linkedListVisualizer;
