import React from 'react';
import { useAppStore } from './store/appStore';
import { ModeSelector } from './components/ModeSelector';
import { DeviceList } from './components/DeviceList';
import { ConnectionPanel } from './components/ConnectionPanel';
import { PairingDialog } from './components/PairingDialog';

function App(): React.ReactElement {
  const { mode, showPairingDialog } = useAppStore();

  return (
    <div className="app">
      <header className="app-header">
        <h1>RemoteMic</h1>
        <ModeSelector />
      </header>

      <main className="app-main">
        <ConnectionPanel />
        {mode === 'client' && <DeviceList />}
      </main>

      {showPairingDialog && <PairingDialog />}
    </div>
  );
}

export default App;
