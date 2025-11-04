import type { Node } from '../types/graph';
import { calculateNodeSize } from './layoutCalculator';
import type { LayoutConfig } from './layoutCalculator';

/**
 * Calculate sizes for all nodes based on focus depth
 */
export function calculateAllNodeSizes(
  nodes: Node[],
  focusDepth: number,
  config: Partial<LayoutConfig> = {}
): Map<string, number> {
  const sizes = new Map<string, number>();
  
  if (nodes.length === 0) return sizes;
  
  const maxTimestamp = Math.max(...nodes.map(n => n.timestamp));
  
  nodes.forEach(node => {
    const size = calculateNodeSize(node, focusDepth, maxTimestamp, config);
    sizes.set(node.id, size);
  });
  
  return sizes;
}

