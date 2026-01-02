import React from 'react';
import { useAppStore } from '../store/appStore';

export function ConnectionPanel(): React.ReactElement {
  const { connectionState, connectedDevice, audioLevel, mode } = useAppStore();

  const getStatusText = () => {
    switch (connectionState) {
      case 'connected':
        return `Connected to ${connectedDevice?.name || 'device'}`;
      case 'connecting':
        return 'Connecting...';
      default:
        return mode === 'client' ? 'Disconnected' : 'Not streaming';
    }
  };

  const handleDisconnect = () => {
    window.electronAPI?.disconnect();
  };

  return (
    <div className="connection-panel">
      <h2>Connection Status</h2>
      <div className="connection-status">
        <div className={`status-indicator ${connectionState}`} />
        <span>{getStatusText()}</span>
        {connectionState === 'connected' && (
          <button className="close-btn" onClick={handleDisconnect}>
            Disconnect
          </button>
        )}
      </div>

      {connectionState === 'connected' && (
        <div className="audio-level">
          <div className="audio-level-bar">
            <div
              className="audio-level-fill"
              style={{ width: `${audioLevel * 100}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
