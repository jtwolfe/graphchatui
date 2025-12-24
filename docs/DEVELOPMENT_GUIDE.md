# Development Guide

This guide provides instructions for developers working on the Graph Chat UI project, including setup, development workflows, code conventions, and contribution guidelines.

## Table of Contents

1. [Getting Started](#getting-started)
2. [Development Workflow](#development-workflow)
3. [Code Conventions](#code-conventions)
4. [Project Structure](#project-structure)
5. [Adding New Features](#adding-new-features)
6. [Testing](#testing)
7. [Debugging](#debugging)
8. [Common Tasks](#common-tasks)
9. [Troubleshooting](#troubleshooting)

## Getting Started

### Prerequisites

- **Node.js**: 18+ (recommended: LTS version)
- **npm**: Comes with Node.js
- **Git**: For version control

### Initial Setup

1. **Clone the repository:**
   ```bash
   git clone <repository-url>
   cd graphchatui
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start development server:**
   ```bash
   npm run dev
   ```

4. **Open browser:**
   Navigate to `http://localhost:5173`

### Development Scripts

- `npm run dev`: Start development server with HMR
- `npm run build`: Build for production
- `npm run preview`: Preview production build
- `npm run lint`: Run ESLint

## Development Workflow

### Branching Strategy

Currently a proof-of-concept project. For production:
- Use feature branches (`feature/feature-name`)
- Create pull requests for review
- Maintain `main` branch as stable

### Commit Messages

Use conventional commit format:
```
feat: Add new node type
fix: Fix node selection bug
docs: Update README
refactor: Simplify layout calculation
```

### Code Review Checklist

- [ ] TypeScript types are correct
- [ ] No ESLint errors
- [ ] Components are properly typed
- [ ] Redux actions are properly typed
- [ ] No console.logs in production code
- [ ] Documentation updated if needed

## Code Conventions

### TypeScript

- **Strict Mode**: Enable strict type checking
- **Interfaces**: Prefer interfaces over types for object shapes
- **Enums**: Use string enums for node types
- **Generics**: Use generics for reusable utilities

**Example:**
```typescript
interface Node {
  id: string;
  type: NodeType;
  content: NodeContent;
}

type NodeType = 'chorus' | 'agent' | 'tool' | 'memory' | 'thinking' | 'user';
```

### React Components

- **Functional Components**: Use function components with hooks
- **Component Props**: Define prop interfaces
- **Memoization**: Use `useMemo` and `useCallback` appropriately
- **Effects**: Clean up effects properly

**Example:**
```typescript
interface ComponentProps {
  node: Node;
  onSelect: (id: string) => void;
}

export default function Component({ node, onSelect }: ComponentProps) {
  // Component implementation
}
```

### Redux Patterns

- **Slices**: Use `createSlice` from Redux Toolkit
- **Actions**: Use `PayloadAction<T>` for typed actions
- **Selectors**: Use typed selectors with `useAppSelector`
- **Async**: Use thunks for async operations (if needed)

**Example:**
```typescript
const graphSlice = createSlice({
  name: 'graph',
  initialState,
  reducers: {
    addNode: (state, action: PayloadAction<Node>) => {
      state.nodes.push(action.payload);
    },
  },
});
```

### File Naming

- **Components**: PascalCase (`GraphContainer.tsx`)
- **Utilities**: camelCase (`layoutCalculator.ts`)
- **Types**: camelCase (`graph.ts`)
- **Hooks**: camelCase with `use` prefix (`useGraphAnimations.ts`)

### Import Organization

1. External libraries
2. Internal modules (components, utils, etc.)
3. Types
4. Styles

**Example:**
```typescript
import { useEffect, useState } from 'react';
import { useAppSelector } from '../hooks/redux';
import { calculateTreeLayout } from '../utils/layoutCalculator';
import type { Node } from '../types/graph';
```

## Project Structure

```
src/
├── components/          # React components
│   ├── GraphFlowSimple.tsx    # Main graph (React Flow)
│   ├── GraphContainer.tsx     # Alternative graph (Cytoscape)
│   ├── ControlPanel.tsx       # Emulation controls
│   ├── Composer.tsx           # User input
│   ├── NodeModal.tsx          # Node context modal
│   ├── BubbleNode.tsx         # Custom node component
│   └── ChorusNode.tsx         # Chorus node component
├── engine/              # Business logic
│   ├── EmulatorEngine.ts      # Core emulation logic
│   └── scenarios.ts           # Demo scenarios
├── store/               # Redux store
│   ├── store.ts              # Store configuration
│   └── graphSlice.ts         # Graph state slice
├── hooks/               # Custom React hooks
│   ├── redux.ts              # Typed Redux hooks
│   ├── useGraphAnimations.ts # Animation logic
│   └── useViewportFocus.ts   # Viewport focus
├── types/               # TypeScript types
│   └── graph.ts              # Graph data types
├── utils/               # Utility functions
│   ├── cytoscapeStyles.ts    # Graph styling
│   ├── layoutCalculator.ts   # Layout algorithms
│   ├── sizeCalculator.ts     # Size calculations
│   └── mergeLogic.ts         # Merge/branch logic
├── App.tsx              # Root component
├── main.tsx            # Entry point
└── index.css           # Global styles
```

## Adding New Features

### Adding a New Node Type

1. **Update Types** (`types/graph.ts`):
   ```typescript
   export type NodeType = 'chorus' | 'agent' | 'tool' | 'memory' | 'thinking' | 'user' | 'newtype';
   ```

2. **Add Color** (`utils/cytoscapeStyles.ts`):
   ```typescript
   const nodeTypeColors: Record<NodeType, string> = {
     // ... existing colors
     newtype: 'rgba(255, 0, 0, 0.0)',
   };
   ```

3. **Update Layout Logic** (`utils/layoutCalculator.ts`):
   - Add branch direction logic if needed
   - Update positioning rules

4. **Add Emulator Method** (`engine/EmulatorEngine.ts`):
   ```typescript
   createNewTypeNode(text: string, parentId: string): string {
     // Implementation
   }
   ```

5. **Add Control Panel Button** (`components/ControlPanel.tsx`):
   ```typescript
   const handleNewType = () => {
     // Implementation
   };
   ```

### Adding a New Layout Algorithm

1. **Create Algorithm Function** (`utils/layoutCalculator.ts`):
   ```typescript
   export function calculateCustomLayout(
     nodes: Node[],
     edges: Edge[],
     config: CustomConfig = {}
   ): Map<string, { x: number; y: number }> {
     // Implementation
   }
   ```

2. **Update Component** (`components/GraphFlowSimple.tsx`):
   ```typescript
   const layoutPositions = useMemo(() => {
     return calculateCustomLayout(graphNodes, graphEdges);
   }, [graphNodes, graphEdges]);
   ```

### Adding a New Redux Action

1. **Add Reducer** (`store/graphSlice.ts`):
   ```typescript
   reducers: {
     newAction: (state, action: PayloadAction<PayloadType>) => {
       // Implementation
     },
   }
   ```

2. **Export Action** (`store/graphSlice.ts`):
   ```typescript
   export const { newAction } = graphSlice.actions;
   ```

3. **Use in Component**:
   ```typescript
   const dispatch = useAppDispatch();
   dispatch(newAction(payload));
   ```

## Testing

### Manual Testing

Currently, the project focuses on manual testing. Test the following:

1. **Graph Interactions:**
   - Node selection (single and multi-select)
   - Node dragging
   - Zoom and pan
   - Focus depth scrolling

2. **Emulation Controls:**
   - All buttons work correctly
   - Button states (enabled/disabled) are correct
   - Demo scenario runs successfully

3. **State Management:**
   - Redux state updates correctly
   - UI reflects state changes
   - No state inconsistencies

### Future Testing Strategy

For production, consider:

1. **Unit Tests:**
   - Utility functions (`layoutCalculator`, `sizeCalculator`)
   - Redux reducers
   - EmulatorEngine methods

2. **Component Tests:**
   - React component rendering
   - User interactions
   - Props handling

3. **Integration Tests:**
   - Redux actions → UI updates
   - Graph rendering → state changes
   - User workflows

4. **E2E Tests:**
   - Complete user scenarios
   - Quick demo flow
   - Node creation and merging

## Debugging

### React DevTools

Install React DevTools browser extension:
- Chrome: https://chrome.google.com/webstore/detail/react-developer-tools
- Firefox: https://addons.mozilla.org/en-US/firefox/addon/react-devtools/

Use to:
- Inspect component props and state
- Profile component renders
- Debug hook issues

### Redux DevTools

Install Redux DevTools browser extension:
- Chrome: https://chrome.google.com/webstore/detail/redux-devtools
- Firefox: https://addons.mozilla.org/en-US/firefox/addon/reduxdevtools/

Use to:
- Inspect Redux state
- Time-travel debugging
- Action replay

### Console Debugging

For temporary debugging:
```typescript
console.log('Debug:', { nodes, edges, state });
```

**Remember:** Remove console.logs before committing!

### Common Debugging Scenarios

**Graph not updating:**
- Check Redux state updates
- Verify component re-renders
- Check layout calculation

**Node positions incorrect:**
- Verify layout algorithm
- Check position priority logic
- Inspect node position data

**State not syncing:**
- Check action dispatch
- Verify reducer logic
- Check selector usage

## Common Tasks

### Updating Node Styles

Edit `utils/cytoscapeStyles.ts` for Cytoscape implementation.
Edit node components (`BubbleNode.tsx`, `ChorusNode.tsx`) for React Flow.

### Changing Layout Spacing

Edit `utils/layoutCalculator.ts`:
```typescript
const defaultConfig: LayoutConfig = {
  mainChainVerticalSpacing: 150,  // Change this
  branchHorizontalSpacing: 200,  // Change this
  branchVerticalSpacing: 100,    // Change this
  // ...
};
```

### Adding New Demo Scenario

Edit `engine/scenarios.ts`:
```typescript
export async function runNewDemo(emulator: EmulatorEngine) {
  // Implementation
}
```

### Modifying Focus Depth Behavior

Edit `utils/sizeCalculator.ts`:
```typescript
const sizeFactor = Math.max(0.1, 1 - distanceFromFocus * 0.8);
// Adjust the 0.8 multiplier to change size variation
```

## Troubleshooting

### Build Errors

**TypeScript Errors:**
```bash
npm run build
```
Fix type errors before committing.

**ESLint Errors:**
```bash
npm run lint
```
Fix linting errors (or adjust ESLint config if needed).

### Runtime Errors

**Module Not Found:**
- Check `package.json` dependencies
- Run `npm install`
- Check import paths

**State Not Updating:**
- Verify Redux store configuration
- Check action dispatch
- Inspect reducer logic

**Graph Not Rendering:**
- Check React Flow initialization
- Verify node/edge data format
- Check browser console for errors

### Performance Issues

**Slow Rendering:**
- Check node count
- Verify memoization
- Profile with React DevTools

**Memory Leaks:**
- Check effect cleanup
- Verify event listener removal
- Check for circular references

### Browser Compatibility

**Known Issues:**
- Some CSS features may not work in older browsers
- Check browser console for warnings

**Testing:**
- Test in Chrome, Firefox, Safari
- Check mobile responsiveness

## Resources

- [React Documentation](https://react.dev/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Redux Toolkit Documentation](https://redux-toolkit.js.org/)
- [React Flow Documentation](https://reactflow.dev/docs)
- [Vite Documentation](https://vite.dev/)

## Contributing

This is a proof-of-concept project. Contributions are welcome!

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

---

**Last Updated:** Based on current codebase state


