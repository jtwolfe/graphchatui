import type { Node, Edge } from '../types/graph';

export interface LayoutConfig {
  mainChainVerticalSpacing: number;
  branchHorizontalSpacing: number;
  branchVerticalSpacing: number;
  baseNodeSize: number;
  minNodeSize: number;
}

const defaultConfig: LayoutConfig = {
  mainChainVerticalSpacing: 150,
  branchHorizontalSpacing: 200,
  branchVerticalSpacing: 100,
  baseNodeSize: 120,
  minNodeSize: 20,
};

/**
 * Calculate node positions for tree layout
 * Main chain goes vertically (top to bottom)
 * Left branches project left, right branches project right
 */
export function calculateTreeLayout(
  nodes: Node[],
  edges: Edge[],
  config: Partial<LayoutConfig> = {}
): Map<string, { x: number; y: number }> {
  const cfg = { ...defaultConfig, ...config };
  const positions = new Map<string, { x: number; y: number }>();

  // Find root nodes (nodes with no parent or nodes of type 'chorus' with no parent)
  // Note: rootNodes calculated but used implicitly in layout logic

  // Build adjacency lists
  const children = new Map<string, string[]>();
  const parentMap = new Map<string, string>();

  edges.forEach(edge => {
    if (edge.type === 'parent-child') {
      if (!children.has(edge.source)) {
        children.set(edge.source, []);
      }
      children.get(edge.source)!.push(edge.target);
      parentMap.set(edge.target, edge.source);
    }
  });

  // Find main chain (chorus nodes)
  const chorusNodes = nodes
    .filter(n => n.type === 'chorus')
    .sort((a, b) => a.timestamp - b.timestamp);

  let currentY = 100;
  const chorusPositions = new Map<string, number>();

  // Position chorus nodes vertically (main chain)
  chorusNodes.forEach((node) => {
    positions.set(node.id, { x: 0, y: currentY });
    chorusPositions.set(node.id, currentY);
    currentY += cfg.mainChainVerticalSpacing;
  });

  // Position child nodes relative to their parents
  function positionNode(nodeId: string, parentY: number, isLeftBranch: boolean): number {
    const node = nodes.find(n => n.id === nodeId);
    if (!node) return parentY;

    const nodeChildren = children.get(nodeId) || [];
    
    // Determine if this is a left or right branch
    let branchDirection = 0;
    if (isLeftBranch || node.type === 'agent' || node.type === 'tool') {
      branchDirection = -1; // Left
    } else if (node.type === 'memory' || node.type === 'thinking') {
      branchDirection = 1; // Right
    }

    const x = branchDirection * cfg.branchHorizontalSpacing;
    const y = parentY;

    positions.set(nodeId, { x, y });

    // Position children
    let childY = parentY - (nodeChildren.length - 1) * cfg.branchVerticalSpacing / 2;
    nodeChildren.forEach(childId => {
      const childNode = nodes.find(n => n.id === childId);
      if (childNode) {
        const childIsLeft = childNode.type === 'agent' || childNode.type === 'tool';
        positionNode(childId, childY, childIsLeft);
        childY += cfg.branchVerticalSpacing;
      }
    });

    return y;
  }

  // Position nodes relative to chorus nodes
  chorusNodes.forEach(chorusNode => {
    const chorusY = chorusPositions.get(chorusNode.id)!;
    const chorusChildren = children.get(chorusNode.id) || [];
    
    let childY = chorusY - (chorusChildren.length - 1) * cfg.branchVerticalSpacing / 2;
    chorusChildren.forEach(childId => {
      const childNode = nodes.find(n => n.id === childId);
      if (childNode) {
        const isLeft = childNode.type === 'agent' || childNode.type === 'tool';
        positionNode(childId, childY, isLeft);
        childY += cfg.branchVerticalSpacing;
      }
    });
  });

  return positions;
}

/**
 * Calculate node size based on focus depth and timestamp
 */
export function calculateNodeSize(
  node: Node,
  focusDepth: number,
  maxTimestamp: number,
  config: Partial<LayoutConfig> = {}
): number {
  const cfg = { ...defaultConfig, ...config };
  
  // Calculate age (0 = newest, 1 = oldest)
  const age = maxTimestamp > node.timestamp 
    ? (maxTimestamp - node.timestamp) / (maxTimestamp || 1)
    : 0;
  
  // Calculate distance from focus
  const distanceFromFocus = Math.abs(age - focusDepth);
  
  // Size decreases with distance from focus
  const sizeFactor = Math.max(0.1, 1 - distanceFromFocus * 0.8);
  
  return Math.max(cfg.minNodeSize, cfg.baseNodeSize * sizeFactor);
}

