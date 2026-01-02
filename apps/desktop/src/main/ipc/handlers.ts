import type { IpcMain, BrowserWindow } from 'electron';
import type { ClientService, DiscoveredDevice } from '../services/ClientService';
import type { ServerService } from '../services/ServerService';

export function createIPCHandlers(
  ipcMain: IpcMain,
  mainWindow: BrowserWindow,
  clientService: ClientService,
  serverService: ServerService
): void {
  // Client Mode Handlers
  ipcMain.handle('client:start-discovery', () => {
    clientService.startDiscovery();
  });

  ipcMain.handle('client:stop-discovery', () => {
    clientService.stopDiscovery();
  });

  ipcMain.handle('client:connect', async (_event, device: DiscoveredDevice) => {
    await clientService.connect(device);
  });

  ipcMain.handle('client:disconnect', () => {
    clientService.disconnect();
  });

  // Server Mode Handlers
  ipcMain.handle('server:start', async (_event, port: number, name: string) => {
    await serverService.start(port);
    serverService.startAnnounce(name);
  });

  ipcMain.handle('server:stop', () => {
    serverService.stop();
  });

  // Client event forwarding
  clientService.on('deviceFound', (device: DiscoveredDevice) => {
    mainWindow.webContents.send('client:device-found', device);
  });

  clientService.on('stateChange', (state: string) => {
    mainWindow.webContents.send('client:state-change', state);
  });

  clientService.on('audioLevel', (level: number) => {
    mainWindow.webContents.send('client:audio-level', level);
  });

  clientService.on('audioData', (data: Float32Array) => {
    mainWindow.webContents.send('client:audio-data', data);
  });

  clientService.on('error', (error: Error) => {
    mainWindow.webContents.send('client:error', error.message);
  });

  // Server event forwarding
  serverService.on('clientConnected', (clientId: string) => {
    mainWindow.webContents.send('server:client-connected', clientId);
  });

  serverService.on('clientDisconnected', (clientId: string) => {
    mainWindow.webContents.send('server:client-disconnected', clientId);
  });

  serverService.on('audioLevel', (level: number) => {
    mainWindow.webContents.send('server:audio-level', level);
  });

  serverService.on('error', (error: Error) => {
    mainWindow.webContents.send('server:error', error.message);
  });
}
