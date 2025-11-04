import { useEffect, useMemo, useRef, useState } from 'react';
import type { Core } from 'cytoscape';
import type { Node as GNode } from '../types/graph';
import { useAppDispatch } from '../hooks/redux';
import { clearSelection, selectNode } from '../store/graphSlice';

interface NodeOverlayLayerProps {
  cy: Core | null;
  nodes: GNode[];
  selectedNodeIds?: string[];
}

const ICON: Record<GNode['type'], string> = {
  chorus: '🟣',
  agent: '🤖',
  tool: '🛠',
  memory: '🧠',
  thinking: '💭',
  user: '👤',
};

export default function NodeOverlayLayer({ cy, nodes, selectedNodeIds = [] }: NodeOverlayLayerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [positions, setPositions] = useState<Record<string, { x: number; y: number }>>({});
  const [chorusBoxes, setChorusBoxes] = useState<Record<string, { x: number; y: number; w: number; h: number }>>({});
  const dispatch = useAppDispatch();

  useEffect(() => {
    if (!cy) return;
    const update = () => {
      const next: Record<string, { x: number; y: number }> = {};
      const groups: Record<string, { x: number; y: number; w: number; h: number }> = {};
      nodes.forEach(n => {
        const ele = cy.getElementById(n.id);
        if (ele && ele.nonempty()) {
          if (n.type === 'chorus' && ele.isParent()) {
            const bb = ele.renderedBoundingBox({ includeLabels: false, includeOverlays: false });
            groups[n.id] = { x: bb.x1, y: bb.y1, w: bb.w, h: bb.h };
          } else {
            const rp = ele.renderedPosition();
            next[n.id] = { x: rp.x, y: rp.y };
          }
        }
      });
      setPositions(next);
      setChorusBoxes(groups);
    };

    update();
    cy.on('render zoom pan add remove data position', update);
    const observer = new ResizeObserver(update);
    if (cy.container()) observer.observe(cy.container()!);

    return () => {
      cy.off('render zoom pan add remove data position', update);
      observer.disconnect();
    };
  }, [cy, nodes]);

  const nodeMap = useMemo(() => {
    const map: Record<string, GNode> = {};
    nodes.forEach(n => (map[n.id] = n));
    return map;
  }, [nodes]);

  const handleClick = (id: string) => {
    dispatch(clearSelection());
    dispatch(selectNode(id));
  };

  const sortedByTime = [...nodes].sort((a, b) => a.timestamp - b.timestamp);
  const recentIds = new Set(sortedByTime.slice(-4).map(n => n.id));

  return (
    <div ref={containerRef} className="pointer-events-none fixed inset-0 z-40">
      {Object.entries(chorusBoxes).map(([id, box]) => {
        const n = nodeMap[id];
        if (!n) return null;
        const pad = 24;
        return (
          <div key={`group-${id}`} className="pointer-events-none" style={{ position: 'absolute', left: box.x - pad, top: box.y - pad }}>
            <div
              className="glass-dark"
              style={{ position: 'absolute', width: box.w + pad * 2, height: box.h + pad * 2, borderRadius: 24, border: '1px solid rgba(255,255,255,0.08)' }}
            />
            <div className="pointer-events-auto text-white text-xs px-3 py-1" style={{ position: 'absolute', left: 12, top: -10 }}>
              <span className="glass px-2 py-1 rounded-md">{ICON.chorus} {n.content?.text || 'Chorus'}</span>
            </div>
          </div>
        );
      })}

      {Object.entries(positions).map(([id, pos]) => {
        const n = nodeMap[id];
        if (!n) return null;
        const selected = selectedNodeIds.includes(id);
        const width = selected ? 420 : Math.max(220, Math.min(420, n.size * 220));
        const scale = selected ? 1.05 : Math.max(0.4, Math.min(1.0, n.size));
        const isRight = n.type === 'memory' || n.type === 'thinking';
        const isLeft = n.type === 'agent' || n.type === 'tool';
        const translate = `translate(-50%, -50%)`;
        const streaming = (n as any).metadata?.isStreaming;
        const showFull = selected || recentIds.has(id);
        const visualClass = isRight ? 'halo' : isLeft ? 'pulse' : '';
        return (
          <div
            key={id}
            className="pointer-events-auto"
            style={{ position: 'absolute', left: pos.x, top: pos.y, transform: `${translate} scale(${scale})` }}
            onClick={(e) => { e.stopPropagation(); handleClick(id); }}
          >
            <div
              className={`glass ${visualClass} ${isRight ? 'glass-dark' : ''}`}
              style={{ width, maxWidth: 480, position: 'relative' }}
              title={n.type}
            >
              {streaming && (
                <div className="absolute top-2 right-2 text-white/70 text-xs typing"><span>●</span><span>●</span><span>●</span></div>
              )}
              <div className="p-3">
                <div className="text-xs opacity-80 mb-2 flex items-center gap-2">
                  <span>{ICON[n.type]}</span>
                  <span className="capitalize">{n.type}</span>
                </div>
                <div className={`text-sm leading-snug whitespace-pre-wrap break-words ${showFull ? '' : 'line-clamp-3'}`}>
                  {n.content?.text || ''}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
