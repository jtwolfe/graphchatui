# Quick Reference Guide

This guide provides quick reference for common operations, code snippets, and frequently used patterns in Graph Chat UI.

## Table of Contents

1. [Common Code Snippets](#common-code-snippets)
2. [Redux Actions](#redux-actions)
3. [Emulator Engine Methods](#emulator-engine-methods)
4. [Utility Functions](#utility-functions)
5. [Type Definitions](#type-definitions)
6. [React Patterns](#react-patterns)

## Common Code Snippets

### Creating a Node

```typescript
import { addNode } from '../store/graphSlice';
import type { Node } from '../types/graph';

const newNode: Node = {
  id: `node_${Date.now()}`,
  type: 'agent',
  content: { text: 'Agent content' },
  position: { x: 0, y: 0 },
  size: 1,
  timestamp: Date.now(),
};

dispatch(addNode(newNode));
```

### Creating an Edge

```typescript
import { addEdge } from '../store/graphSlice';
import type { Edge } from '../types/graph';

const newEdge: Edge = {
  id: `edge_${Date.now()}`,
  source: 'node1_id',
  target: 'node2_id',
  type: 'parent-child',
};

dispatch(addEdge(newEdge));
```

### Selecting Nodes

```typescript
import { selectNode, toggleNodeSelection, clearSelection } from '../store/graphSlice';

// Single select
dispatch(selectNode(nodeId));

// Multi-select (toggle)
dispatch(toggleNodeSelection(nodeId));

// Clear selection
dispatch(clearSelection());
```

### Updating Node

```typescript
import { updateNode } from '../store/graphSlice';

dispatch(updateNode({
  id: nodeId,
  updates: {
    content: { text: 'New text' },
    size: 0.8,
  }
}));
```

### Accessing Redux State

```typescript
import { useAppSelector } from '../hooks/redux';

const { nodes, edges, selectedNodes, focusDepth } = useAppSelector(state => state.graph);
```

### Dispatching Actions

```typescript
import { useAppDispatch } from '../hooks/redux';
import { addNode } from '../store/graphSlice';

const dispatch = useAppDispatch();
dispatch(addNode(newNode));
```

## Redux Actions

### Available Actions

```typescript
// Nodes
addNode(node: Node)
addNodes(nodes: Node[])
updateNode({ id: string, updates: Partial<Node> })
removeNode(id: string)

// Edges
addEdge(edge: Edge)
addEdges(edges: Edge[])
removeEdge(id: string)

// Selection
selectNode(id: string)
deselectNode(id: string)
toggleNodeSelection(id: string)
clearSelection()

// Focus
setFocusDepth(depth: number)

// Chorus
setActiveChorus(id: string | undefined)
addParallelChorus(id: string)
removeParallelChorus(id: string)

// Other
markNodeAsDragged(id: string)
resetGraph()
```

## Emulator Engine Methods

### Initialization

```typescript
import { EmulatorEngine } from '../engine/EmulatorEngine';
import { useStore } from 'react-redux';
import type { RootState } from '../store/store';

const dispatch = useAppDispatch();
const store = useStore<RootState>();
const emulator = new EmulatorEngine(dispatch, () => store.getState());
```

### Creating Nodes

```typescript
// Create chorus cycle
const chorusId = await emulator.runChorusCycle('Chorus content', true);

// Spawn agent
const agentId = emulator.spawnAgent('agent-type', chorusId);

// Perform tool action
const toolId = emulator.performToolAction('tool-name', { param: 'value' }, parentId);

// Recall memory
const memoryId = emulator.recallMemory('Memory text', chorusId, referencedNodeId);

// Extract thinking
const thinkingId = emulator.extractThinking('Thinking text', chorusId);

// Add user message
const userId = emulator.addUserMessage('User message', targetNodeId);

// Merge nodes
const mergedId = emulator.mergeNodes([nodeId1, nodeId2], nodes, edges);

// Create parallel chorus
const parallelId = emulator.createParallelChorus(parentChorusId, nodes);
```

### Streaming Text

```typescript
// Stream text to node (used internally)
await emulator.streamTextToNode(nodeId, 'Full text', 3, 40);
// Parameters: nodeId, text, characters per chunk, delay in ms
```

### Adding Media

```typescript
import type { MediaItem } from '../types/graph';

const media: MediaItem = {
  type: 'image',
  url: 'https://example.com/image.jpg',
  name: 'Image',
  thumbnail: 'https://example.com/thumb.jpg',
};

emulator.addMediaToNode(nodeId, media);
```

## Utility Functions

### Layout Calculation

```typescript
import { calculateTreeLayout } from '../utils/layoutCalculator';

const positions = calculateTreeLayout(nodes, edges, {
  mainChainVerticalSpacing: 150,
  branchHorizontalSpacing: 200,
  branchVerticalSpacing: 100,
});

// Returns Map<string, { x: number, y: number }>
const nodePosition = positions.get(nodeId);
```

### Size Calculation

```typescript
import { calculateAllNodeSizes, calculateNodeSize } from '../utils/sizeCalculator';

// Calculate all node sizes
const sizes = calculateAllNodeSizes(nodes, focusDepth);

// Calculate single node size
const maxTimestamp = Math.max(...nodes.map(n => n.timestamp));
const size = calculateNodeSize(node, focusDepth, maxTimestamp);
```

### Merging Nodes

```typescript
import { mergeNodes } from '../utils/mergeLogic';

const { mergedNode, newEdges } = mergeNodes([nodeId1, nodeId2], nodes, edges);
```

### Creating Parallel Chorus

```typescript
import { createParallelChorus } from '../utils/mergeLogic';

const { newChorus, newEdge } = createParallelChorus(parentChorusId, nodes);
```

### Node Colors

```typescript
import { getNodeColor } from '../utils/cytoscapeStyles';

const color = getNodeColor('agent'); // Returns rgba string
```

## Type Definitions

### Node

```typescript
interface Node {
  id: string;
  type: NodeType;
  content: NodeContent;
  position: NodePosition;
  size: number; // 0-1 scale factor
  timestamp: number;
  parentId?: string;
  referencedNodeIds?: string[];
  metadata?: Record<string, any>;
}
```

### Node Types

```typescript
type NodeType = 'chorus' | 'agent' | 'tool' | 'memory' | 'thinking' | 'user';
```

### Node Content

```typescript
interface NodeContent {
  text?: string;
  media?: MediaItem[];
}
```

### Edge

```typescript
interface Edge {
  id: string;
  source: string; // node id
  target: string; // node id
  type: EdgeType;
}
```

### Edge Types

```typescript
type EdgeType = 'parent-child' | 'reference' | 'merge';
```

### Graph State

```typescript
interface GraphState {
  nodes: Node[];
  edges: Edge[];
  focusDepth: number; // 0-1
  selectedNodes: string[];
  activeChorusId?: string;
  parallelChoruses: string[];
}
```

## React Patterns

### Custom Hook with Redux

```typescript
import { useAppSelector, useAppDispatch } from '../hooks/redux';

export function useGraphNodes() {
  const nodes = useAppSelector(state => state.graph.nodes);
  const dispatch = useAppDispatch();
  
  const addNode = (node: Node) => {
    dispatch(addNode(node));
  };
  
  return { nodes, addNode };
}
```

### Component with Redux

```typescript
import { useAppSelector, useAppDispatch } from '../hooks/redux';
import { selectNode } from '../store/graphSlice';

export default function MyComponent() {
  const { nodes, selectedNodes } = useAppSelector(state => state.graph);
  const dispatch = useAppDispatch();
  
  const handleSelect = (id: string) => {
    dispatch(selectNode(id));
  };
  
  return (
    <div>
      {nodes.map(node => (
        <div key={node.id} onClick={() => handleSelect(node.id)}>
          {node.content.text}
        </div>
      ))}
    </div>
  );
}
```

### Memoized Calculations

```typescript
import { useMemo } from 'react';
import { calculateTreeLayout } from '../utils/layoutCalculator';

const layoutPositions = useMemo(() => {
  return calculateTreeLayout(nodes, edges);
}, [nodes, edges]);
```

### Effect with Cleanup

```typescript
import { useEffect } from 'react';

useEffect(() => {
  const cy = cytoscape({ /* ... */ });
  
  return () => {
    cy.destroy();
  };
}, []);
```

### Callback Optimization

```typescript
import { useCallback } from 'react';

const handleClick = useCallback((id: string) => {
  dispatch(selectNode(id));
}, [dispatch]);
```

## Common Patterns

### ID Generation

```typescript
const generateId = (prefix: string) => {
  return `${prefix}_${Date.now()}_${Math.random()}`;
};
```

### Edge Existence Check

```typescript
const edgeExists = (source: string, target: string, edges: Edge[]) => {
  return edges.some(e => e.source === source && e.target === target);
};
```

### Finding Root Nodes

```typescript
const rootNodes = nodes.filter(node => {
  return node.type === 'chorus' && !edges.some(e => e.target === node.id);
});
```

### Finding Children

```typescript
const getChildren = (nodeId: string, edges: Edge[]) => {
  return edges
    .filter(e => e.source === nodeId && e.type === 'parent-child')
    .map(e => e.target);
};
```

### Finding Parent

```typescript
const getParent = (nodeId: string, edges: Edge[]) => {
  const edge = edges.find(e => e.target === nodeId && e.type === 'parent-child');
  return edge?.source;
};
```

## Quick Tips

1. **Always use typed Redux hooks**: `useAppSelector` and `useAppDispatch`
2. **Memoize expensive calculations**: Use `useMemo` for layout calculations
3. **Clean up effects**: Return cleanup functions from `useEffect`
4. **Use callbacks**: Wrap event handlers in `useCallback` when passing to children
5. **Generate unique IDs**: Use timestamp + counter pattern for IDs
6. **Check edge existence**: Prevent duplicate edges before creating
7. **Preserve positions**: Respect manually dragged node positions
8. **Stream text**: Use streaming for realistic AI response simulation

## Cheat Sheet

```
Node Creation:     emulator.runChorusCycle()
Edge Creation:     dispatch(addEdge(edge))
Node Selection:    dispatch(selectNode(id))
State Access:      useAppSelector(state => state.graph)
Action Dispatch:   dispatch(action(payload))
Layout Calc:       calculateTreeLayout(nodes, edges)
Size Calc:         calculateAllNodeSizes(nodes, focusDepth)
Merge Nodes:       mergeNodes([id1, id2], nodes, edges)
```

---

**Last Updated:** Based on current codebase state


