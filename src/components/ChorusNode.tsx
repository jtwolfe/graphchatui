import { memo } from 'react';
import { Handle, Position } from '@xyflow/react';
import type { Node as GNode } from '../types/graph';

interface ChorusNodeProps {
  data: {
    node: GNode;
    selected: boolean;
  };
}

function ChorusNode({ data }: ChorusNodeProps) {
  const { node, selected } = data;
  
  return (
    <div
      style={{
        padding: '20px',
        minWidth: '300px',
        borderRadius: '16px',
        background: 'rgba(147, 51, 234, 0.15)',
        backdropFilter: 'blur(10px)',
        WebkitBackdropFilter: 'blur(10px)',
        border: `1px solid ${selected ? 'rgba(147, 51, 234, 0.5)' : 'rgba(147, 51, 234, 0.3)'}`,
        boxShadow: selected
          ? '0 12px 40px 0 rgba(147, 51, 234, 0.5)'
          : '0 8px 32px 0 rgba(147, 51, 234, 0.37)',
        color: '#ffffff',
      }}
    >
      {/* Dynamic handles on all sides - React Flow will choose the best position */}
      <Handle 
        type="target" 
        position={Position.Top} 
        style={{ background: 'rgba(147, 51, 234, 0.6)' }}
        id="target-top"
      />
      <Handle 
        type="target" 
        position={Position.Bottom} 
        style={{ background: 'rgba(147, 51, 234, 0.6)' }}
        id="target-bottom"
      />
      <Handle 
        type="target" 
        position={Position.Left} 
        style={{ background: 'rgba(147, 51, 234, 0.6)' }}
        id="target-left"
      />
      <Handle 
        type="target" 
        position={Position.Right} 
        style={{ background: 'rgba(147, 51, 234, 0.6)' }}
        id="target-right"
      />
      <div style={{ color: '#ffffff', fontSize: '0.75rem', marginBottom: '8px' }}>🟣 Chorus</div>
      <div style={{ color: '#ffffff', fontSize: '0.875rem' }}>{node.content?.text || 'Chorus'}</div>
      <Handle 
        type="source" 
        position={Position.Top} 
        style={{ background: 'rgba(147, 51, 234, 0.6)' }}
        id="source-top"
      />
      <Handle 
        type="source" 
        position={Position.Bottom} 
        style={{ background: 'rgba(147, 51, 234, 0.6)' }}
        id="source-bottom"
      />
      <Handle 
        type="source" 
        position={Position.Left} 
        style={{ background: 'rgba(147, 51, 234, 0.6)' }}
        id="source-left"
      />
      <Handle 
        type="source" 
        position={Position.Right} 
        style={{ background: 'rgba(147, 51, 234, 0.6)' }}
        id="source-right"
      />
    </div>
  );
}

export default memo(ChorusNode);
