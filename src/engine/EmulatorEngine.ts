import type { AppDispatch } from '../store/store';
import { addNode, addEdge, setActiveChorus, updateNode } from '../store/graphSlice';
import type { Node, Edge, MediaItem } from '../types/graph';
import { mergeNodes as mergeNodesUtil, createParallelChorus as createParallelChorusUtil } from '../utils/mergeLogic';

export class EmulatorEngine {
  private dispatch: AppDispatch;
  private getState?: () => { graph: { nodes: Node[]; edges: Edge[] } };
  private nodeCounter = 0;
  private edgeCounter = 0;

  constructor(dispatch: AppDispatch, getState?: () => { graph: { nodes: Node[]; edges: Edge[] } }) {
    this.dispatch = dispatch;
    this.getState = getState;
  }

  private getCurrentNodes(): Node[] {
    return this.getState?.().graph.nodes || [];
  }

  private getCurrentEdges(): Edge[] {
    return this.getState?.().graph.edges || [];
  }

  private edgeExists(source: string, target: string): boolean {
    const edges = this.getCurrentEdges();
    return edges.some(e => e.source === source && e.target === target);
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

    // Link to previous chorus if it exists
    const nodes = this.getCurrentNodes();
    const previousChorus = nodes
      .filter(n => n.type === 'chorus' && n.id !== chorusId)
      .sort((a, b) => b.timestamp - a.timestamp)[0]; // Most recent chorus before this one

    if (previousChorus && !this.edgeExists(previousChorus.id, chorusId)) {
      const chorusEdge: Edge = {
        id: this.generateEdgeId(),
        source: previousChorus.id,
        target: chorusId,
        type: 'parent-child',
      };
      this.dispatch(addEdge(chorusEdge));
    }

    if (withAgents) {
      await this.sleep(600);
      const agent1Id = this.spawnAgent('information-gathering', chorusId);
      await this.sleep(600);
      const agent2Id = this.spawnAgent('relevance-management', chorusId);
      await this.sleep(600);
      const agent3Id = this.spawnAgent('memory-management', chorusId);
      
      // Connect information-gathering agent to other agents
      if (!this.edgeExists(agent1Id, agent2Id)) {
        this.dispatch(addEdge({
          id: this.generateEdgeId(),
          source: agent1Id,
          target: agent2Id,
          type: 'parent-child',
        }));
      }
      if (!this.edgeExists(agent1Id, agent3Id)) {
        this.dispatch(addEdge({
          id: this.generateEdgeId(),
          source: agent1Id,
          target: agent3Id,
          type: 'parent-child',
        }));
      }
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
    
    if (!this.edgeExists(parentChorusId, agentId)) {
      this.dispatch(addEdge(edge));
    }

    // Connect to other agents in the same chorus if this is an information-gathering agent
    // Information-gathering agents connect to agents created AFTER them (they provide info to others)
    if (agentType === 'information-gathering') {
      const nodes = this.getCurrentNodes();
      const otherAgents = nodes.filter(
        n => n.type === 'agent' && 
        n.parentId === parentChorusId && 
        n.id !== agentId &&
        n.timestamp > timestamp // Connect to agents created after this one
      );
      
      otherAgents.forEach(otherAgent => {
        if (!this.edgeExists(agentId, otherAgent.id)) {
          this.dispatch(addEdge({
            id: this.generateEdgeId(),
            source: agentId,
            target: otherAgent.id,
            type: 'parent-child',
          }));
        }
      });
    }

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

    this.dispatch(addNode(toolNode));
    
    if (!this.edgeExists(parentId, toolId)) {
      const edge: Edge = {
        id: this.generateEdgeId(),
        source: parentId,
        target: toolId,
        type: 'parent-child',
      };
      this.dispatch(addEdge(edge));
    }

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

    if (referencedNodeId && !this.edgeExists(referencedNodeId, memoryId)) {
      const edge: Edge = {
        id: this.generateEdgeId(),
        source: referencedNodeId,
        target: memoryId,
        type: 'reference',
      };
      this.dispatch(addEdge(edge));
    }

    if (!this.edgeExists(parentChorusId, memoryId)) {
      const edge2: Edge = { 
        id: this.generateEdgeId(), 
        source: parentChorusId, 
        target: memoryId, 
        type: 'parent-child' 
      };
      this.dispatch(addEdge(edge2));
    }

    return memoryId;
  }

  /**
   * Extract thinking (right branch)
   */
  extractThinking(thinkingText: string, parentChorusId: string, relatedNodeIds?: string[]): string {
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

    this.dispatch(addNode(thinkingNode));

    // Connect to parent chorus
    if (!this.edgeExists(parentChorusId, thinkingId)) {
      const edge: Edge = {
        id: this.generateEdgeId(),
        source: parentChorusId,
        target: thinkingId,
        type: 'parent-child',
      };
      this.dispatch(addEdge(edge));
    }

    // Connect to related nodes (agents/tools in the chorus)
    const nodes = this.getCurrentNodes();
    const relatedNodes = relatedNodeIds 
      ? nodes.filter(n => relatedNodeIds.includes(n.id))
      : nodes.filter(n => 
          (n.type === 'agent' || n.type === 'tool') && 
          n.parentId === parentChorusId
        );

    relatedNodes.forEach(relatedNode => {
      if (!this.edgeExists(relatedNode.id, thinkingId)) {
        this.dispatch(addEdge({
          id: this.generateEdgeId(),
          source: relatedNode.id,
          target: thinkingId,
          type: 'reference',
        }));
      }
    });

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

    if (!this.edgeExists(targetNodeId, userId)) {
      const edge: Edge = {
        id: this.generateEdgeId(),
        source: targetNodeId,
        target: userId,
        type: 'parent-child',
      };
      this.dispatch(addEdge(edge));
    }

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

    this.dispatch(addNode(toolNode));
    
    if (!this.edgeExists(nodeId, toolId)) {
      const edge: Edge = {
        id: this.generateEdgeId(),
        source: nodeId,
        target: toolId,
        type: 'parent-child',
      };
      this.dispatch(addEdge(edge));
    }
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

