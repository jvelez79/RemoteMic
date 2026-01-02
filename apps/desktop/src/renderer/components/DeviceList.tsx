import React from 'react';
import { useAppStore } from '../store/appStore';

export function DeviceList(): React.ReactElement {
  const { devices, connectionState } = useAppStore();

  const handleConnect = (deviceId: string) => {
    window.electronAPI?.connect(deviceId);
  };

  if (devices.length === 0) {
    return (
      <div className="device-list">
        <h2>Available Devices</h2>
        <div className="empty-state">
          <p>Looking for devices...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="device-list">
      <h2>Available Devices</h2>
      <div className="device-list-items">
        {devices.map((device) => (
          <div key={device.id} className="device-item">
            <div className="device-info">
              <span className="device-name">{device.name}</span>
              <span className="device-platform">{device.platform}</span>
            </div>
            <button
              className="connect-btn"
              onClick={() => handleConnect(device.id)}
              disabled={connectionState !== 'disconnected'}
            >
              Connect
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
