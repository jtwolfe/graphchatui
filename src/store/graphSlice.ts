import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { GraphState, Node, Edge } from '../types/graph';

const initialState: GraphState = {
  nodes: [],
  edges: [],
  focusDepth: 0,
  selectedNodes: [],
  activeChorusId: undefined,
  parallelChoruses: [],
};

const graphSlice = createSlice({
  name: 'graph',
  initialState,
  reducers: {
    addNode: (state, action: PayloadAction<Node>) => {
      state.nodes.push(action.payload);
    },
    addNodes: (state, action: PayloadAction<Node[]>) => {
      state.nodes.push(...action.payload);
    },
    updateNode: (state, action: PayloadAction<{ id: string; updates: Partial<Node> }>) => {
      const node = state.nodes.find(n => n.id === action.payload.id);
      if (node) {
        Object.assign(node, action.payload.updates);
      }
    },
    removeNode: (state, action: PayloadAction<string>) => {
      state.nodes = state.nodes.filter(n => n.id !== action.payload);
      state.edges = state.edges.filter(
        e => e.source !== action.payload && e.target !== action.payload
      );
    },
    addEdge: (state, action: PayloadAction<Edge>) => {
      state.edges.push(action.payload);
    },
    addEdges: (state, action: PayloadAction<Edge[]>) => {
      state.edges.push(...action.payload);
    },
    removeEdge: (state, action: PayloadAction<string>) => {
      state.edges = state.edges.filter(e => e.id !== action.payload);
    },
    setFocusDepth: (state, action: PayloadAction<number>) => {
      state.focusDepth = action.payload;
    },
    selectNode: (state, action: PayloadAction<string>) => {
      if (!state.selectedNodes.includes(action.payload)) {
        state.selectedNodes.push(action.payload);
      }
    },
    deselectNode: (state, action: PayloadAction<string>) => {
      state.selectedNodes = state.selectedNodes.filter(id => id !== action.payload);
    },
    clearSelection: (state) => {
      state.selectedNodes = [];
    },
    toggleNodeSelection: (state, action: PayloadAction<string>) => {
      const index = state.selectedNodes.indexOf(action.payload);
      if (index >= 0) {
        state.selectedNodes.splice(index, 1);
      } else {
        state.selectedNodes.push(action.payload);
      }
    },
    setActiveChorus: (state, action: PayloadAction<string | undefined>) => {
      state.activeChorusId = action.payload;
    },
    addParallelChorus: (state, action: PayloadAction<string>) => {
      if (!state.parallelChoruses.includes(action.payload)) {
        state.parallelChoruses.push(action.payload);
      }
    },
    removeParallelChorus: (state, action: PayloadAction<string>) => {
      state.parallelChoruses = state.parallelChoruses.filter(id => id !== action.payload);
    },
    markNodeAsDragged: (state, action: PayloadAction<string>) => {
      const node = state.nodes.find(n => n.id === action.payload);
      if (node) {
        if (!node.metadata) node.metadata = {};
        node.metadata.isManuallyPositioned = true;
      }
    },
    resetGraph: () => initialState,
  },
});

export const {
  addNode,
  addNodes,
  updateNode,
  removeNode,
  addEdge,
  addEdges,
  removeEdge,
  setFocusDepth,
  selectNode,
  deselectNode,
  clearSelection,
  toggleNodeSelection,
  setActiveChorus,
  addParallelChorus,
  removeParallelChorus,
  markNodeAsDragged,
  resetGraph,
} = graphSlice.actions;

export default graphSlice.reducer;

