import type { AppDispatch } from '../store/store';
import { addNode, addEdge, setActiveChorus, updateNode } from '../store/graphSlice';
import type { Node, Edge, MediaItem } from '../types/graph';
import { mergeNodes as mergeNodesUtil, createParallelChorus as createParallelChorusUtil } from '../utils/mergeLogic';

export class EmulatorEngine {
  private dispatch: AppDispatch;
  private nodeCounter = 0;
  private edgeCounter = 0;

  constructor(dispatch: AppDispatch) {
    this.dispatch = dispatch;
  }

  private generateId(prefix: string): string {
    return `${prefix}_${Date.now()}_${++this.nodeCounter}`;
  }

  private generateEdgeId(): string {
    return `edge_${Date.now()}_${++this.edgeCounter}`;
  }

  private sleep(ms: number): Promise<void> {
    return new Promise(res => setTimeout(res, ms));
  }

  async streamTextToNode(nodeId: string, fullText: string, token: number = 3, intervalMs: number = 40) {
    const chunks: string[] = [];
    for (let i = 0; i < fullText.length; i += token) {
      chunks.push(fullText.slice(i, i + token));
    }
    // mark streaming
    this.dispatch(updateNode({ id: nodeId, updates: { metadata: { isStreaming: true } } } as any));
    let acc = '';
    for (const c of chunks) {
      acc += c;
      this.dispatch(updateNode({ id: nodeId, updates: { content: { text: acc } } } as any));
      await this.sleep(intervalMs);
    }
    // end streaming
    this.dispatch(updateNode({ id: nodeId, updates: { metadata: { isStreaming: false } } } as any));
  }

  /**
   * Create a new chorus cycle (main chain node)
   */
  async runChorusCycle(content: string = 'New chorus cycle', withAgents: boolean = true): Promise<string> {
    const chorusId = this.generateId('chorus');
    const timestamp = Date.now();

    const chorusNode: Node = {
      id: chorusId,
      type: 'chorus',
      content: { text: content },
      position: { x: 0, y: 0 },
      size: 1,
      timestamp,
    };

    this.dispatch(addNode(chorusNode));
    this.dispatch(setActiveChorus(chorusId));

    if (withAgents) {
      await this.sleep(600);
      this.spawnAgent('information-gathering', chorusId);
      await this.sleep(600);
      this.spawnAgent('relevance-management', chorusId);
      await this.sleep(600);
      this.spawnAgent('memory-management', chorusId);
    }

    return chorusId;
  }

  /**
   * Spawn an agent node (left branch)
   */
  spawnAgent(agentType: string, parentChorusId: string): string {
    const agentId = this.generateId('agent');
    const timestamp = Date.now();

    const agentNode: Node = {
      id: agentId,
      type: 'agent',
      content: { 
        text: `${agentType} agent…` 
      },
      position: { x: 0, y: 0 },
      size: 1,
      timestamp,
      parentId: parentChorusId,
    };

    const edge: Edge = {
      id: this.generateEdgeId(),
      source: parentChorusId,
      target: agentId,
      type: 'parent-child',
    };

    this.dispatch(addNode(agentNode));
    this.dispatch(addEdge(edge));

    return agentId;
  }

  /**
   * Perform a tool action (left branch)
   */
  performToolAction(toolName: string, params: Record<string, any>, parentId: string): string {
    const toolId = this.generateId('tool');
    const timestamp = Date.now();

    const toolNode: Node = {
      id: toolId,
      type: 'tool',
      content: { 
        text: `Tool: ${toolName}\n${JSON.stringify(params, null, 2)}` 
      },
      position: { x: 0, y: 0 },
      size: 1,
      timestamp,
      parentId,
    };

    const edge: Edge = {
      id: this.generateEdgeId(),
      source: parentId,
      target: toolId,
      type: 'parent-child',
    };

    this.dispatch(addNode(toolNode));
    this.dispatch(addEdge(edge));

    return toolId;
  }

  /**
   * Recall memory (right branch)
   */
  recallMemory(memoryText: string, parentChorusId: string, referencedNodeId?: string): string {
    const memoryId = this.generateId('memory');
    const timestamp = Date.now();

    const memoryNode: Node = {
      id: memoryId,
      type: 'memory',
      content: { 
        text: memoryText 
      },
      position: { x: 0, y: 0 },
      size: 1,
      timestamp,
      parentId: parentChorusId,
      referencedNodeIds: referencedNodeId ? [referencedNodeId] : undefined,
    };

    this.dispatch(addNode(memoryNode));

    if (referencedNodeId) {
      const edge: Edge = {
        id: this.generateEdgeId(),
        source: referencedNodeId,
        target: memoryId,
        type: 'reference',
      };
      this.dispatch(addEdge(edge));
    }

    const edge2: Edge = { id: this.generateEdgeId(), source: parentChorusId, target: memoryId, type: 'parent-child' };
    this.dispatch(addEdge(edge2));

    return memoryId;
  }

  /**
   * Extract thinking (right branch)
   */
  extractThinking(thinkingText: string, parentChorusId: string): string {
    const thinkingId = this.generateId('thinking');
    const timestamp = Date.now();

    const thinkingNode: Node = {
      id: thinkingId,
      type: 'thinking',
      content: { 
        text: '' 
      },
      position: { x: 0, y: 0 },
      size: 1,
      timestamp,
      parentId: parentChorusId,
    };

    const edge: Edge = {
      id: this.generateEdgeId(),
      source: parentChorusId,
      target: thinkingId,
      type: 'parent-child',
    };

    this.dispatch(addNode(thinkingNode));
    this.dispatch(addEdge(edge));

    // stream the thinking text
    void this.streamTextToNode(thinkingId, thinkingText, 2, 35);

    return thinkingId;
  }

  /**
   * Add user message (streams)
   */
  addUserMessage(message: string, targetNodeId: string): string {
    const userId = this.generateId('user');
    const timestamp = Date.now();

    const userNode: Node = {
      id: userId,
      type: 'user',
      content: { 
        text: '' 
      },
      position: { x: 0, y: 0 },
      size: 1,
      timestamp,
      parentId: targetNodeId,
    };

    this.dispatch(addNode(userNode));

    const edge: Edge = {
      id: this.generateEdgeId(),
      source: targetNodeId,
      target: userId,
      type: 'parent-child',
    };
    this.dispatch(addEdge(edge));

    // stream content
    void this.streamTextToNode(userId, message, 3, 22);

    return userId;
  }

  /**
   * Add multimedia content as a tool child
   */
  addMediaToNode(nodeId: string, media: MediaItem): void {
    const toolId = this.generateId('tool');
    const timestamp = Date.now();

    const toolNode: Node = {
      id: toolId,
      type: 'tool',
      content: { 
        media: [media] 
      },
      position: { x: 0, y: 0 },
      size: 1,
      timestamp,
      parentId: nodeId,
    };

    const edge: Edge = {
      id: this.generateEdgeId(),
      source: nodeId,
      target: toolId,
      type: 'parent-child',
    };

    this.dispatch(addNode(toolNode));
    this.dispatch(addEdge(edge));
  }

  mergeNodes(nodeIds: string[], nodes: Node[], edges: Edge[]): string {
    const { mergedNode, newEdges } = mergeNodesUtil(nodeIds, nodes, edges);
    
    this.dispatch(addNode(mergedNode));
    newEdges.forEach(edge => this.dispatch(addEdge(edge)));
    
    return mergedNode.id;
  }

  createParallelChorus(parentChorusId: string, nodes: Node[]): string {
    const { newChorus, newEdge } = createParallelChorusUtil(parentChorusId, nodes);
    
    this.dispatch(addNode(newChorus));
    this.dispatch(addEdge(newEdge));
    
    return newChorus.id;
  }

  initialize(): string {
    // No auto-initialize to avoid duplicate choruses; leave it to user/demo
    return '';
  }
}

