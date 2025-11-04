import { memo } from 'react';
import { Handle, Position } from '@xyflow/react';
import type { Node as GNode } from '../types/graph';

const ICON: Record<string, string> = {
  agent: '🤖',
  tool: '🛠',
  memory: '🧠',
  thinking: '💭',
  user: '👤',
};

interface BubbleNodeProps {
  data: {
    node: GNode;
    selected: boolean;
    scale: number;
  };
}

function BubbleNode({ data }: BubbleNodeProps) {
  const { node, selected } = data;
  const isRight = node.type === 'memory' || node.type === 'thinking';
  const isLeft = node.type === 'agent' || node.type === 'tool';
  const streaming = (node as any).metadata?.isStreaming;
  const width = selected ? 420 : Math.max(220, Math.min(420, (node.size || 120) * 2));

  return (
    <div 
      style={{
        width: `${width}px`,
        padding: '12px',
        minWidth: '200px',
        background: isRight ? 'rgba(0, 0, 0, 0.2)' : 'rgba(255, 255, 255, 0.1)',
        backdropFilter: 'blur(10px)',
        WebkitBackdropFilter: 'blur(10px)',
        borderRadius: '20px',
        border: `1px solid ${selected ? 'rgba(255, 255, 255, 0.5)' : 'rgba(255, 255, 255, 0.18)'}`,
        boxShadow: selected 
          ? '0 12px 40px 0 rgba(31, 38, 135, 0.6)' 
          : '0 8px 32px 0 rgba(31, 38, 135, 0.37)',
        color: '#ffffff',
        position: 'relative',
      }}
    >
      {/* Dynamic handles on all sides - React Flow will choose the best position */}
      <Handle 
        type="target" 
        position={Position.Top} 
        style={{ background: 'rgba(255, 255, 255, 0.6)' }}
        id="target-top"
      />
      <Handle 
        type="target" 
        position={Position.Bottom} 
        style={{ background: 'rgba(255, 255, 255, 0.6)' }}
        id="target-bottom"
      />
      <Handle 
        type="target" 
        position={Position.Left} 
        style={{ background: 'rgba(255, 255, 255, 0.6)' }}
        id="target-left"
      />
      <Handle 
        type="target" 
        position={Position.Right} 
        style={{ background: 'rgba(255, 255, 255, 0.6)' }}
        id="target-right"
      />
      {streaming && (
        <div style={{
          position: 'absolute',
          top: '8px',
          right: '8px',
          color: 'rgba(255, 255, 255, 0.7)',
          fontSize: '0.75rem',
        }}>
          <span>●</span><span>●</span><span>●</span>
        </div>
      )}
      <div style={{
        fontSize: '0.75rem',
        opacity: 0.8,
        marginBottom: '8px',
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
      }}>
        <span>{ICON[node.type] || '○'}</span>
        <span style={{ textTransform: 'capitalize' }}>{node.type}</span>
      </div>
      <div style={{
        fontSize: '0.875rem',
        lineHeight: '1.5',
        whiteSpace: 'pre-wrap',
        wordBreak: 'break-word',
        maxHeight: selected ? 'none' : '4.5rem',
        overflow: selected ? 'visible' : 'hidden',
      }}>
        {node.content?.text || ''}
      </div>
      <Handle 
        type="source" 
        position={Position.Top} 
        style={{ background: 'rgba(255, 255, 255, 0.6)' }}
        id="source-top"
      />
      <Handle 
        type="source" 
        position={Position.Bottom} 
        style={{ background: 'rgba(255, 255, 255, 0.6)' }}
        id="source-bottom"
      />
      <Handle 
        type="source" 
        position={Position.Left} 
        style={{ background: 'rgba(255, 255, 255, 0.6)' }}
        id="source-left"
      />
      <Handle 
        type="source" 
        position={Position.Right} 
        style={{ background: 'rgba(255, 255, 255, 0.6)' }}
        id="source-right"
      />
    </div>
  );
}

export default memo(BubbleNode);
