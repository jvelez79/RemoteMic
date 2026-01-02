import { describe, it, expect, vi, beforeEach } from 'vitest';
import { createIPCHandlers } from './handlers';
import { ClientService } from '../services/ClientService';
import { ServerService } from '../services/ServerService';

// Mock services
vi.mock('../services/ClientService');
vi.mock('../services/ServerService');

describe('IPC Handlers', () => {
  let mockClientService: ClientService;
  let mockServerService: ServerService;
  let mockIpcMain: {
    handle: ReturnType<typeof vi.fn>;
    on: ReturnType<typeof vi.fn>;
  };
  let mockMainWindow: {
    webContents: {
      send: ReturnType<typeof vi.fn>;
    };
  };

  beforeEach(() => {
    vi.clearAllMocks();

    mockClientService = new ClientService();
    mockServerService = new ServerService();

    mockIpcMain = {
      handle: vi.fn(),
      on: vi.fn(),
    };

    mockMainWindow = {
      webContents: {
        send: vi.fn(),
      },
    };
  });

  describe('Client Mode Handlers', () => {
    it('should register client:start-discovery handler', () => {
      createIPCHandlers(
        mockIpcMain as never,
        mockMainWindow as never,
        mockClientService,
        mockServerService
      );

      expect(mockIpcMain.handle).toHaveBeenCalledWith(
        'client:start-discovery',
        expect.any(Function)
      );
    });

    it('should register client:stop-discovery handler', () => {
      createIPCHandlers(
        mockIpcMain as never,
        mockMainWindow as never,
        mockClientService,
        mockServerService
      );

      expect(mockIpcMain.handle).toHaveBeenCalledWith(
        'client:stop-discovery',
        expect.any(Function)
      );
    });

    it('should register client:connect handler', () => {
      createIPCHandlers(
        mockIpcMain as never,
        mockMainWindow as never,
        mockClientService,
        mockServerService
      );

      expect(mockIpcMain.handle).toHaveBeenCalledWith(
        'client:connect',
        expect.any(Function)
      );
    });

    it('should register client:disconnect handler', () => {
      createIPCHandlers(
        mockIpcMain as never,
        mockMainWindow as never,
        mockClientService,
        mockServerService
      );

      expect(mockIpcMain.handle).toHaveBeenCalledWith(
        'client:disconnect',
        expect.any(Function)
      );
    });

    it('should forward deviceFound events to renderer', () => {
      createIPCHandlers(
        mockIpcMain as never,
        mockMainWindow as never,
        mockClientService,
        mockServerService
      );

      // Get the event handler that was registered
      const onCall = (mockClientService.on as ReturnType<typeof vi.fn>).mock
        .calls;
      const deviceFoundHandler = onCall.find(
        (call) => call[0] === 'deviceFound'
      );
      expect(deviceFoundHandler).toBeDefined();

      // Simulate device found event
      const device = {
        id: 'device-1',
        name: 'Test Phone',
        host: '192.168.1.100',
        port: 9999,
        platform: 'ios',
      };
      deviceFoundHandler![1](device);

      expect(mockMainWindow.webContents.send).toHaveBeenCalledWith(
        'client:device-found',
        device
      );
    });

    it('should forward stateChange events to renderer', () => {
      createIPCHandlers(
        mockIpcMain as never,
        mockMainWindow as never,
        mockClientService,
        mockServerService
      );

      const onCall = (mockClientService.on as ReturnType<typeof vi.fn>).mock
        .calls;
      const stateHandler = onCall.find((call) => call[0] === 'stateChange');
      expect(stateHandler).toBeDefined();

      stateHandler![1]('connected');

      expect(mockMainWindow.webContents.send).toHaveBeenCalledWith(
        'client:state-change',
        'connected'
      );
    });

    it('should forward audioLevel events to renderer', () => {
      createIPCHandlers(
        mockIpcMain as never,
        mockMainWindow as never,
        mockClientService,
        mockServerService
      );

      const onCall = (mockClientService.on as ReturnType<typeof vi.fn>).mock
        .calls;
      const levelHandler = onCall.find((call) => call[0] === 'audioLevel');
      expect(levelHandler).toBeDefined();

      levelHandler![1](0.75);

      expect(mockMainWindow.webContents.send).toHaveBeenCalledWith(
        'client:audio-level',
        0.75
      );
    });
  });

  describe('Server Mode Handlers', () => {
    it('should register server:start handler', () => {
      createIPCHandlers(
        mockIpcMain as never,
        mockMainWindow as never,
        mockClientService,
        mockServerService
      );

      expect(mockIpcMain.handle).toHaveBeenCalledWith(
        'server:start',
        expect.any(Function)
      );
    });

    it('should register server:stop handler', () => {
      createIPCHandlers(
        mockIpcMain as never,
        mockMainWindow as never,
        mockClientService,
        mockServerService
      );

      expect(mockIpcMain.handle).toHaveBeenCalledWith(
        'server:stop',
        expect.any(Function)
      );
    });

    it('should forward clientConnected events to renderer', () => {
      createIPCHandlers(
        mockIpcMain as never,
        mockMainWindow as never,
        mockClientService,
        mockServerService
      );

      const onCall = (mockServerService.on as ReturnType<typeof vi.fn>).mock
        .calls;
      const handler = onCall.find((call) => call[0] === 'clientConnected');
      expect(handler).toBeDefined();

      handler![1]('client-1');

      expect(mockMainWindow.webContents.send).toHaveBeenCalledWith(
        'server:client-connected',
        'client-1'
      );
    });

    it('should forward clientDisconnected events to renderer', () => {
      createIPCHandlers(
        mockIpcMain as never,
        mockMainWindow as never,
        mockClientService,
        mockServerService
      );

      const onCall = (mockServerService.on as ReturnType<typeof vi.fn>).mock
        .calls;
      const handler = onCall.find((call) => call[0] === 'clientDisconnected');
      expect(handler).toBeDefined();

      handler![1]('client-1');

      expect(mockMainWindow.webContents.send).toHaveBeenCalledWith(
        'server:client-disconnected',
        'client-1'
      );
    });
  });
});
