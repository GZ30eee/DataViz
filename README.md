<p align="center">
  <h1 align="center">DataViz – Interactive Data Structures Visualizer</h1>
  <p align="center">
    <strong>Learn data structures through beautiful, interactive visualizations</strong>
    <br />
    <a href="https://your-deployment-link"><strong>🌐 Live Demo</strong></a>
    ·
    <a href="https://github.com/GZ30eee/DataViz/issues"><strong>🐛 Report Bug</strong></a>
    ·
    <a href="https://github.com/GZ30eee/DataViz/discussions"><strong>💬 Discussions</strong></a>
  </p>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Live-Demo-brightgreen?style=for-the-badge" alt="Live Demo" />
  <img src="https://img.shields.io/github/actions/workflow/status/yourusername/DataViz/ci.yml?style=for-the-badge&label=CI" alt="CI" />
  <img src="https://img.shields.io/badge/License-MIT-yellow?style=for-the-badge" alt="License" />
  <img src="https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white" alt="HTML5" />
  <img src="https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white" alt="CSS3" />
  <img src="https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black" alt="JavaScript" />
</p>

---

## 📖 Table of Contents

- [✨ Features](#-features)
- [🧠 Data Structures](#-data-structures)
- [🎯 Visual Design Principles](#-visual-design-principles)
- [🏗️ Architecture](#️-architecture)
- [🔄 Animation Engine](#-animation-engine)
- [🎨 Theme Support](#-theme-support)
- [🚀 Quick Start](#-quick-start)
- [📦 Project Structure](#-project-structure)
- [🧪 Testing](#-testing)
- [🔧 Development](#-development)
- [📝 License](#-license)
- [🤝 Contributing](#-contributing)

---

## ✨ Features

| Feature | Description |
|---------|-------------|
| 🎯 **8 Data Structures** | Arrays, Linked Lists, Stacks, Queues, BSTs, Heaps, Hash Tables, and Graphs |
| 🔄 **Step-by-Step Animation** | Watch operations unfold with play/pause, forward/backward controls |
| 🎨 **Dark/Light Theme** | Seamless theme switching with persistent user preference |
| ✋ **Interactive Controls** | Insert, delete, search, and manipulate data in real-time |
| 📊 **Complexity Display** | Time complexity shown for each operation |
| 🎮 **Playback Controls** | Replay entire sequences of operations step by step |
| 🔍 **Search Filter** | Quick navigation through data structures on the landing page |
| 📱 **Responsive Design** | Optimized for laptop/desktop viewing |
| 🎯 **Visual Feedback** | Real-time highlighting and animations during operations |

---

## 🧠 Data Structures

### Array
- **Operations**: Create, Insert, Delete, Search, Randomize, Reset
- **Complexity**: Access O(1), Search O(n), Insertion O(n), Deletion O(n)
- **Visual**: Indexed boxes with highlight on search

### Linked List
- **Types**: Singly, Doubly, Circular
- **Operations**: Insert Head, Insert Tail, Delete Head, Delete Tail, Randomize, Reset
- **Complexity**: Search O(n), Insert Head O(1), Insert Tail O(n)
- **Visual**: Connected nodes with arrows, head/tail indicators

### Stack
- **Operations**: Push, Pop, Peek, Randomize, Clear, Reset
- **Complexity**: Push O(1), Pop O(1), Peek O(1)
- **Visual**: LIFO layout with top indicator

### Queue
- **Operations**: Enqueue, Dequeue, Randomize, Clear, Reset
- **Complexity**: Enqueue O(1), Dequeue O(1), Peek O(1)
- **Visual**: FIFO layout with front/rear indicators

### Binary Search Tree (BST)
- **Operations**: Insert, Search, Delete, Randomize, Reset
- **Complexity**: Search O(log n), Insert O(log n), Delete O(log n)
- **Visual**: Hierarchical tree with dynamic spacing

### Heap
- **Types**: Max-Heap, Min-Heap
- **Operations**: Insert, Extract Root, Randomize, Clear, Reset
- **Complexity**: Insert O(log n), Extract O(log n)
- **Visual**: Complete binary tree with heap property visualization

### Hash Table
- **Collision Resolution**: Chaining, Linear Probing
- **Operations**: Insert, Search, Delete, Randomize, Clear, Reset
- **Complexity**: O(1) average for all operations
- **Visual**: Buckets with chaining/probing visualization

### Graph
- **Types**: Undirected
- **Operations**: BFS, DFS, Add Node, Add Edge, Delete Node, Randomize, Clear, Reset
- **Complexity**: BFS O(V+E), DFS O(V+E)
- **Visual**: Interactive node dragging and edge creation

---

## 🎯 Visual Design Principles

### Minimalist Aesthetic
- Clean, uncluttered interfaces
- Focus on the data structure visualization
- Consistent spacing and typography

### Color Palette
- **Light Theme**: Black text on white background
- **Dark Theme**: White text on dark gray background
- **Accents**: Primary color for highlights and interactions
- **Subtle**: Muted colors for non-essential elements

### Typography
- **Poppins**: Clean, modern sans-serif for UI elements
- **JetBrains Mono**: Monospace for code and complexity displays

---

## 🏗️ Architecture

### Modular Structure
```
DataViz/
├── css/                    # Stylesheets
│   └── style.css          # Global styles with theme support
├── js/
│   ├── core/              # Core engine
│   │   ├── engine.js      # Rendering engine & utilities
│   │   └── main.js        # Theme toggle & navigation
│   └── visualizers/       # Data structure implementations
│       ├── array.js
│       ├── binary-search-tree.js
│       ├── graph.js
│       ├── hash-table.js
│       ├── heap.js
│       ├── linked-list.js
│       ├── queue.js
│       └── stack.js
├── pages/                 # Individual visualizer pages
│   ├── array.html
│   ├── binary-search-tree.html
│   ├── graph.html
│   ├── hash-table.html
│   ├── heap.html
│   ├── linked-list.html
│   ├── queue.html
│   └── stack.html
├── docs/                  # Documentation
│   ├── implementation_plan.md
│   └── walkthrough.md
├── index.html             # Landing page
└── README.md
```

---

## 🔄 Animation Engine

The `engine.js` core provides:

### Canvas Management
- Automatic DPI-aware sizing
- Responsive canvas resizing
- Device pixel ratio handling

### Drawing Primitives
- `drawRect()` - Rounded rectangles with shadow support
- `drawCircle()` - Circles with styling
- `drawText()` - Custom text rendering with font options
- `drawArrow()` - Directional arrows with head
- `drawCurvedArrow()` - Bezier arrows for circular structures

### Animation State Machine
- **States**: Immutable state snapshots
- **Play/Pause**: Control animation flow
- **Step Forward/Back**: Navigate through states
- **Speed Control**: Adjustable animation speed
- **State Management**: Add, replay, and navigate history

### Theme Support
- Dynamic CSS variable reading
- Automatic color updates on theme change
- Consistent theming across all visualizers

---

## 🎨 Theme Support

### Implementation
- CSS custom properties for all colors
- `data-theme="dark"` attribute on `<html>`
- Persistent preference via `localStorage`
- System preference detection via `prefers-color-scheme`

### Color Variables
```css
:root {
  --primary: #000000;
  --background: #ffffff;
  --surface: #ffffff;
  --text-main: #111111;
  --text-muted: #666666;
  --border: #eeeeee;
}

[data-theme="dark"] {
  --primary: #ffffff;
  --background: #0f1115;
  --surface: #16181d;
  --text-main: #f0f0f0;
  --text-muted: #8b949e;
  --border: #30363d;
}
```

---

## 🚀 Quick Start

### Prerequisites
- Modern web browser (Chrome, Firefox, Safari, Edge)
- Git (optional)

### Local Development

```bash
# Clone the repository
git clone https://github.com/GZ30ee/DataViz.git
cd DataViz

# Open in browser
# For VS Code with Live Server extension:
# Right-click index.html > Open with Live Server

# Or use Python's built-in server:
python -m http.server 8000
# Then open http://localhost:8000
```

### Usage
1. Open `index.html` in your browser
2. Browse available data structures
3. Click "Visualize →" on any structure
4. Use the sidebar controls to interact
5. Use playback controls to replay operations
6. Toggle dark/light theme with the 🌙/☀️ button

---

## 📦 Project Structure

### Pages
Each data structure has a dedicated page with:
- **Sidebar**: Controls and complexity information
- **Canvas**: Main visualization area
- **Status Bar**: Operation feedback and size display
- **Playback Controls**: Animation management

### Visualizers
Each visualizer implements:
- `init()` - Setup and animation initialization
- `setupButtons()` - Event handlers for controls
- `draw()` - Canvas rendering logic
- `startRenderLoop()` - Animation loop
- State management for operations

### Core Engine
Provides:
- Canvas utilities
- Drawing primitives
- Animation state machine
- Theme management
- Toast notifications
- Error handling

---

## 🧪 Testing

### Manual Testing
- Test each operation (insert, delete, search)
- Verify animation playback
- Test theme switching
- Verify responsive behavior
- Test edge cases (empty structures, overflow)

### Browser Testing
- **Chrome**: Primary development
- **Firefox**: Verify compatibility
- **Safari**: Test on macOS
- **Edge**: Test Windows compatibility

### Performance
- Canvas rendering optimization
- Animation frame rate monitoring
- Memory leak prevention
- Large dataset handling

---

## 🔧 Development

### Adding a New Visualizer

1. Create a new file in `js/visualizers/`
2. Implement the visualizer object with:
   - `init()` - Setup
   - `draw()` - Rendering
   - State management
   - Operation handlers
3. Create corresponding HTML page in `pages/`
4. Add entry to `index.html`
5. Add styles if needed

### Coding Standards
- Clean, readable code
- Consistent naming conventions
- JSDoc comments for functions
- Modular design
- Error handling

### Commit Convention
```
feat: Add new feature
fix: Bug fix
docs: Documentation update
style: Code style changes
refactor: Code refactoring
perf: Performance improvements
test: Test updates
chore: Build process changes
```

---

## 📝 License

MIT License – see [LICENSE](LICENSE) for details.

Copyright © 2026 DataViz Contributors

---

## 🤝 Contributing

We welcome contributions! Here's how:

### Reporting Issues
1. Check existing issues first
2. Provide clear reproduction steps
3. Include browser and OS information
4. Add screenshots if applicable

### Feature Requests
1. Describe the feature clearly
2. Explain the use case
3. Discuss implementation options

### Pull Requests
1. Fork the repository
2. Create a feature branch
3. Write clean, tested code
4. Update documentation
5. Submit PR with clear description

### Guidelines
- Follow existing code style
- Write meaningful commit messages
- Test thoroughly
- Update README if needed
- Add comments for complex code

---

## 🙏 Acknowledgments

- **Fonts**: [Poppins](https://fonts.google.com/specimen/Poppins) and [JetBrains Mono](https://fonts.google.com/specimen/JetBrains+Mono)
- **Inspiration**: Data structure visualizations from educational platforms
- **Contributors**: All who helped improve DataViz

---

<p align="center">
  Made with ❤️ by the DataViz Contributors
  <br />
  <sub>Built for learning, designed for clarity</sub>
</p>