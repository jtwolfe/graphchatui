# Library Documentation Reference

This document provides quick references to the key libraries used in this project and their documentation.

## Core Libraries

### React Flow (@xyflow/react)
**Version:** 12.9.2  
**Documentation:** https://reactflow.dev/docs  
**Examples:** https://reactflow.dev/examples

**Key Features:**
- Interactive node-based graphs
- Custom node components (React components)
- Built-in drag & drop
- Zoom, pan, and fit view
- Background grid patterns
- Panel component for UI overlays

**Key Components:**
- `ReactFlow` - Main graph component
- `Background` - Grid pattern overlay
- `Controls` - Zoom/pan controls
- `Panel` - Positioned UI overlays (top-right, bottom-left, etc.)
- `Handle` - Connection points on nodes
- `useNodesState`, `useEdgesState` - State management hooks

**Import CSS:**
```tsx
import '@xyflow/react/dist/style.css';
```

**Custom Node Example:**
```tsx
const nodeTypes = {
  custom: MyCustomNode,
};

<ReactFlow nodeTypes={nodeTypes} />
```

### Redux Toolkit
**Version:** 2.9.2  
**Documentation:** https://redux-toolkit.js.org/

**Key Features:**
- State management for graph data
- Reducers for nodes, edges, selection
- TypeScript support

### Tailwind CSS
**Version:** 4.1.16  
**Documentation:** https://tailwindcss.com/docs

**Note:** Currently using inline styles for reliability, but Tailwind classes can be used:
- `glass` - Glassmorphism effect
- `glass-dark` - Darker glass effect
- Utility classes for spacing, colors, etc.

### Framer Motion
**Version:** 12.23.24  
**Documentation:** https://www.framer.com/motion/

**Use Cases:**
- Smooth animations for node appearance
- Layout transitions
- Size/scale animations

### React 19
**Version:** 19.1.1  
**Documentation:** https://react.dev/

**Key Features:**
- Hooks (useState, useEffect, useMemo, useCallback)
- Component composition
- TypeScript support

## Styling Approach

Due to Tailwind CSS v4 compatibility issues, we're currently using:
- **Inline styles** for critical UI elements (buttons, panels)
- **CSS classes** from `index.css` for base styles
- **Glassmorphism** effects via backdrop-filter

## React Flow Best Practices

1. **Node IDs:** Every node must have a unique `id`
2. **Node Types:** Register custom node types in `nodeTypes` object
3. **Positioning:** Use `fitView` or `fitViewOptions` for initial layout
4. **State Management:** Use `useNodesState` and `useEdgesState` hooks
5. **Styling:** Import CSS file for proper rendering
6. **Panels:** Use `Panel` component for UI overlays instead of fixed positioning

## Current Implementation Notes

- **GraphFlowSimple:** Basic implementation using React Flow
- **ControlPanel:** Fixed position overlay (should migrate to React Flow `Panel`)
- **Composer:** Fixed position input (should migrate to React Flow `Panel`)
- **Custom Nodes:** BubbleNode and ChorusNode components ready but not integrated

## Next Steps

1. Migrate ControlPanel and Composer to React Flow `Panel` components
2. Integrate custom node types (BubbleNode, ChorusNode)
3. Add proper layout algorithm (ELK or custom)
4. Implement animations with Framer Motion
5. Fix Tailwind CSS v4 compatibility or switch to pure CSS

