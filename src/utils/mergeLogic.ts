import type { Node, Edge } from '../types/graph';

/**
 * Merge multiple nodes into a new chorus node
 */
export function mergeNodes(
  nodeIds: string[],
  nodes: Node[],
  _edges: Edge[]
): { mergedNode: Node; newEdges: Edge[] } {
  const nodesToMerge = nodes.filter(n => nodeIds.includes(n.id));
  
  if (nodesToMerge.length === 0) {
    throw new Error('No nodes to merge');
  }

  // Combine content from all nodes
  const combinedText = nodesToMerge
    .map(n => n.content.text)
    .filter(Boolean)
    .join('\n\n---\n\n');

  const allMedia = nodesToMerge
    .flatMap(n => n.content.media || [])
    .filter(Boolean);

  // Create merged chorus node
  const mergedNode: Node = {
    id: `merged_${Date.now()}`,
    type: 'chorus',
    content: {
      text: combinedText || 'Merged context',
      media: allMedia.length > 0 ? allMedia : undefined,
    },
    position: { x: 0, y: 0 },
    size: 1,
    timestamp: Date.now(),
    referencedNodeIds: nodeIds,
    metadata: {
      mergedFrom: nodeIds,
    },
  };

  // Create edges from merged nodes
  const newEdges: Edge[] = nodeIds.map(nodeId => ({
    id: `merge_edge_${Date.now()}_${nodeId}`,
    source: nodeId,
    target: mergedNode.id,
    type: 'merge',
  }));

  return { mergedNode, newEdges };
}

/**
 * Create a parallel chorus branch
 */
export function createParallelChorus(
  parentChorusId: string,
  nodes: Node[]
): { newChorus: Node; newEdge: Edge } {
  const parentChorus = nodes.find(n => n.id === parentChorusId);
  
  if (!parentChorus || parentChorus.type !== 'chorus') {
    throw new Error('Parent must be a chorus node');
  }

  const newChorus: Node = {
    id: `parallel_${Date.now()}`,
    type: 'chorus',
    content: {
      text: 'Parallel Chorus Branch',
    },
    position: { x: 0, y: 0 },
    size: 1,
    timestamp: Date.now(),
    parentId: parentChorusId,
    metadata: {
      isParallel: true,
    },
  };

  const newEdge: Edge = {
    id: `parallel_edge_${Date.now()}`,
    source: parentChorusId,
    target: newChorus.id,
    type: 'parent-child',
  };

  return { newChorus, newEdge };
}

