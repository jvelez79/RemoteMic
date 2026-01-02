"use strict";
const electron = require("electron");
const api = {
  ping: () => electron.ipcRenderer.invoke("ping"),
  // Discovery
  startDiscovery: () => electron.ipcRenderer.invoke("discovery:start"),
  stopDiscovery: () => electron.ipcRenderer.invoke("discovery:stop"),
  onDeviceFound: (callback) => {
    electron.ipcRenderer.on("discovery:deviceFound", (_, device) => callback(device));
  },
  onDeviceLost: (callback) => {
    electron.ipcRenderer.on("discovery:deviceLost", (_, deviceId) => callback(deviceId));
  },
  // Connection
  connect: (deviceId) => electron.ipcRenderer.invoke("connection:connect", deviceId),
  disconnect: () => electron.ipcRenderer.invoke("connection:disconnect"),
  onConnectionStateChange: (callback) => {
    electron.ipcRenderer.on("connection:stateChange", (_, state) => callback(state));
  },
  // Pairing
  generatePairingCode: () => electron.ipcRenderer.invoke("pairing:generateCode"),
  validatePairingCode: (code) => electron.ipcRenderer.invoke("pairing:validateCode", code),
  // Audio
  onAudioLevel: (callback) => {
    electron.ipcRenderer.on("audio:level", (_, level) => callback(level));
  },
  // Server mode
  startServer: (port) => electron.ipcRenderer.invoke("server:start", port),
  stopServer: () => electron.ipcRenderer.invoke("server:stop"),
  startAnnounce: (name) => electron.ipcRenderer.invoke("server:announce", name),
  stopAnnounce: () => electron.ipcRenderer.invoke("server:unannounce")
};
if (process.contextIsolated) {
  try {
    electron.contextBridge.exposeInMainWorld("electronAPI", api);
  } catch (error) {
    console.error(error);
  }
} else {
  window.electronAPI = api;
}
