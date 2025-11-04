import { useRef, useEffect } from 'react';
import GraphFlowSimple from './components/GraphFlowSimple';
import ControlPanel from './components/ControlPanel';
import { useAppDispatch } from './hooks/redux';
import { useStore } from 'react-redux';
import { EmulatorEngine } from './engine/EmulatorEngine';
import Composer from './components/Composer';
import type { RootState } from './store/store';

function App() {
  const dispatch = useAppDispatch();
  const store = useStore<RootState>();
  const emulatorRef = useRef<EmulatorEngine | null>(null);

  useEffect(() => {
    emulatorRef.current = new EmulatorEngine(dispatch, () => store.getState());
  }, [dispatch, store]);

  return (
    <div className="w-full h-screen overflow-hidden relative">
      <GraphFlowSimple />
      <ControlPanel />
      <Composer />
    </div>
  );
}

export default App;
