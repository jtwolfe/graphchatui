# Technical Implementation Documentation

This document provides detailed technical documentation about the current implementation of Graph Chat UI, including architecture decisions, code patterns, and references to the technologies used.

## Table of Contents

1. [Technology Stack](#technology-stack)
2. [Architecture Overview](#architecture-overview)
3. [Core Components](#core-components)
4. [State Management](#state-management)
5. [Graph Visualization](#graph-visualization)
6. [Layout Algorithms](#layout-algorithms)
7. [Data Flow](#data-flow)
8. [Key Implementation Patterns](#key-implementation-patterns)
9. [Performance Considerations](#performance-considerations)
10. [References](#references)

## Technology Stack

### Frontend Framework

**React 19.1.1** with TypeScript
- Modern React with hooks-based architecture
- Full TypeScript support for type safety
- Component-based architecture for modularity

**References:**
- React Documentation: https://react.dev/
- TypeScript Handbook: https://www.typescriptlang.org/docs/

### Build Tool

**Vite 7.1.7**
- Fast development server with Hot Module Replacement (HMR)
- Optimized production builds
- Native ES module support

**References:**
- Vite Documentation: https://vite.dev/

### Graph Visualization Libraries

#### Cytoscape.js (v3.33.1)
The project uses Cytoscape.js as the primary graph visualization engine in `GraphContainer.tsx`. Cytoscape.js provides:
- Canvas-based rendering for performance
- Custom styling through stylesheets
- Built-in event handling
- Layout algorithms support

**Current Usage:**
- Graph rendering with custom node/edge styles
- ELK layout algorithm integration (with dagre fallback)
- Event handling for node selection, zoom, pan
- Dynamic node sizing based on focus depth

**References:**
- Cytoscape.js Documentation: https://js.cytoscape.org/
- Cytoscape.js API Reference: https://js.cytoscape.org/#core
- Cytoscape.js Stylesheet: https://js.cytoscape.org/#style

#### React Flow (@xyflow/react v12.9.2)
An alternative graph visualization implementation using React Flow in `GraphFlowSimple.tsx`. React Flow provides:
- React component-based nodes
- Built-in drag & drop
- Zoom and pan controls
- Custom node types support

**Current Usage:**
- Custom node components (`BubbleNode`, `ChorusNode`)
- Layout calculation with `calculateTreeLayout`
- Position synchronization with Redux state
- Manual node dragging support

**References:**
- React Flow Documentation: https://reactflow.dev/docs
- React Flow Examples: https://reactflow.dev/examples
- React Flow API: https://reactflow.dev/api-reference/react-flow

**Note:** The project currently has both implementations (`GraphContainer` with Cytoscape.js and `GraphFlowSimple` with React Flow). The active implementation appears to be `GraphFlowSimple` based on `App.tsx`.

### Layout Algorithms

#### ELK (Eclipse Layout Kernel)
**ELKJS v0.11.0** via `cytoscape-elk v2.3.0`

ELK provides sophisticated graph layout algorithms, particularly useful for hierarchical layouts. The project uses the "layered" algorithm for tree-like structures.

**Configuration:**
```typescript
{
  algorithm: 'layered',
  'elk.direction': 'DOWN',
  'elk.spacing.nodeNode': 60,
  'elk.layered.spacing.nodeNodeBetweenLayers': 140,
  'elk.spacing.edgeNode': 40,
}
```

**References:**
- ELKJS Documentation: https://github.com/kieler/elkjs
- ELK Layout Algorithms: https://www.eclipse.org/elk/documentation/algorithms.html
- ELK Options: https://www.eclipse.org/elk/reference/algorithms.html

#### Dagre Layout
**cytoscape-dagre v2.5.0**

Dagre is a hierarchical layout algorithm for directed graphs. Used as a fallback when ELK layout fails.

**References:**
- Dagre Documentation: https://github.com/dagrejs/dagre
- Cytoscape Dagre Extension: https://github.com/cytoscape/cytoscape.js-dagre

### State Management

**Redux Toolkit v2.9.2**

The project uses Redux Toolkit for centralized state management, following modern Redux patterns with:
- `createSlice` for reducer creation
- Immer integration for immutable updates
- TypeScript support throughout

**Store Structure:**
```typescript
{
  graph: {
    nodes: Node[],
    edges: Edge[],
    focusDepth: number,      // 0-1, controls node sizing
    selectedNodes: string[],
    activeChorusId?: string,
    parallelChoruses: string[]
  }
}
```

**References:**
- Redux Toolkit Documentation: https://redux-toolkit.js.org/
- Redux Toolkit TypeScript Guide: https://redux-toolkit.js.org/usage/usage-with-typescript
- Redux Best Practices: https://redux.js.org/style-guide/

### Styling

**Tailwind CSS v4.1.16**

Utility-first CSS framework. The project uses:
- Custom glassmorphism effects
- Responsive design utilities
- Custom color scheme

**Note:** Some components use inline styles due to Tailwind CSS v4 compatibility considerations.

**References:**
- Tailwind CSS Documentation: https://tailwindcss.com/docs
- Tailwind CSS v4 Migration: https://tailwindcss.com/docs/v4-beta

### UI Components

**Radix UI** (various versions)
- `@radix-ui/react-dialog`: Accessible modal dialogs
- `@radix-ui/react-select`: Accessible select components
- `@radix-ui/react-toast`: Toast notifications

**References:**
- Radix UI Documentation: https://www.radix-ui.com/
- Radix UI Accessibility: https://www.radix-ui.com/primitives/docs/overview/accessibility

### Animation Library

**Framer Motion v12.23.24**

Ready for use but not currently integrated. Could be used for:
- Smooth node appearance animations
- Layout transitions
- Size/scale animations

**References:**
- Framer Motion Documentation: https://www.framer.com/motion/
- Framer Motion Examples: https://www.framer.com/motion/examples/

## Architecture Overview

### Component Hierarchy

```
App.tsx
├── GraphFlowSimple.tsx (Main graph visualization)
│   ├── BubbleNode.tsx (Custom node component)
│   ├── ChorusNode.tsx (Custom chorus node component)
│   ├── Background (React Flow component)
│   └── Controls (React Flow component)
├── ControlPanel.tsx (Emulation controls)
└── Composer.tsx (User input component)
```

### Data Flow Architecture

```
User Interaction
    ↓
Component Event Handler
    ↓
EmulatorEngine Method
    ↓
Redux Action Dispatch
    ↓
State Update (Redux Slice)
    ↓
Component Re-render (via useAppSelector)
    ↓
Graph Visualization Update
```

### Separation of Concerns

1. **Components** (`src/components/`): React UI components
2. **Engine** (`src/engine/`): Business logic and emulation
3. **Store** (`src/store/`): State management (Redux)
4. **Utils** (`src/utils/`): Pure utility functions
5. **Types** (`src/types/`): TypeScript type definitions
6. **Hooks** (`src/hooks/`): Custom React hooks

## Core Components

### GraphFlowSimple.tsx

**Purpose:** Main graph visualization component using React Flow

**Key Features:**
- Converts Redux graph state to React Flow nodes/edges
- Handles node position synchronization
- Manages node dragging and position updates
- Applies custom tree layout algorithm

**Implementation Details:**
- Uses `useNodesState` and `useEdgesState` hooks from React Flow
- Calculates layout positions using `calculateTreeLayout` utility
- Preserves manually dragged node positions
- Syncs position changes back to Redux store

**Key Code Patterns:**
```typescript
// Layout calculation memoization
const layoutPositions = useMemo(() => {
  return calculateTreeLayout(graphNodes, graphEdges);
}, [graphNodes, graphEdges]);

// Position priority logic
1. Existing React Flow position (preserves drag)
2. Manually positioned stored position
3. Layout position
4. Stored position (if not default)
5. Random fallback
```

### EmulatorEngine.ts

**Purpose:** Simulates AI agent behaviors without real AI integration

**Key Methods:**

1. **`runChorusCycle()`**: Creates new chorus node (main conversation step)
   - Generates unique ID with timestamp
   - Links to previous chorus if exists
   - Optionally spawns default agents (information-gathering, relevance-management, memory-management)

2. **`spawnAgent()`**: Creates agent node (left branch)
   - Links to parent chorus
   - Connects information-gathering agents to other agents

3. **`performToolAction()`**: Creates tool action node (left branch)
   - Represents tool usage (e.g., web search)
   - Links to parent node (typically agent)

4. **`recallMemory()`**: Creates memory recall node (right branch)
   - Can reference previous nodes
   - Creates reference edges

5. **`extractThinking()`**: Creates thinking node (right branch)
   - Streams text content character by character
   - Links to related nodes (agents/tools)

6. **`addUserMessage()`**: Creates user message node
   - Streams message content
   - Links to target node

7. **`mergeNodes()`**: Combines multiple nodes into new chorus
   - Merges content from selected nodes
   - Creates merge edges

**Streaming Implementation:**
The engine implements text streaming for realistic AI response simulation:
```typescript
async streamTextToNode(nodeId: string, fullText: string, token: number = 3, intervalMs: number = 40)
```
- Chunks text into small segments
- Updates node content incrementally
- Sets streaming metadata flag

### ControlPanel.tsx

**Purpose:** Floating control panel for emulation controls

**Features:**
- Glassmorphism UI design
- Button state management (disabled/enabled based on conditions)
- Selection count display
- Quick demo trigger

**Implementation:**
- Fixed position overlay
- Uses inline styles for glassmorphism effect
- Syncs with Redux state for button states

### Node Components

#### BubbleNode.tsx
Custom React Flow node component for standard nodes (agents, tools, memory, thinking, user).

#### ChorusNode.tsx
Custom React Flow node component for chorus nodes (main conversation steps).

**Note:** These components are defined but may need integration with React Flow's node rendering system.

## State Management

### Graph Slice (`graphSlice.ts`)

**Reducers:**
- `addNode`: Add single node
- `addNodes`: Add multiple nodes (batch)
- `updateNode`: Update node properties
- `removeNode`: Remove node and associated edges
- `addEdge`: Add single edge
- `addEdges`: Add multiple edges (batch)
- `removeEdge`: Remove edge
- `setFocusDepth`: Update focus depth (0-1)
- `selectNode`: Add node to selection
- `deselectNode`: Remove node from selection
- `clearSelection`: Clear all selections
- `toggleNodeSelection`: Toggle node selection state
- `setActiveChorus`: Set active chorus ID
- `addParallelChorus`: Add parallel chorus ID
- `removeParallelChorus`: Remove parallel chorus ID
- `markNodeAsDragged`: Mark node as manually positioned
- `resetGraph`: Reset to initial state

**Type Safety:**
- Uses `PayloadAction<T>` for typed actions
- Immer integration for immutable updates
- Full TypeScript support

### Custom Hooks

#### `useAppSelector` and `useAppDispatch` (`hooks/redux.ts`)
Typed wrappers around React Redux hooks for TypeScript support.

#### `useViewportFocus` (`hooks/useViewportFocus.ts`)
Handles viewport focus calculations for dynamic node sizing.

#### `useGraphAnimations` (`hooks/useGraphAnimations.ts`)
Manages graph animations (ready for Framer Motion integration).

## Graph Visualization

### Layout Calculation (`utils/layoutCalculator.ts`)

**`calculateTreeLayout()` Function:**

Purpose: Calculate hierarchical tree layout positions

Algorithm:
1. Build adjacency lists from edges
2. Find and position chorus nodes (main chain) vertically
3. Position child nodes relative to parents:
   - Left branches (agents, tools): `x = -branchHorizontalSpacing`
   - Right branches (memory, thinking): `x = +branchHorizontalSpacing`
   - Vertical spacing: `y = parentY + offset`

Configuration:
```typescript
{
  mainChainVerticalSpacing: 150,
  branchHorizontalSpacing: 200,
  branchVerticalSpacing: 100,
  baseNodeSize: 120,
  minNodeSize: 20,
}
```

### Size Calculation (`utils/sizeCalculator.ts`)

**`calculateAllNodeSizes()` Function:**

Purpose: Calculate dynamic node sizes based on focus depth

Algorithm:
1. Calculate node age (0 = newest, 1 = oldest)
2. Calculate distance from focus depth
3. Apply size factor: `size = baseSize * (1 - distance * 0.8)`
4. Enforce minimum size

**Focus Depth:**
- `0`: Newest nodes are large (at bottom)
- `1`: Oldest nodes are large (at top)
- Adjusted via scroll wheel

### Styling (`utils/cytoscapeStyles.ts`)

**Node Type Colors:**
- `chorus`: Purple (`rgba(147, 51, 234, 0.2)`)
- `agent`: Blue (`rgba(59, 130, 246, 0.0)`)
- `tool`: Green (`rgba(34, 197, 94, 0.0)`)
- `memory`: Yellow (`rgba(251, 191, 36, 0.0)`)
- `thinking`: Orange (`rgba(249, 115, 22, 0.0)`)
- `user`: Pink (`rgba(236, 72, 153, 0.0)`)

**Edge Types:**
- `parent-child`: Solid white lines
- `reference`: Dashed yellow lines
- `merge`: Purple lines (thicker)

## Data Flow

### Adding a New Node

1. User clicks button in `ControlPanel`
2. Handler calls `EmulatorEngine` method (e.g., `spawnAgent()`)
3. Engine generates node with unique ID
4. Engine dispatches `addNode()` action
5. Redux store updates
6. `GraphFlowSimple` receives new state via `useAppSelector`
7. Component converts node to React Flow format
8. Layout is recalculated
9. Graph re-renders with new node

### Node Selection Flow

1. User clicks node in React Flow
2. React Flow `onNodesChange` handler fires
3. Component dispatches `selectNode()` or `toggleNodeSelection()`
4. Redux store updates selection state
5. Component highlights selected nodes
6. `ControlPanel` updates button states based on selection

### Focus Depth Adjustment

1. User scrolls mouse wheel
2. React Flow handles wheel event
3. Component calculates new focus depth
4. Dispatches `setFocusDepth()` action
5. Redux store updates
6. `calculateAllNodeSizes()` recalculates sizes
7. Graph re-renders with new sizes

## Key Implementation Patterns

### ID Generation Pattern

```typescript
private generateId(prefix: string): string {
  return `${prefix}_${Date.now()}_${++this.nodeCounter}`;
}
```

Combines prefix, timestamp, and counter for unique IDs across sessions.

### Edge Existence Check

```typescript
private edgeExists(source: string, target: string): boolean {
  const edges = this.getCurrentEdges();
  return edges.some(e => e.source === source && e.target === target);
}
```

Prevents duplicate edges when creating connections.

### Position Preservation Pattern

In `GraphFlowSimple.tsx`, node positions are preserved in this priority order:
1. Existing React Flow position (preserves user drag)
2. Manually positioned stored position
3. Calculated layout position
4. Stored position (if not default)
5. Random fallback

### Streaming Text Pattern

```typescript
async streamTextToNode(nodeId: string, fullText: string, token: number = 3, intervalMs: number = 40)
```

- Chunks text into segments
- Updates node content incrementally
- Sets streaming metadata flag
- Uses `setTimeout` for timing

### Merge Logic Pattern

```typescript
export function mergeNodes(nodeIds: string[], nodes: Node[], edges: Edge[]): { mergedNode: Node; newEdges: Edge[] }
```

- Filters nodes by IDs
- Combines text content with separator
- Merges all media items
- Creates merge edges
- Returns new node and edges (pure function)

## Performance Considerations

### Current Optimizations

1. **Memoization**: Layout calculations memoized with `useMemo`
2. **Batched Updates**: Redux Toolkit batches actions automatically
3. **Selective Rendering**: Only visible nodes rendered (React Flow handles this)
4. **Layout Caching**: Positions calculated once per graph update
5. **Change Detection**: Graph signature comparison prevents unnecessary recalculations

### Potential Optimizations

For graphs with 1000+ nodes:

1. **Virtualization**: Only render nodes in viewport
2. **Level-of-Detail (LOD)**: Reduce detail for distant nodes
3. **Clustering**: Group small nodes into clusters
4. **Web Workers**: Move layout calculations to worker thread
5. **Debouncing**: Debounce rapid state updates
6. **Incremental Layout**: Only recalculate changed portions

### Performance Monitoring

Consider adding:
- React DevTools Profiler
- Performance marks/measures
- Node count monitoring
- Render time tracking

## References

### Official Documentation

- **React**: https://react.dev/
- **TypeScript**: https://www.typescriptlang.org/docs/
- **Vite**: https://vite.dev/
- **Cytoscape.js**: https://js.cytoscape.org/
- **React Flow**: https://reactflow.dev/docs
- **Redux Toolkit**: https://redux-toolkit.js.org/
- **ELKJS**: https://github.com/kieler/elkjs
- **Tailwind CSS**: https://tailwindcss.com/docs
- **Radix UI**: https://www.radix-ui.com/
- **Framer Motion**: https://www.framer.com/motion/

### Graph Visualization Resources

- **Cytoscape.js Tutorial**: https://js.cytoscape.org/#getting-started
- **React Flow Examples**: https://reactflow.dev/examples
- **ELK Layout Algorithms**: https://www.eclipse.org/elk/documentation/algorithms.html
- **Dagre Documentation**: https://github.com/dagrejs/dagre

### Best Practices

- **React Performance**: https://react.dev/learn/render-and-commit
- **Redux Best Practices**: https://redux.js.org/style-guide/
- **TypeScript Best Practices**: https://www.typescriptlang.org/docs/handbook/declaration-files/do-s-and-don-ts.html
- **Graph Layout Algorithms**: https://en.wikipedia.org/wiki/Graph_drawing

### Related Projects

- **Cytoscape.js Examples**: https://js.cytoscape.org/#demos
- **React Flow Examples**: https://reactflow.dev/examples
- **ELK Examples**: https://www.eclipse.org/elk/examples.html

---

**Last Updated:** Based on current codebase state as of project documentation date
**Version:** 0.0.0 (Proof of Concept)


