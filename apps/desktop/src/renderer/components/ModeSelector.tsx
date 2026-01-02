import React from 'react';
import { useAppStore } from '../store/appStore';

export function ModeSelector(): React.ReactElement {
  const { mode, setMode } = useAppStore();

  return (
    <div className="mode-selector">
      <button
        className={mode === 'client' ? 'active' : ''}
        onClick={() => setMode('client')}
      >
        Client
      </button>
      <button
        className={mode === 'server' ? 'active' : ''}
        onClick={() => setMode('server')}
      >
        Server
      </button>
    </div>
  );
}
