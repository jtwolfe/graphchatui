import { useEffect, useCallback, useMemo } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  useNodesState,
  useEdgesState,
  addEdge,
} from '@xyflow/react';
import type { Node, NodeChange, Connection } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { useAppSelector, useAppDispatch } from '../hooks/redux';
import { updateNode } from '../store/graphSlice';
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

  // Convert graph nodes to React Flow nodes with proper layout
  useEffect(() => {
    if (graphNodes.length === 0) {
      setNodes([]);
      setEdges([]);
      return;
    }

    // Only update nodes that don't already exist in React Flow state
    // This preserves dragged positions
    setNodes((currentNodes) => {
      const currentPositions = new Map(currentNodes.map(n => [n.id, n.position]));
      
      const rfNodes: Node[] = graphNodes.map(n => {
        const isChorus = n.type === 'chorus';
        // Use existing position if node was dragged, otherwise use layout or stored position
        const existingPos = currentPositions.get(n.id);
        const layoutPos = layoutPositions.get(n.id);
        const storedPos = n.position;
        const pos = existingPos || storedPos || layoutPos || { x: Math.random() * 400 + 200, y: Math.random() * 400 + 200 };
        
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
    
    // Update positions in Redux when nodes are dragged
    changes.forEach((change) => {
      if (change.type === 'position' && change.position) {
        dispatch(updateNode({
          id: change.id,
          updates: { position: change.position }
        }));
      }
    });
  }, [dispatch, onNodesChange]);

  // Handle edge connections
  const onConnect = useCallback((params: Connection) => {
    if (params.source && params.target) {
      const newEdge = {
        id: `${params.source}-${params.target}-${Date.now()}`,
        source: params.source,
        target: params.target,
        type: 'default' as const,
      };
      setEdges((eds) => addEdge(newEdge, eds));
      // Note: Could also dispatch to Redux here if needed
    }
  }, [setEdges]);

  return (
    <div className="w-full h-screen" style={{ position: 'relative', zIndex: 1 }}>
      <ReactFlow 
        nodes={nodes} 
        edges={edges}
        onNodesChange={handleNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{ padding: 0.2 }}
        style={{ background: 'transparent' }}
        nodesDraggable={true}
        nodesConnectable={true}
        elementsSelectable={true}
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
