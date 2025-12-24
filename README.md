# Graph Chat UI - Proof of Concept

A novel web-based chat interface that visualizes AI agent interactions as an interactive, animated graph structure. This proof-of-concept demonstrates a new paradigm for visualizing AI conversations where messages, agent activities, and thinking processes are represented as connected bubbles in a dynamic tree structure.

## Overview

Unlike traditional chat interfaces with simple message bubbles, Graph Chat UI represents conversations as a growing graph where:

- **Main Chain**: Vertical chain of chorus cycles (main conversation flow)
- **Left Branches**: Agent spawns, tool actions project to the left
- **Right Branches**: Memory recalls, thinking, context management project to the right
- **Dynamic Scaling**: Nodes shrink/grow based on scroll position - older messages become tiny at the top, newer ones are full size at the bottom
- **Interactive**: Click nodes to add context, merge branches, reference previous messages
- **Multimedia**: Support for images, videos, audio, and files in conversation bubbles

## Features

### Core Features
- ✅ Interactive graph visualization using Cytoscape.js
- ✅ Dynamic node sizing based on scroll/focus depth
- ✅ Left/right branching system for agents/tools and memory/thinking
- ✅ Node selection and multi-selection (Shift+Click)
- ✅ Context modal for adding user messages to nodes
- ✅ Branch merging functionality
- ✅ Parallel chorus support
- ✅ Emulation engine for simulating AI behaviors
- ✅ Quick demo scenario
- ✅ Modern glassmorphism UI design

### UI Features
- Beautiful liquid glass aesthetic (inspired by Apple's design language)
- Smooth animations and transitions
- Responsive design
- Touch-friendly controls

## Technology Stack

- **Framework**: React 18+ with TypeScript
- **Build Tool**: Vite
- **Graph Visualization**: Cytoscape.js with dagre layout
- **Animations**: Framer Motion (ready for future enhancements)
- **State Management**: Redux Toolkit
- **Styling**: Tailwind CSS with custom glassmorphism utilities
- **Multimedia**: React Player
- **UI Components**: Radix UI primitives

## Getting Started

### Prerequisites

- Node.js 18+ and npm

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd graphchatui
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open your browser to `http://localhost:5173`

### Building for Production

```bash
npm run build
npm run preview
```

## Usage

### Basic Interactions

1. **Scroll**: Use mouse wheel to adjust focus depth - this changes which nodes are large/small
2. **Click Node**: Select a single node
3. **Shift+Click**: Multi-select nodes
4. **Double-Click Node**: Open modal to add user context/message
5. **Pan**: Click and drag to move the graph
6. **Zoom**: Use mouse wheel + Ctrl (or pinch on touchpad)

### Emulator Controls

The control panel on the right provides buttons to simulate AI behaviors:

- **Run Chorus Cycle**: Create a new main conversation step
- **Spawn Agent**: Add an agent node (left branch)
- **Tool Action**: Simulate a tool being used (left branch)
- **Recall Memory**: Add a memory recall node (right branch)
- **Extract Thinking**: Add a thinking node (right branch)
- **Add User Message**: Add a user message to selected node
- **Merge Nodes**: Combine selected nodes into a new chorus (requires 2+ selected)
- **Run Quick Demo**: Execute a pre-built demo scenario

### Quick Demo

Click "Run Quick Demo" to see a complete scenario demonstrating:
- Initial chorus creation
- Agent spawning
- Tool actions
- Memory recalls
- Thinking extraction
- Multiple chorus cycles

## Project Structure

```
graphchatui/
├── src/
│   ├── components/          # React components
│   │   ├── GraphContainer.tsx    # Main graph visualization
│   │   ├── ControlPanel.tsx      # Emulation controls
│   │   ├── NodeModal.tsx          # Context input modal
│   │   └── MediaRenderer.tsx     # Multimedia renderer
│   ├── engine/              # Emulation engine
│   │   ├── EmulatorEngine.ts      # Core emulation logic
│   │   └── scenarios.ts           # Demo scenarios
│   ├── store/               # Redux store
│   │   ├── store.ts              # Store configuration
│   │   └── graphSlice.ts         # Graph state management
│   ├── hooks/               # Custom React hooks
│   │   ├── redux.ts              # Redux typed hooks
│   │   ├── useGraphAnimations.ts # Animation logic
│   │   └── useViewportFocus.ts   # Viewport focus handling
│   ├── types/               # TypeScript types
│   │   └── graph.ts              # Graph data types
│   ├── utils/               # Utility functions
│   │   ├── cytoscapeStyles.ts    # Graph styling
│   │   ├── layoutCalculator.ts   # Layout algorithms
│   │   ├── sizeCalculator.ts     # Size calculations
│   │   └── mergeLogic.ts         # Merge/branch logic
│   ├── App.tsx              # Root component
│   ├── main.tsx            # Entry point
│   └── index.css           # Global styles
├── docs/                   # Documentation
│   ├── ARCHITECTURE.md     # Technical architecture
│   ├── USER_GUIDE.md       # User interaction guide
│   ├── TECHNICAL_IMPLEMENTATION.md  # Detailed technical implementation
│   ├── DEVELOPMENT_GUIDE.md         # Development workflow and guidelines
│   ├── QUICK_REFERENCE.md           # Quick reference and code snippets
│   └── LIBRARIES.md        # Library references and usage
└── README.md               # This file
```

## Documentation

- **[Architecture](./docs/ARCHITECTURE.md)**: Technical architecture overview
- **[User Guide](./docs/USER_GUIDE.md)**: Comprehensive user interaction guide
- **[Technical Implementation](./docs/TECHNICAL_IMPLEMENTATION.md)**: Detailed technical documentation with code patterns and references
- **[Development Guide](./docs/DEVELOPMENT_GUIDE.md)**: Development workflow, code conventions, and contribution guidelines
- **[Quick Reference](./docs/QUICK_REFERENCE.md)**: Quick reference guide with code snippets and common patterns
- **[Libraries](./docs/LIBRARIES.md)**: Library references and usage notes

## Development

### Key Concepts

#### Node Types
- `chorus`: Main conversation step (vertical chain)
- `agent`: Agent node (left branch)
- `tool`: Tool action node (left branch)
- `memory`: Memory recall node (right branch)
- `thinking`: Thinking/processing node (right branch)
- `user`: User message node

#### Edge Types
- `parent-child`: Standard parent-child relationship
- `reference`: Reference link (e.g., memory to referenced node)
- `merge`: Merge relationship (merged nodes)

#### Focus Depth
The focus depth (0-1) determines which nodes are large or small:
- 0 = newest nodes are large (at bottom)
- 1 = oldest nodes are large (at top)
- Scrolling adjusts this value dynamically

## Future Enhancements

Potential improvements for production:

- [ ] Real AI integration (replace emulator)
- [ ] Virtual scrolling for 1000+ nodes
- [ ] Node clustering for performance
- [ ] Export/import graph data
- [ ] Collaborative editing
- [ ] Advanced search and filtering
- [ ] Custom node styling per agent type
- [ ] Animation timeline scrubber
- [ ] Keyboard shortcuts
- [ ] Mobile touch gestures

## License

[Add your license here]

## Contributing

This is a proof-of-concept project. Contributions and suggestions are welcome!

## Acknowledgments

- Inspired by the need for better visibility into AI agent inner workings
- UI design inspired by Apple's liquid glassmorphism aesthetic
- Built with modern web technologies for maximum flexibility
