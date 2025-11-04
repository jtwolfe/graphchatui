export type NodeType = 'chorus' | 'agent' | 'tool' | 'memory' | 'thinking' | 'user';

export interface MediaItem {
  type: 'image' | 'video' | 'audio' | 'file';
  url: string;
  name?: string;
  thumbnail?: string;
}

export interface NodeContent {
  text?: string;
  media?: MediaItem[];
}

export interface NodePosition {
  x: number;
  y: number;
}

export interface Node {
  id: string;
  type: NodeType;
  content: NodeContent;
  position: NodePosition;
  size: number; // 0-1 scale factor
  timestamp: number;
  parentId?: string;
  referencedNodeIds?: string[];
  metadata?: Record<string, any>;
}

export type EdgeType = 'parent-child' | 'reference' | 'merge';

export interface Edge {
  id: string;
  source: string; // node id
  target: string; // node id
  type: EdgeType;
}

export interface GraphState {
  nodes: Node[];
  edges: Edge[];
  focusDepth: number; // scroll position (0 = newest, higher = older)
  selectedNodes: string[];
  activeChorusId?: string;
  parallelChoruses: string[]; // IDs of parallel chorus nodes
}

