import { useCallback, useEffect, useMemo } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  Node,
  Edge,
  NodeTypes,
  Connection,
  addEdge,
  useNodesState,
  useEdgesState,
} from '@xyflow/react';
// import '@xyflow/react/dist/style.css'; // Temporarily disabled
import { useAppSelector, useAppDispatch } from '../hooks/redux';
import { selectNode, setActiveChorus } from '../store/graphSlice';
import { calculateTreeLayout } from '../utils/layoutCalculator';
import { calculateAllNodeSizes } from '../utils/sizeCalculator';
import type { Node as GNode } from '../types/graph';
import BubbleNode from './BubbleNode';
import ChorusNode from './ChorusNode';

const nodeTypes: NodeTypes = {
  bubble: BubbleNode,
  chorus: ChorusNode,
};

export default function GraphFlow() {
  const dispatch = useAppDispatch();
  const { nodes: graphNodes, edges: graphEdges, selectedNodes, focusDepth } = useAppSelector(state => state.graph);

  // Calculate layout and sizes
  const positions = useMemo(() => calculateTreeLayout(graphNodes, graphEdges), [graphNodes, graphEdges]);
  const sizes = useMemo(() => calculateAllNodeSizes(graphNodes, focusDepth), [graphNodes, focusDepth]);

  // Convert our graph nodes to React Flow nodes
  const reactFlowNodes: Node[] = useMemo(() => {
    return graphNodes.map(n => {
      const isChorus = n.type === 'chorus';
      const isSelected = selectedNodes.includes(n.id);
      const size = sizes.get(n.id) || 1;
      const scale = isSelected ? 1.1 : Math.max(0.4, Math.min(1.0, size / 120));
      const pos = positions.get(n.id) || n.position;
      
      return {
        id: n.id,
        type: isChorus ? 'chorus' : 'bubble',
        position: pos,
        data: {
          node: n,
          label: n.content?.text || n.type,
          type: n.type,
          selected: isSelected,
          scale,
        },
        draggable: true,
        style: {
          transform: `scale(${scale})`,
          transformOrigin: 'center center',
        },
      };
    });
  }, [graphNodes, selectedNodes, focusDepth, positions, sizes]);

  // Convert our edges to React Flow edges
  const reactFlowEdges: Edge[] = useMemo(() => {
    return graphEdges.map(e => ({
      id: e.id,
      source: e.source,
      target: e.target,
      animated: e.type === 'reference',
      style: {
        stroke: e.type === 'reference' ? 'rgba(251, 191, 36, 0.6)' : 'rgba(255, 255, 255, 0.4)',
        strokeDasharray: e.type === 'reference' ? '5,5' : undefined,
      },
    }));
  }, [graphEdges]);

  const [nodes, setNodes, onNodesChange] = useNodesState(reactFlowNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(reactFlowEdges);

  // Sync Redux state to React Flow
  useEffect(() => {
    setNodes(reactFlowNodes);
  }, [reactFlowNodes, setNodes]);

  useEffect(() => {
    setEdges(reactFlowEdges);
  }, [reactFlowEdges, setEdges]);

  const onNodeClick = useCallback((_event: React.MouseEvent, node: Node) => {
    dispatch(selectNode(node.id));
    if (node.data?.node?.type === 'chorus') {
      dispatch(setActiveChorus(node.id));
    }
  }, [dispatch]);

  const onConnect = useCallback((params: Connection) => {
    setEdges((eds) => addEdge(params, eds));
  }, [setEdges]);

  return (
    <div className="w-full h-screen" style={{ background: 'transparent' }}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeClick={onNodeClick}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{ padding: 0.2 }}
        attributionPosition="bottom-left"
      >
        <Background color="rgba(255,255,255,0.02)" gap={16} />
        <Controls className="glass" style={{ background: 'rgba(255,255,255,0.1)', backdropFilter: 'blur(10px)' }} />
      </ReactFlow>
    </div>
  );
}

