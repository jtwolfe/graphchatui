import { useEffect, useRef, useState } from 'react';
import { useAppDispatch, useAppSelector } from '../hooks/redux';
import { useStore } from 'react-redux';
import { EmulatorEngine } from '../engine/EmulatorEngine';
import type { RootState } from '../store/store';

export default function Composer() {
  const dispatch = useAppDispatch();
  const store = useStore<RootState>();
  const { activeChorusId, selectedNodes } = useAppSelector(s => s.graph);
  const emulatorRef = useRef<EmulatorEngine | null>(null);
  const [value, setValue] = useState('');

  useEffect(() => {
    emulatorRef.current = new EmulatorEngine(dispatch, () => store.getState());
  }, [dispatch, store]);

  const targetId = selectedNodes[0] || activeChorusId;
  const placeholder = targetId ? 'Write a message…' : 'Run a chorus to start…';

  const send = async () => {
    if (!value.trim() || !targetId) return;
    emulatorRef.current?.addUserMessage(value.trim(), targetId);
    setValue('');
  };

  return (
    <div 
      style={{ 
        position: 'fixed',
        bottom: '1rem',
        left: '50%',
        transform: 'translateX(-50%)',
        width: 'min(800px, 90vw)',
        pointerEvents: 'auto',
        zIndex: 1000,
      }}
    >
      <div 
        style={{
          padding: '0.75rem',
          borderRadius: '12px',
          background: 'rgba(255, 255, 255, 0.15)',
          backdropFilter: 'blur(10px)',
          WebkitBackdropFilter: 'blur(10px)',
          border: '1px solid rgba(255, 255, 255, 0.25)',
          boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.5)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <input
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } }}
            placeholder={placeholder}
            style={{
              flex: 1,
              background: 'transparent',
              border: 'none',
              outline: 'none',
              color: '#ffffff',
              padding: '0.5rem',
              fontSize: '0.875rem',
            }}
          />
          <style>{`
            input::placeholder {
              color: rgba(255, 255, 255, 0.6);
            }
          `}</style>
          <button 
            style={{
              padding: '0.5rem 1rem',
              borderRadius: '0.5rem',
              background: (!targetId || !value.trim()) ? 'rgba(255, 255, 255, 0.1)' : 'rgba(255, 255, 255, 0.3)',
              border: '1px solid rgba(255, 255, 255, 0.3)',
              cursor: (!targetId || !value.trim()) ? 'not-allowed' : 'pointer',
              opacity: (!targetId || !value.trim()) ? 0.5 : 1,
              color: '#ffffff',
              fontSize: '0.875rem',
              fontWeight: '500',
            }}
            disabled={!targetId || !value.trim()} 
            onClick={send}
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
}
