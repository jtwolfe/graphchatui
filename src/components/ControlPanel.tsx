import { useEffect, useRef } from 'react';
import { useAppDispatch, useAppSelector } from '../hooks/redux';
import { useStore } from 'react-redux';
import { EmulatorEngine } from '../engine/EmulatorEngine';
import { runQuickDemo } from '../engine/scenarios';
import type { RootState } from '../store/store';

const ControlPanel = () => {
  const dispatch = useAppDispatch();
  const store = useStore<RootState>();
  const { nodes, activeChorusId, selectedNodes: selectedNodeIds, edges } = useAppSelector(state => state.graph);
  const emulatorRef = useRef<EmulatorEngine | null>(null);

  useEffect(() => {
    emulatorRef.current = new EmulatorEngine(dispatch, () => store.getState());
  }, [dispatch, store]);

  const handleRunChorus = async () => {
    await emulatorRef.current?.runChorusCycle('Chorus');
  };

  const handleSpawnAgent = () => {
    if (activeChorusId) {
      emulatorRef.current?.spawnAgent('custom-agent', activeChorusId);
    }
  };

  const handleToolAction = () => {
    if (activeChorusId) {
      const agentNodes = nodes.filter(n => n.type === 'agent' && n.parentId === activeChorusId);
      if (agentNodes.length > 0) {
        emulatorRef.current?.performToolAction(
          'web-search',
          { query: 'example search' },
          agentNodes[0].id
        );
      }
    }
  };

  const handleMemoryRecall = () => {
    if (activeChorusId) {
      const ref = nodes.find(n => n.type !== 'chorus');
      emulatorRef.current?.recallMemory(
        'Previous context retrieved…',
        activeChorusId,
        ref?.id
      );
    }
  };

  const handleThinking = () => {
    if (activeChorusId) {
      emulatorRef.current?.extractThinking(
        'Processing information and generating response with nuanced review of prior steps…',
        activeChorusId
      );
    }
  };

  const handleUserMessage = () => {
    const message = prompt('Enter your message:');
    if (message && activeChorusId) {
      emulatorRef.current?.addUserMessage(message, activeChorusId);
    }
  };

  const handleMerge = () => {
    if (selectedNodeIds.length >= 2) {
      emulatorRef.current?.mergeNodes(selectedNodeIds, nodes, edges);
    } else {
      alert('Please select at least 2 nodes (Shift+Click to select multiple)');
    }
  };

  const handleQuickDemo = async () => {
    if (emulatorRef.current) {
      await runQuickDemo(emulatorRef.current);
    }
  };

  const buttonStyle = {
    width: '100%',
    padding: '0.5rem 1rem',
    borderRadius: '0.5rem',
    background: 'rgba(255, 255, 255, 0.2)',
    border: '1px solid rgba(255, 255, 255, 0.3)',
    cursor: 'pointer',
    color: '#ffffff',
    fontSize: '0.875rem',
    fontWeight: '500',
    textAlign: 'left' as const,
    marginBottom: '0.5rem',
    transition: 'all 0.2s',
  };

  return (
    <div 
      style={{ 
        position: 'fixed',
        top: '1rem',
        right: '1rem',
        padding: '1rem',
        maxHeight: '90vh',
        overflowY: 'auto',
        minWidth: '200px',
        pointerEvents: 'auto',
        background: 'rgba(255, 255, 255, 0.15)',
        backdropFilter: 'blur(10px)',
        WebkitBackdropFilter: 'blur(10px)',
        borderRadius: '20px',
        border: '1px solid rgba(255, 255, 255, 0.25)',
        boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.5)',
        zIndex: 1000,
        color: 'white',
      }}
    >
      <h3 
        style={{
          background: 'rgba(0, 0, 0, 0.3)',
          backdropFilter: 'blur(10px)',
          color: 'white',
          fontWeight: 'bold',
          fontSize: '0.875rem',
          marginBottom: '0.75rem',
          marginTop: '-1rem',
          marginLeft: '-1rem',
          marginRight: '-1rem',
          padding: '0.75rem 1rem',
          borderRadius: '20px 20px 0 0',
        }}
      >
        Emulator Controls
      </h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        <button onClick={handleRunChorus} style={buttonStyle}>
          Run Chorus Cycle
        </button>
        <button 
          onClick={handleSpawnAgent} 
          style={{
            ...buttonStyle,
            cursor: !activeChorusId ? 'not-allowed' : 'pointer',
            opacity: !activeChorusId ? 0.5 : 1,
          }}
          disabled={!activeChorusId}
        >
          Spawn Agent
        </button>
        <button 
          onClick={handleToolAction} 
          style={{
            ...buttonStyle,
            cursor: !activeChorusId ? 'not-allowed' : 'pointer',
            opacity: !activeChorusId ? 0.5 : 1,
          }}
          disabled={!activeChorusId}
        >
          Tool Action
        </button>
        <button 
          onClick={handleMemoryRecall} 
          style={{
            ...buttonStyle,
            cursor: !activeChorusId ? 'not-allowed' : 'pointer',
            opacity: !activeChorusId ? 0.5 : 1,
          }}
          disabled={!activeChorusId}
        >
          Recall Memory
        </button>
        <button 
          onClick={handleThinking} 
          style={{
            ...buttonStyle,
            cursor: !activeChorusId ? 'not-allowed' : 'pointer',
            opacity: !activeChorusId ? 0.5 : 1,
          }}
          disabled={!activeChorusId}
        >
          Extract Thinking
        </button>
        <button 
          onClick={handleUserMessage} 
          style={{
            ...buttonStyle,
            cursor: !activeChorusId ? 'not-allowed' : 'pointer',
            opacity: !activeChorusId ? 0.5 : 1,
          }}
          disabled={!activeChorusId}
        >
          Add User Message
        </button>
        <button 
          onClick={handleMerge} 
          style={{
            ...buttonStyle,
            cursor: selectedNodeIds.length < 2 ? 'not-allowed' : 'pointer',
            opacity: selectedNodeIds.length < 2 ? 0.5 : 1,
          }}
          disabled={selectedNodeIds.length < 2}
        >
          Merge Nodes ({selectedNodeIds.length})
        </button>
        <button 
          onClick={handleQuickDemo} 
          style={{
            ...buttonStyle,
            background: 'rgba(147, 51, 234, 0.5)',
          }}
        >
          Run Quick Demo
        </button>
      </div>
      <div 
        style={{
          marginTop: '1rem',
          paddingTop: '1rem',
          borderTop: '1px solid rgba(255, 255, 255, 0.1)',
          color: 'rgba(255, 255, 255, 0.7)',
          fontSize: '0.75rem',
        }}
      >
        <p style={{ margin: '0.25rem 0' }}>Click nodes to select</p>
        <p style={{ margin: '0.25rem 0' }}>Shift+Click for multi-select</p>
        <p style={{ margin: '0.25rem 0' }}>Double-click to add context</p>
        <p style={{ margin: '0.25rem 0' }}>Scroll to adjust focus</p>
      </div>
    </div>
  );
};

export default ControlPanel;
