import { useEffect, useCallback, useMemo, useRef } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  useNodesState,
  useEdgesState,
  addEdge,
} from '@xyflow/react';
import type { Node, NodeChange, Connection, EdgeChange } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { useAppSelector, useAppDispatch } from '../hooks/redux';
import { updateNode, markNodeAsDragged, addEdge as addEdgeAction, removeEdge as removeEdgeAction } from '../store/graphSlice';
import { calculateTreeLayout } from '../utils/layoutCalculator';
import BubbleNode from './BubbleNode';
import ChorusNode from './ChorusNode';

const nodeTypes = {
  bubble: BubbleNode,
  chorus: ChorusNode,
};

export default function GraphFlowSimple() {
  const dispatch = useAppDispatch();
  const { nodes: graphNodes, edges: graphEdges } = useAppSelector(state => state.graph);
  
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);

  // Calculate layout positions only when nodes/edges change (not on every render)
  const layoutPositions = useMemo(() => {
    return calculateTreeLayout(graphNodes, graphEdges);
  }, [graphNodes, graphEdges]);

  // Track which nodes have been manually dragged
  const draggedNodesRef = useRef<Set<string>>(new Set());
  const lastGraphNodesRef = useRef<string>('');

  // Convert graph nodes to React Flow nodes with proper layout
  useEffect(() => {
    if (graphNodes.length === 0) {
      setNodes([]);
      setEdges([]);
      lastGraphNodesRef.current = '';
      return;
    }

    // Create a signature of current graph nodes to detect changes
    const graphNodesSignature = graphNodes.map(n => `${n.id}:${n.timestamp}`).join(',');
    const graphHasChanged = graphNodesSignature !== lastGraphNodesRef.current;
    lastGraphNodesRef.current = graphNodesSignature;

    // Apply layout to nodes (only update if graph structure changed)
    setNodes((currentNodes) => {
      const currentPositions = new Map(currentNodes.map(n => [n.id, n.position]));
      
      const rfNodes: Node[] = graphNodes.map(n => {
        const isChorus = n.type === 'chorus';
        const isManuallyPositioned = n.metadata?.isManuallyPositioned || draggedNodesRef.current.has(n.id);
        
        // Priority: existing position > manually positioned stored position > layout > stored > random
        let pos: { x: number; y: number };
        if (currentPositions.has(n.id)) {
          // Use existing React Flow position (preserves drag)
          pos = currentPositions.get(n.id)!;
        } else if (isManuallyPositioned && n.position.x !== 0 && n.position.y !== 0) {
          // Use stored manually positioned location
          pos = n.position;
        } else if (layoutPositions.has(n.id)) {
          // Use layout position
          pos = layoutPositions.get(n.id)!;
        } else if (n.position.x !== 0 || n.position.y !== 0) {
          // Use stored position if it's not the default (0,0)
          pos = n.position;
        } else {
          // Fallback to random position
          pos = { x: Math.random() * 400 + 200, y: Math.random() * 400 + 200 };
        }
        
        return {
          id: n.id,
          type: isChorus ? 'chorus' : 'bubble',
          position: pos,
          data: {
            node: n,
            selected: false,
            scale: 1,
          },
          draggable: true,
        };
      });

      return rfNodes;
    });

    const rfEdges = graphEdges.map(e => ({
      id: e.id,
      source: e.source,
      target: e.target,
      animated: e.type === 'reference',
      style: {
        stroke: e.type === 'reference' ? 'rgba(251, 191, 36, 0.6)' : 'rgba(255, 255, 255, 0.4)',
        strokeWidth: e.type === 'merge' ? 3 : 2,
        strokeDasharray: e.type === 'reference' ? '5,5' : undefined,
      },
    }));

    setEdges(rfEdges);
  }, [graphNodes, graphEdges, layoutPositions, setNodes, setEdges]);

  // Handle node position changes and sync back to Redux
  const handleNodesChange = useCallback((changes: NodeChange[]) => {
    onNodesChange(changes);
    
    // Update positions in Redux when nodes are dragged (debounce to avoid excessive updates)
    changes.forEach((change) => {
      if (change.type === 'position' && change.position && change.dragging) {
        // Mark node as manually positioned
        draggedNodesRef.current.add(change.id);
        dispatch(markNodeAsDragged(change.id));
      }
      // Only update Redux when dragging stops
      if (change.type === 'position' && change.position && !change.dragging) {
        dispatch(updateNode({
          id: change.id,
          updates: { position: change.position }
        }));
      }
    });
  }, [dispatch, onNodesChange]);

  // Handle edge changes (additions and removals)
  const handleEdgesChange = useCallback((changes: EdgeChange[]) => {
    onEdgesChange(changes);
    
    // Sync edge deletions to Redux
    changes.forEach((change) => {
      if (change.type === 'remove') {
        dispatch(removeEdgeAction(change.id));
      }
    });
  }, [dispatch, onEdgesChange]);

  // Handle edge connections
  const onConnect = useCallback((params: Connection) => {
    if (params.source && params.target) {
      const newEdge = {
        id: `edge_${Date.now()}_${Math.random()}`,
        source: params.source,
        target: params.target,
        type: 'parent-child' as const,
      };
      setEdges((eds) => addEdge(newEdge, eds));
      // Sync to Redux
      dispatch(addEdgeAction(newEdge));
    }
  }, [setEdges, dispatch]);

  return (
    <div className="w-full h-screen" style={{ position: 'relative', zIndex: 1 }}>
      <ReactFlow 
        nodes={nodes} 
        edges={edges}
        onNodesChange={handleNodesChange}
        onEdgesChange={handleEdgesChange}
        onConnect={onConnect}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{ padding: 0.2 }}
        style={{ background: 'transparent' }}
        nodesDraggable={true}
        nodesConnectable={true}
        elementsSelectable={true}
        connectionMode="loose"
        defaultEdgeOptions={{ 
          type: 'smoothstep',
          animated: false,
        }}
      >
        <Background color="rgba(255,255,255,0.02)" gap={16} />
        <Controls 
          style={{ 
            background: 'rgba(255,255,255,0.1)', 
            backdropFilter: 'blur(10px)',
            WebkitBackdropFilter: 'blur(10px)',
            borderRadius: '8px',
            border: '1px solid rgba(255, 255, 255, 0.2)',
          }} 
        />
      </ReactFlow>
    </div>
  );
}
