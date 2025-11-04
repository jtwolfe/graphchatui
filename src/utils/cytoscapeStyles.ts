import type { NodeType } from '../types/graph';

// Cytoscape stylesheet type
type StylesheetItem = {
  selector: string;
  style: Record<string, string | number>;
};

const nodeTypeColors: Record<NodeType, string> = {
  chorus: 'rgba(147, 51, 234, 0.2)', // subtle for group
  agent: 'rgba(59, 130, 246, 0.0)',
  tool: 'rgba(34, 197, 94, 0.0)',
  memory: 'rgba(251, 191, 36, 0.0)',
  thinking: 'rgba(249, 115, 22, 0.0)',
  user: 'rgba(236, 72, 153, 0.0)',
};

export const getNodeColor = (type: NodeType): string => {
  return nodeTypeColors[type] || 'rgba(156, 163, 175, 0.0)';
};

export const cytoscapeStyles: StylesheetItem[] = [
  {
    selector: 'node[type="chorus"]',
    style: {
      'background-color': 'rgba(147, 51, 234, 0.08)',
      'width': 'data(width)',
      'height': 'data(height)',
      'shape': 'round-rectangle',
      'border-width': 1,
      'border-color': 'rgba(255, 255, 255, 0.08)',
      'padding': '20px',
      'label': '',
    },
  },
  {
    selector: 'node',
    style: {
      'background-color': 'data(color)',
      'width': 'data(width)',
      'height': 'data(height)',
      'shape': 'ellipse',
      'border-width': 0,
      'border-color': 'transparent',
      'label': '',
      'overlay-opacity': 0,
      'transition-property': 'width, height, background-color',
      'transition-duration': '0.3s',
    },
  },
  {
    selector: 'node:selected',
    style: {
      'border-width': 0,
      'overlay-opacity': 0,
    },
  },
  {
    selector: 'edge',
    style: {
      'width': 2,
      'line-color': 'rgba(255, 255, 255, 0.22)',
      'target-arrow-color': 'rgba(255, 255, 255, 0.22)',
      'target-arrow-shape': 'triangle',
      'curve-style': 'bezier',
      'transition-property': 'width, line-color',
      'transition-duration': '0.3s',
    },
  },
  {
    selector: 'edge[type="reference"]',
    style: {
      'line-color': 'rgba(251, 191, 36, 0.45)',
      'target-arrow-color': 'rgba(251, 191, 36, 0.45)',
      'line-style': 'dashed',
    },
  },
  {
    selector: 'edge[type="merge"]',
    style: {
      'line-color': 'rgba(147, 51, 234, 0.5)',
      'target-arrow-color': 'rgba(147, 51, 234, 0.5)',
      'width': 3,
    },
  },
];

