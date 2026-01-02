import { create } from 'zustand';

export type AppMode = 'client' | 'server';
export type ConnectionState = 'disconnected' | 'connecting' | 'connected';

export interface DiscoveredDevice {
  id: string;
  name: string;
  host: string;
  port: number;
  platform: string;
}

export interface AppState {
  // Mode
  mode: AppMode;
  setMode: (mode: AppMode) => void;

  // Connection
  connectionState: ConnectionState;
  setConnectionState: (state: ConnectionState) => void;
  connectedDevice: DiscoveredDevice | null;
  setConnectedDevice: (device: DiscoveredDevice | null) => void;

  // Discovery
  devices: DiscoveredDevice[];
  addDevice: (device: DiscoveredDevice) => void;
  removeDevice: (deviceId: string) => void;
  clearDevices: () => void;

  // Audio
  audioLevel: number;
  setAudioLevel: (level: number) => void;

  // Pairing
  showPairingDialog: boolean;
  setShowPairingDialog: (show: boolean) => void;
  pairingCode: string | null;
  setPairingCode: (code: string | null) => void;
}

export const useAppStore = create<AppState>((set) => ({
  // Mode
  mode: 'client',
  setMode: (mode) => set({ mode }),

  // Connection
  connectionState: 'disconnected',
  setConnectionState: (connectionState) => set({ connectionState }),
  connectedDevice: null,
  setConnectedDevice: (connectedDevice) => set({ connectedDevice }),

  // Discovery
  devices: [],
  addDevice: (device) =>
    set((state) => {
      const existing = state.devices.find((d) => d.id === device.id);
      if (existing) {
        return {
          devices: state.devices.map((d) => (d.id === device.id ? device : d)),
        };
      }
      return { devices: [...state.devices, device] };
    }),
  removeDevice: (deviceId) =>
    set((state) => ({
      devices: state.devices.filter((d) => d.id !== deviceId),
    })),
  clearDevices: () => set({ devices: [] }),

  // Audio
  audioLevel: 0,
  setAudioLevel: (audioLevel) => set({ audioLevel }),

  // Pairing
  showPairingDialog: false,
  setShowPairingDialog: (showPairingDialog) => set({ showPairingDialog }),
  pairingCode: null,
  setPairingCode: (pairingCode) => set({ pairingCode }),
}));
