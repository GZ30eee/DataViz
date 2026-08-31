const trieVisualizer = {
    root: null,
    wordCount: 0,
    frameId: null,

    init() {
        this.reset();
        this.setupButtons();
        this.startRenderLoop();
        this.updateStatusBar('Ready');
        this.updateSizeBadge();
    },

    reset() {
        this.root = { children: {}, isEnd: false };
        this.wordCount = 0;
        this.updateSizeBadge();
    },

    setupButtons() {
        const btnInsert = document.getElementById('btnTrieInsert');
        const btnSearch = document.getElementById('btnTrieSearch');
        const btnDelete = document.getElementById('btnTrieDelete');
        const btnStartsWith = document.getElementById('btnTrieStartsWith');
        const btnReset = document.getElementById('btnTrieReset');
        const btnRandom = document.getElementById('btnRandom');
        const wordInput = document.getElementById('trieWord');

        if (btnInsert) {
            btnInsert.onclick = () => {
                const word = wordInput.value.trim().toLowerCase();
                if (word) {
                    const inserted = this.insert(word);
                    if (inserted) {
                        this.updateStatusBar(`Inserted "${word}"`);
                        engine.toast(`Inserted "${word}"`, 'success');
                        this.updateSizeBadge();
                    } else {
                        engine.toast(`"${word}" already exists`, 'info');
                    }
                    wordInput.value = '';
                } else {
                    engine.toast('Please enter a word', 'error');
                }
            };
        }

        if (btnSearch) {
            btnSearch.onclick = () => {
                const word = wordInput.value.trim().toLowerCase();
                if (word) {
                    const found = this.search(word);
                    if (found) {
                        engine.toast(`Found "${word}"`, 'success');
                        this.updateStatusBar(`Found "${word}"`);
                    } else {
                        engine.toast(`"${word}" not found`, 'error');
                        this.updateStatusBar(`"${word}" not found`);
                    }
                    wordInput.value = '';
                } else {
                    engine.toast('Please enter a word', 'error');
                }
            };
        }

        if (btnDelete) {
            btnDelete.onclick = () => {
                const word = wordInput.value.trim().toLowerCase();
                if (word) {
                    const deleted = this.delete(word);
                    if (deleted) {
                        engine.toast(`Deleted "${word}"`, 'success');
                        this.updateStatusBar(`Deleted "${word}"`);
                        this.updateSizeBadge();
                    } else {
                        engine.toast(`"${word}" not found`, 'error');
                        this.updateStatusBar(`"${word}" not found for deletion`);
                    }
                    wordInput.value = '';
                } else {
                    engine.toast('Please enter a word', 'error');
                }
            };
        }

        if (btnStartsWith) {
            btnStartsWith.onclick = () => {
                const prefix = wordInput.value.trim().toLowerCase();
                if (prefix) {
                    const words = this.startsWith(prefix);
                    if (words.length > 0) {
                        engine.toast(`Words with prefix "${prefix}": ${words.join(', ')}`, 'success');
                        this.updateStatusBar(`Found ${words.length} words with prefix "${prefix}"`);
                    } else {
                        engine.toast(`No words with prefix "${prefix}"`, 'error');
                        this.updateStatusBar(`No words with prefix "${prefix}"`);
                    }
                    wordInput.value = '';
                } else {
                    engine.toast('Please enter a prefix', 'error');
                }
            };
        }

        if (btnReset) {
            btnReset.onclick = () => {
                this.reset();
                const defaults = ['apple', 'apricot', 'banana', 'grape', 'data', 'viz'];
                defaults.forEach(w => this.insert(w));
                this.updateStatusBar('Reset to default');
                this.updateSizeBadge();
                engine.toast('Reset to default trie', 'info');
            };
        }

        if (btnRandom) {
            btnRandom.onclick = () => {
                this.reset();
                const words = ['cat', 'car', 'dog', 'data', 'day', 'dark', 'deep', 'do', 'apple', 'apply'];
                const num = Math.floor(Math.random() * 5) + 3;
                const used = new Set();
                for (let i = 0; i < num; i++) {
                    let w;
                    do {
                        w = words[Math.floor(Math.random() * words.length)];
                    } while (used.has(w));
                    used.add(w);
                    this.insert(w);
                }
                this.updateStatusBar('Random trie generated');
                this.updateSizeBadge();
                engine.toast('Random trie generated', 'success');
            };
        }

        // Playback controls (placeholder)
        const btnPlay = document.getElementById('btnPlayPause');
        const btnStepF = document.getElementById('btnStepForward');
        const btnStepB = document.getElementById('btnStepBack');
        if (btnPlay) {
            btnPlay.onclick = () => {
                engine.toast('Playback not supported for trie', 'info');
            };
        }
        if (btnStepF) {
            btnStepF.onclick = () => {
                engine.toast('Step forward not supported for trie', 'info');
            };
        }
        if (btnStepB) {
            btnStepB.onclick = () => {
                engine.toast('Step backward not supported for trie', 'info');
            };
        }

        const animSpeed = document.getElementById('animSpeed');
        if (animSpeed) {
            animSpeed.oninput = () => { /* no-op */ };
        }
    },

    insert(word) {
        let node = this.root;
        for (let char of word) {
            if (!node.children[char]) {
                node.children[char] = { children: {}, isEnd: false };
            }
            node = node.children[char];
        }
        if (node.isEnd) return false;
        node.isEnd = true;
        this.wordCount++;
        return true;
    },

    search(word) {
        let node = this.root;
        for (let char of word) {
            if (!node.children[char]) return false;
            node = node.children[char];
        }
        return node.isEnd;
    },

    delete(word) {
        const deleteHelper = (node, word, depth) => {
            if (depth === word.length) {
                if (!node.isEnd) return false;
                node.isEnd = false;
                this.wordCount--;
                return Object.keys(node.children).length === 0;
            }
            const char = word[depth];
            if (!node.children[char]) return false;
            const shouldDeleteChild = deleteHelper(node.children[char], word, depth + 1);
            if (shouldDeleteChild) {
                delete node.children[char];
                return Object.keys(node.children).length === 0 && !node.isEnd;
            }
            return false;
        };
        return deleteHelper(this.root, word, 0);
    },

    startsWith(prefix) {
        let node = this.root;
        for (let char of prefix) {
            if (!node.children[char]) return [];
            node = node.children[char];
        }
        const result = [];
        const dfs = (n, path) => {
            if (n.isEnd) result.push(prefix + path.join(''));
            for (let [char, child] of Object.entries(n.children)) {
                path.push(char);
                dfs(child, path);
                path.pop();
            }
        };
        dfs(node, []);
        return result;
    },

    updateStatusBar(msg) {
        const statusMsg = document.getElementById('statusMsg');
        if (statusMsg) statusMsg.innerText = msg || 'Ready';
    },

    updateSizeBadge() {
        const badge = document.getElementById('sizeBadge');
        if (badge) {
            badge.innerText = `Words: ${this.wordCount}`;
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

        const drawNode = (node, x, y, depth) => {
            const radius = 18;
            const levelHeight = 55;
            const children = Object.entries(node.children);
            const childCount = children.length;

            // Draw children
            const startX = x - (childCount - 1) * 40;
            const ctx = engine.ctx;
            children.forEach(([char, child], index) => {
                const childX = startX + index * 80;
                const childY = y + levelHeight;
                // Draw edge using ctx directly
                ctx.beginPath();
                ctx.moveTo(x, y + radius);
                ctx.lineTo(childX, childY - radius);
                ctx.strokeStyle = colors.border;
                ctx.lineWidth = 1.5;
                ctx.stroke();
                
                // Draw character label on edge
                engine.drawText(char, (x + childX) / 2, (y + childY) / 2 - 5, {
                    size: '10px',
                    color: colors.textMuted
                });
                drawNode(child, childX, childY, depth + 1);
            });

            // Draw node
            engine.drawCircle(x, y, radius, {
                fill: node.isEnd ? colors.primary : colors.surface,
                stroke: colors.primary,
                lineWidth: 2
            });
            
            // Show if it's end of word
            if (node.isEnd) {
                engine.drawText('*', x + radius + 12, y, {
                    size: '12px',
                    color: colors.primary,
                    weight: 'bold'
                });
            }
        };

        // Find tree bounds
        const getWidth = (node) => {
            const children = Object.keys(node.children);
            if (children.length === 0) return 1;
            return children.reduce((sum, char) => sum + getWidth(node.children[char]), 0);
        };
        const totalWidth = Math.max(getWidth(this.root) * 80, 200);
        const startX = Math.max(80, (logicalWidth - totalWidth) / 2);

        drawNode(this.root, startX, 60, 0);

        // Legend
        engine.drawText('Trie (Prefix Tree)', 50, 30, {
            align: 'left',
            weight: '600'
        });
        engine.drawText('* = end of word', logicalWidth - 120, 30, {
            align: 'left',
            size: '10px',
            color: colors.textMuted
        });
    }
};

window.trieVisualizer = trieVisualizer;