import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { ClientService } from './ClientService';

// Mock multicast-dns
vi.mock('multicast-dns', () => ({
  default: vi.fn(() => ({
    query: vi.fn(),
    on: vi.fn(),
    destroy: vi.fn(),
  })),
}));

// Mock ws
vi.mock('ws', () => ({
  WebSocket: vi.fn().mockImplementation(() => ({
    on: vi.fn(),
    send: vi.fn(),
    close: vi.fn(),
    readyState: 1,
  })),
}));

describe('ClientService', () => {
  let clientService: ClientService;

  beforeEach(() => {
    clientService = new ClientService();
  });

  afterEach(() => {
    clientService.stop();
  });

  describe('Discovery', () => {
    it('should start discovery', () => {
      const onDeviceFound = vi.fn();
      clientService.on('deviceFound', onDeviceFound);

      clientService.startDiscovery();

      expect(clientService.isDiscovering).toBe(true);
    });

    it('should stop discovery', () => {
      clientService.startDiscovery();
      clientService.stopDiscovery();

      expect(clientService.isDiscovering).toBe(false);
    });

    it('should emit deviceFound event', () => {
      const onDeviceFound = vi.fn();
      clientService.on('deviceFound', onDeviceFound);

      clientService.startDiscovery();

      // Simulate device found
      clientService.simulateDeviceFound({
        id: 'device-1',
        name: 'Test Phone',
        host: '192.168.1.100',
        port: 9999,
        platform: 'ios',
      });

      expect(onDeviceFound).toHaveBeenCalled();
    });
  });

  describe('Connection', () => {
    it('should connect to device', async () => {
      const onStateChange = vi.fn();
      clientService.on('stateChange', onStateChange);

      await clientService.connect({
        id: 'device-1',
        name: 'Test Phone',
        host: '192.168.1.100',
        port: 9999,
        platform: 'ios',
      });

      expect(onStateChange).toHaveBeenCalledWith('connecting');
    });

    it('should disconnect', async () => {
      await clientService.connect({
        id: 'device-1',
        name: 'Test Phone',
        host: '192.168.1.100',
        port: 9999,
        platform: 'ios',
      });

      clientService.disconnect();

      expect(clientService.isConnected).toBe(false);
    });
  });

  describe('Audio routing', () => {
    it('should emit audio data events', () => {
      const onAudioData = vi.fn();
      clientService.on('audioData', onAudioData);

      // Simulate receiving audio data
      const audioData = new Float32Array([0.1, 0.2, 0.3]);
      clientService.simulateAudioData(audioData);

      expect(onAudioData).toHaveBeenCalledWith(audioData);
    });

    it('should calculate audio level', () => {
      const onAudioLevel = vi.fn();
      clientService.on('audioLevel', onAudioLevel);

      const audioData = new Float32Array([0.5, -0.5, 0.5, -0.5]);
      clientService.simulateAudioData(audioData);

      expect(onAudioLevel).toHaveBeenCalled();
      const level = onAudioLevel.mock.calls[0][0];
      expect(level).toBeGreaterThan(0);
    });

    it('should decode received buffer to Float32Array', () => {
      const onAudioData = vi.fn();
      clientService.on('audioData', onAudioData);

      // Simulate receiving raw buffer
      const originalData = new Float32Array([0.1, 0.2, 0.3, 0.4]);
      const buffer = Buffer.from(originalData.buffer);
      clientService.simulateRawAudioData(buffer);

      expect(onAudioData).toHaveBeenCalled();
      const receivedData = onAudioData.mock.calls[0][0] as Float32Array;
      expect(receivedData.length).toBe(4);
    });
  });

  describe('Virtual audio driver', () => {
    it('should have setVirtualDriverCallback method', () => {
      expect(typeof clientService.setVirtualDriverCallback).toBe('function');
    });

    it('should route audio to virtual driver when callback is set', () => {
      const driverCallback = vi.fn();
      clientService.setVirtualDriverCallback(driverCallback);

      const audioData = new Float32Array([0.1, 0.2, 0.3]);
      clientService.simulateAudioData(audioData);

      expect(driverCallback).toHaveBeenCalledWith(audioData);
    });
  });
});
