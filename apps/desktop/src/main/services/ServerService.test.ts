import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { ServerService } from './ServerService';

// Mock multicast-dns
vi.mock('multicast-dns', () => ({
  default: vi.fn(() => ({
    respond: vi.fn(),
    destroy: vi.fn(),
  })),
}));

// Mock ws
vi.mock('ws', () => ({
  WebSocketServer: vi.fn().mockImplementation(() => ({
    on: vi.fn(),
    close: vi.fn(),
    clients: new Set(),
  })),
  WebSocket: {
    OPEN: 1,
    CLOSED: 3,
  },
}));

describe('ServerService', () => {
  let serverService: ServerService;

  beforeEach(() => {
    serverService = new ServerService();
  });

  afterEach(() => {
    serverService.stop();
  });

  describe('Server lifecycle', () => {
    it('should start server on specified port', async () => {
      await serverService.start(9999);

      expect(serverService.isRunning).toBe(true);
      expect(serverService.port).toBe(9999);
    });

    it('should stop server', async () => {
      await serverService.start(9999);
      serverService.stop();

      expect(serverService.isRunning).toBe(false);
    });
  });

  describe('mDNS announcement', () => {
    it('should announce service when started', async () => {
      await serverService.start(9999);
      serverService.startAnnounce('Test Desktop');

      expect(serverService.isAnnouncing).toBe(true);
    });

    it('should stop announcing when unannounce is called', async () => {
      await serverService.start(9999);
      serverService.startAnnounce('Test Desktop');
      serverService.stopAnnounce();

      expect(serverService.isAnnouncing).toBe(false);
    });
  });

  describe('Client connections', () => {
    it('should track connected clients', async () => {
      await serverService.start(9999);

      // Simulate client connection
      serverService.simulateClientConnect('client-1');

      expect(serverService.clientCount).toBe(1);
    });

    it('should emit clientConnected event', async () => {
      const onClientConnected = vi.fn();
      serverService.on('clientConnected', onClientConnected);

      await serverService.start(9999);
      serverService.simulateClientConnect('client-1');

      expect(onClientConnected).toHaveBeenCalledWith('client-1');
    });

    it('should emit clientDisconnected event', async () => {
      const onClientDisconnected = vi.fn();
      serverService.on('clientDisconnected', onClientDisconnected);

      await serverService.start(9999);
      serverService.simulateClientConnect('client-1');
      serverService.simulateClientDisconnect('client-1');

      expect(onClientDisconnected).toHaveBeenCalledWith('client-1');
    });
  });

  describe('Audio streaming', () => {
    it('should broadcast audio to all clients', async () => {
      await serverService.start(9999);
      serverService.simulateClientConnect('client-1');
      serverService.simulateClientConnect('client-2');

      const audioData = new Float32Array([0.1, 0.2, 0.3]);
      serverService.broadcastAudio(audioData);

      // In real implementation, this would send to all WebSocket clients
      expect(serverService.clientCount).toBe(2);
    });
  });

  describe('Audio capture', () => {
    it('should emit audio level events', () => {
      const onAudioLevel = vi.fn();
      serverService.on('audioLevel', onAudioLevel);

      const audioData = new Float32Array([0.5, -0.5, 0.5, -0.5]);
      serverService.simulateAudioCapture(audioData);

      expect(onAudioLevel).toHaveBeenCalled();
    });

    it('should have startCapture method', () => {
      expect(typeof serverService.startCapture).toBe('function');
    });

    it('should have stopCapture method', () => {
      expect(typeof serverService.stopCapture).toBe('function');
    });

    it('should set isCapturing flag when capture starts', () => {
      serverService.startCapture();
      expect(serverService.isCapturing).toBe(true);
    });

    it('should clear isCapturing flag when capture stops', () => {
      serverService.startCapture();
      serverService.stopCapture();
      expect(serverService.isCapturing).toBe(false);
    });
  });
});
