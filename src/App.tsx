import { useRef, useEffect } from 'react';
import GraphFlowSimple from './components/GraphFlowSimple';
import ControlPanel from './components/ControlPanel';
import { useAppDispatch } from './hooks/redux';
import { EmulatorEngine } from './engine/EmulatorEngine';
import Composer from './components/Composer';

function App() {
  const dispatch = useAppDispatch();
  const emulatorRef = useRef<EmulatorEngine | null>(null);

  useEffect(() => {
    emulatorRef.current = new EmulatorEngine(dispatch);
  }, [dispatch]);

  return (
    <div className="w-full h-screen overflow-hidden relative">
      <GraphFlowSimple />
      <ControlPanel />
      <Composer />
    </div>
  );
}

export default App;
