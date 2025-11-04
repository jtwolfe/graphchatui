# Architecture Documentation

## Overview

Graph Chat UI is a single-page React application that visualizes AI conversations as an interactive graph. The architecture is designed to be modular, performant, and extensible.

## System Architecture

```
┌─────────────────────────────────────────────────────────┐
│                     React App                            │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │   App.tsx    │→ │ GraphContainer│→ │ ControlPanel │  │
│  └──────────────┘  └──────────────┘  └──────────────┘  │
└─────────────────────────────────────────────────────────┘
                          │
                          ↓
┌─────────────────────────────────────────────────────────┐
│              Redux Store (State Management)             │
│  ┌──────────────────────────────────────────────────┐  │
│  │           graphSlice (GraphState)                  │  │
│  │  - nodes: Node[]                                  │  │
│  │  - edges: Edge[]                                  │  │
│  │  - focusDepth: number                             │  │
│  │  - selectedNodes: string[]                        │  │
│  │  - activeChorusId?: string                        │  │
│  └──────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────┘
                          │
                          ↓
┌─────────────────────────────────────────────────────────┐
│              Cytoscape.js (Graph Rendering)              │
│  ┌──────────────────────────────────────────────────┐  │
│  │  - Graph canvas rendering                         │  │
│  │  - Node/edge visualization                        │  │
│  │  - Layout algorithms (dagre)                      │  │
│  │  - Event handling (click, wheel, pan, zoom)       │  │
│  └──────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────┘
                          │
                          ↓
┌─────────────────────────────────────────────────────────┐
│              Emulator Engine (Simulation)                │
│  ┌──────────────────────────────────────────────────┐  │
│  │  - runChorusCycle()                              │  │
│  │  - spawnAgent()                                  │  │
│  │  - performToolAction()                          │  │
│  │  - recallMemory()                                │  │
│  │  - extractThinking()                            │  │
│  │  - mergeNodes()                                  │  │
│  └──────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────┘
```

## Data Flow

### 1. User Interaction Flow

```
User Action → Component Event Handler → Redux Action → State Update → Re-render
```

Example: User clicks "Run Chorus Cycle"
1. `ControlPanel` button onClick handler
2. Calls `emulator.runChorusCycle()`
3. Emulator dispatches `addNode()` and `addEdge()` actions
4. Redux store updates
5. `GraphContainer` receives new state via `useAppSelector`
6. Cytoscape graph re-renders with new nodes

### 2. Graph Update Flow

```
State Change → Layout Calculation → Size Calculation → Cytoscape Update
```

When nodes/edges change:
1. `calculateTreeLayout()` computes positions
2. `calculateAllNodeSizes()` computes sizes based on focusDepth
3. Cytoscape elements are created/updated
4. Graph re-renders

## Core Components

### GraphContainer

Main visualization component.

**Responsibilities:**
- Initialize and manage Cytoscape instance
- Handle user interactions (click, scroll, pan, zoom)
- Update graph when Redux state changes
- Calculate and apply layouts
- Manage node selection

**Key Logic:**
- Uses `useEffect` to initialize Cytoscape once
- Listens to Redux state changes to update graph
- Handles wheel events to adjust `focusDepth`
- Manages node selection state

### EmulatorEngine

Simulates AI behaviors without real AI integration.

**Responsibilities:**
- Generate nodes and edges for different AI behaviors
- Maintain node/edge ID counters
- Dispatch Redux actions to update state
- Provide API for all emulation operations

**Key Methods:**
- `runChorusCycle()`: Creates new chorus node
- `spawnAgent()`: Creates agent node (left branch)
- `performToolAction()`: Creates tool node (left branch)
- `recallMemory()`: Creates memory node (right branch)
- `extractThinking()`: Creates thinking node (right branch)
- `mergeNodes()`: Combines nodes into new chorus

### ControlPanel

Floating control panel for emulation.

**Responsibilities:**
- Display emulation controls
- Handle button clicks
- Show interaction hints
- Display selection count

### NodeModal

Modal dialog for adding user context to nodes.

**Responsibilities:**
- Display node information
- Accept user input
- Submit context to emulator

## State Management

### Redux Store Structure

```typescript
{
  graph: {
    nodes: Node[],
    edges: Edge[],
    focusDepth: number,      // 0-1, controls node sizing
    selectedNodes: string[],  // Selected node IDs
    activeChorusId?: string,  // Currently active chorus
    parallelChoruses: string[] // Parallel chorus IDs
  }
}
```

### Key Actions

- `addNode(node)`: Add a new node
- `addEdge(edge)`: Add a new edge
- `updateNode(id, updates)`: Update node properties
- `setFocusDepth(depth)`: Update focus depth
- `selectNode(id)`: Select a node
- `toggleNodeSelection(id)`: Toggle selection
- `clearSelection()`: Clear all selections

## Layout Algorithms

### Tree Layout

The `calculateTreeLayout()` function:
1. Finds root nodes (chorus nodes with no parent)
2. Positions chorus nodes vertically (main chain)
3. Positions child nodes relative to parents:
   - Left branches: `x = -branchHorizontalSpacing`
   - Right branches: `x = +branchHorizontalSpacing`
   - Vertical spacing: `y = parentY + offset`

### Dynamic Sizing

The `calculateNodeSize()` function:
1. Calculates node age (0 = newest, 1 = oldest)
2. Calculates distance from focus depth
3. Applies size factor: `size = baseSize * (1 - distance * 0.8)`
4. Ensures minimum size: `max(minSize, calculatedSize)`

## Performance Considerations

### Current Optimizations

1. **React.memo**: Components memoized where appropriate
2. **Batched Updates**: Redux Toolkit batches actions
3. **Layout Caching**: Positions calculated once per update
4. **Selective Rendering**: Only visible nodes rendered

### Potential Optimizations

For 1000+ nodes:
1. **Virtualization**: Only render nodes in viewport
2. **Clustering**: Group small nodes into clusters
3. **Level-of-Detail**: Reduce detail for distant nodes
4. **Web Workers**: Move layout calculations to worker thread

## Extension Points

### Adding New Node Types

1. Add type to `NodeType` in `types/graph.ts`
2. Add color mapping in `utils/cytoscapeStyles.ts`
3. Update layout logic in `layoutCalculator.ts` if needed
4. Add emulator method in `EmulatorEngine.ts`

### Adding New Interactions

1. Add handler in `GraphContainer.tsx`
2. Dispatch Redux action if state change needed
3. Update UI in `ControlPanel.tsx` if needed

### Integrating Real AI

Replace `EmulatorEngine` with real AI integration:
1. Create `AIEngine` class similar to `EmulatorEngine`
2. Replace emulator methods with API calls
3. Handle streaming responses if needed
4. Map AI responses to graph nodes

## File Structure

```
src/
├── components/       # React components
├── engine/          # Emulation/AI logic
├── store/           # Redux store
├── hooks/           # Custom React hooks
├── types/           # TypeScript types
└── utils/           # Utility functions
```

## Dependencies

### Core Dependencies
- `react`, `react-dom`: UI framework
- `cytoscape`: Graph visualization
- `cytoscape-dagre`: Tree layout algorithm
- `@reduxjs/toolkit`: State management
- `framer-motion`: Animations (ready for use)

### UI Dependencies
- `tailwindcss`: Utility-first CSS
- `@radix-ui/*`: Accessible UI primitives
- `react-player`: Multimedia support

## Build System

- **Vite**: Fast build tool with HMR
- **TypeScript**: Type safety
- **ESLint**: Code quality

## Testing Strategy

Currently, the POC focuses on manual testing. For production:
- Unit tests for utility functions
- Integration tests for Redux actions
- E2E tests for user interactions
- Performance tests for large graphs

