import { useEffect, useRef, useState } from 'react';
import cytoscape from 'cytoscape';
import type { Core, ElementDefinition } from 'cytoscape';
// @ts-ignore - cytoscape-dagre doesn't have types
import dagre from 'cytoscape-dagre';
// @ts-ignore - elk plugin types not provided
import elk from 'cytoscape-elk';
import { useAppSelector, useAppDispatch } from '../hooks/redux';
import { setFocusDepth, selectNode, toggleNodeSelection, clearSelection } from '../store/graphSlice';
import { cytoscapeStyles, getNodeColor } from '../utils/cytoscapeStyles';
import { calculateTreeLayout } from '../utils/layoutCalculator';
import { calculateAllNodeSizes } from '../utils/sizeCalculator';
import type { Node } from '../types/graph';
import NodeModal from './NodeModal';
import { EmulatorEngine } from '../engine/EmulatorEngine';
import NodeOverlayLayer from './NodeOverlayLayer';
import { useGraphAnimations } from '../hooks/useGraphAnimations';

// Register layouts
cytoscape.use(dagre);
try {
  // @ts-ignore
  cytoscape.use(elk);
} catch (e) {
  console.warn('ELK layout not available, using fallback:', e);
}

interface GraphContainerProps {
  emulator: EmulatorEngine | null;
}

const GraphContainer = ({ emulator }: GraphContainerProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const cyRef = useRef<Core | null>(null);
  const dispatch = useAppDispatch();
  const [selectedNodeForModal, setSelectedNodeForModal] = useState<Node | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const { nodes, edges, focusDepth, selectedNodes } = useAppSelector(state => state.graph);

  // drive size updates off focusDepth
  useGraphAnimations();

  useEffect(() => {
    if (!containerRef.current) return;

    // Initialize Cytoscape
    const cy = cytoscape({
      container: containerRef.current,
      elements: [],
      style: cytoscapeStyles,
      layout: {
        name: 'preset',
      },
      userPanningEnabled: true,
      userZoomingEnabled: true,
      boxSelectionEnabled: true,
      selectionType: 'single',
      minZoom: 0.1,
      maxZoom: 3,
    });

    cyRef.current = cy;

    // Handle node clicks
    cy.on('tap', 'node', (evt) => {
      const nodeId = evt.target.id();
      const node = nodes.find(n => n.id === nodeId);
      
      if (evt.originalEvent?.shiftKey) {
        dispatch(toggleNodeSelection(nodeId));
      } else {
        dispatch(clearSelection());
        dispatch(selectNode(nodeId));
        
        // Double click to open modal
        if (evt.originalEvent?.detail === 2 && node) {
          setSelectedNodeForModal(node);
          setIsModalOpen(true);
        }
      }
    });

    // Handle background clicks
    cy.on('tap', (evt) => {
      if (evt.target === cy) {
        dispatch(clearSelection());
      }
    });

    // Handle wheel events for focus depth
    cy.on('wheel', (evt) => {
      evt.originalEvent?.preventDefault();
      const wheelEvent = evt.originalEvent as WheelEvent;
      const delta = wheelEvent?.deltaY || 0;
      const newFocusDepth = Math.max(0, Math.min(1, focusDepth + delta * 0.001));
      dispatch(setFocusDepth(newFocusDepth));
    });

    return () => {
      cy.destroy();
    };
  }, [dispatch, focusDepth, nodes]);

  // Update graph when nodes/edges change
  useEffect(() => {
    if (!cyRef.current) return;

    const cy = cyRef.current;

    // Calculate layout (placeholder for initial positions)
    const positions = calculateTreeLayout(nodes, edges);
    
    // Calculate sizes
    const sizes = calculateAllNodeSizes(nodes, focusDepth);

    // Create elements for Cytoscape
    const elements: ElementDefinition[] = [];

    // Add nodes (set parent for compound chorus grouping)
    nodes.forEach(node => {
      const position = positions.get(node.id) || node.position;
      const size = sizes.get(node.id) || 120;
      const color = getNodeColor(node.type);
      
      let label = node.content.text 
        ? (node.content.text.length > 30 
            ? node.content.text.substring(0, 30) + '...' 
            : node.content.text)
        : node.type;

      if (node.content.media && node.content.media.length > 0) {
        label = `📎 ${label}`;
      }

      const isChorus = node.type === 'chorus';
      const parentId = !isChorus && node.parentId ? node.parentId : undefined;

      elements.push({
        data: {
          id: node.id,
          label,
          color,
          width: size,
          height: size,
          type: node.type,
          parent: parentId,
        },
        position: {
          x: position.x,
          y: position.y,
        },
        style: {
          width: size,
          height: size,
        },
      });
    });

    edges.forEach(edge => {
      elements.push({
        data: {
          id: edge.id,
          source: edge.source,
          target: edge.target,
          type: edge.type,
        },
      });
    });

    cy.elements().remove();
    cy.add(elements);

    // Try ELK layout, fallback to preset if not available
    try {
      const layout = cy.layout({
        name: 'elk',
        elk: {
          algorithm: 'layered',
          'elk.direction': 'DOWN',
          'elk.spacing.nodeNode': 60,
          'elk.layered.spacing.nodeNodeBetweenLayers': 140,
          'elk.spacing.edgeNode': 40,
        },
        nodeDimensionsIncludeLabels: false,
        fit: false,
        animate: true,
        animationDuration: 400,
      });
      layout.run();
    } catch (e) {
      console.warn('ELK layout failed, using preset:', e);
      // Fallback to preset layout
      cy.layout({
        name: 'preset',
        fit: false,
        animate: true,
        animationDuration: 400,
      }).run();
    }

    cy.elements().forEach(ele => {
      if (selectedNodes.includes(ele.id())) {
        ele.select();
      } else {
        ele.unselect();
      }
    });

  }, [nodes, edges, focusDepth, selectedNodes]);

  return (
    <>
      <div 
        ref={containerRef} 
        className="w-full h-screen"
        style={{ 
          background: 'transparent',
          cursor: 'grab',
        }}
      />
      <NodeOverlayLayer cy={cyRef.current} nodes={nodes} selectedNodeIds={selectedNodes} />
      <NodeModal
        node={selectedNodeForModal}
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedNodeForModal(null);
        }}
        emulator={emulator}
      />
    </>
  );
};

export default GraphContainer;
