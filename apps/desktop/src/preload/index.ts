import { contextBridge, ipcRenderer } from 'electron';

// Custom APIs for renderer
const api = {
  ping: (): Promise<string> => ipcRenderer.invoke('ping'),

  // Discovery
  startDiscovery: (): Promise<void> => ipcRenderer.invoke('discovery:start'),
  stopDiscovery: (): Promise<void> => ipcRenderer.invoke('discovery:stop'),
  onDeviceFound: (callback: (device: unknown) => void) => {
    ipcRenderer.on('discovery:deviceFound', (_, device) => callback(device));
  },
  onDeviceLost: (callback: (deviceId: string) => void) => {
    ipcRenderer.on('discovery:deviceLost', (_, deviceId) => callback(deviceId));
  },

  // Connection
  connect: (deviceId: string): Promise<void> => ipcRenderer.invoke('connection:connect', deviceId),
  disconnect: (): Promise<void> => ipcRenderer.invoke('connection:disconnect'),
  onConnectionStateChange: (callback: (state: string) => void) => {
    ipcRenderer.on('connection:stateChange', (_, state) => callback(state));
  },

  // Pairing
  generatePairingCode: (): Promise<string> => ipcRenderer.invoke('pairing:generateCode'),
  validatePairingCode: (code: string): Promise<boolean> => ipcRenderer.invoke('pairing:validateCode', code),

  // Audio
  onAudioLevel: (callback: (level: number) => void) => {
    ipcRenderer.on('audio:level', (_, level) => callback(level));
  },

  // Server mode
  startServer: (port: number): Promise<void> => ipcRenderer.invoke('server:start', port),
  stopServer: (): Promise<void> => ipcRenderer.invoke('server:stop'),
  startAnnounce: (name: string): Promise<void> => ipcRenderer.invoke('server:announce', name),
  stopAnnounce: (): Promise<void> => ipcRenderer.invoke('server:unannounce'),
};

export type ElectronAPI = typeof api;

// Use `contextBridge` APIs to expose Electron APIs to
// renderer only if context isolation is enabled
if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('electronAPI', api);
  } catch (error) {
    console.error(error);
  }
} else {
  // @ts-ignore (define in dts)
  window.electronAPI = api;
}
