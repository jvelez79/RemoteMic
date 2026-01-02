import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { DiscoveryService } from './discovery-service.js';
import type { Device } from '@remotemic/types';

describe('DiscoveryService', () => {
  let service: DiscoveryService;

  const mockDevice: Device = {
    id: 'test-device-1',
    name: 'Test Device',
    type: 'mobile',
    capabilities: {
      maxSampleRate: 48000,
      maxChannels: 2,
      supportedCodecs: ['opus', 'pcm'],
    },
    address: '192.168.1.100',
    port: 8080,
  };

  beforeEach(() => {
    service = new DiscoveryService();
  });

  afterEach(() => {
    service.stop();
  });

  describe('announce', () => {
    it('should announce a device', () => {
      expect(() => service.announce(mockDevice)).not.toThrow();
    });

    it('should emit announcing state when started', async () => {
      const stateChanges: string[] = [];
      service.on('stateChange', (state) => stateChanges.push(state));

      service.announce(mockDevice);

      expect(stateChanges).toContain('announcing');
    });

    it('should stop announcing when stop is called', () => {
      service.announce(mockDevice);
      service.stop();

      expect(service.isAnnouncing).toBe(false);
    });
  });

  describe('discover', () => {
    it('should start discovering devices', () => {
      expect(() => service.discover()).not.toThrow();
    });

    it('should emit discovering state when started', async () => {
      const stateChanges: string[] = [];
      service.on('stateChange', (state) => stateChanges.push(state));

      service.discover();

      expect(stateChanges).toContain('discovering');
    });

    it('should stop discovering when stop is called', () => {
      service.discover();
      service.stop();

      expect(service.isDiscovering).toBe(false);
    });
  });

  describe('device events', () => {
    it('should emit deviceFound when a device is discovered', async () => {
      const devices: Device[] = [];
      service.on('deviceFound', (device) => devices.push(device));

      // Simulate device discovery
      service.simulateDeviceFound(mockDevice);

      expect(devices).toHaveLength(1);
      expect(devices[0]).toEqual(mockDevice);
    });

    it('should emit deviceLost when a device times out', async () => {
      vi.useFakeTimers();

      const lostDevices: Device[] = [];
      service.on('deviceLost', (device) => lostDevices.push(device));

      // Set a short timeout for testing
      service = new DiscoveryService({ deviceTimeout: 1000 });
      service.on('deviceLost', (device) => lostDevices.push(device));

      // Simulate finding a device
      service.simulateDeviceFound(mockDevice);

      // Advance time past the timeout
      vi.advanceTimersByTime(1500);

      expect(lostDevices).toHaveLength(1);
      expect(lostDevices[0]?.id).toBe(mockDevice.id);

      vi.useRealTimers();
    });

    it('should refresh device timeout when device announces again', async () => {
      vi.useFakeTimers();

      const lostDevices: Device[] = [];
      service = new DiscoveryService({ deviceTimeout: 1000 });
      service.on('deviceLost', (device) => lostDevices.push(device));

      // Find device initially
      service.simulateDeviceFound(mockDevice);

      // Advance time but not past timeout
      vi.advanceTimersByTime(800);

      // Device announces again
      service.simulateDeviceFound(mockDevice);

      // Advance time past original timeout but not new one
      vi.advanceTimersByTime(800);

      expect(lostDevices).toHaveLength(0);

      // Now advance past the new timeout
      vi.advanceTimersByTime(500);

      expect(lostDevices).toHaveLength(1);

      vi.useRealTimers();
    });

    it('should not emit duplicate deviceFound for same device', () => {
      const devices: Device[] = [];
      service.on('deviceFound', (device) => devices.push(device));

      service.simulateDeviceFound(mockDevice);
      service.simulateDeviceFound(mockDevice);

      expect(devices).toHaveLength(1);
    });

    it('should emit deviceFound again if device was lost and refound', async () => {
      vi.useFakeTimers();

      const devices: Device[] = [];
      service = new DiscoveryService({ deviceTimeout: 1000 });
      service.on('deviceFound', (device) => devices.push(device));

      service.simulateDeviceFound(mockDevice);
      expect(devices).toHaveLength(1);

      // Device times out
      vi.advanceTimersByTime(1500);

      // Device found again
      service.simulateDeviceFound(mockDevice);
      expect(devices).toHaveLength(2);

      vi.useRealTimers();
    });
  });

  describe('getDiscoveredDevices', () => {
    it('should return all discovered devices', () => {
      const device2: Device = {
        ...mockDevice,
        id: 'test-device-2',
        name: 'Test Device 2',
      };

      service.simulateDeviceFound(mockDevice);
      service.simulateDeviceFound(device2);

      const devices = service.getDiscoveredDevices();
      expect(devices).toHaveLength(2);
      expect(devices.map((d) => d.id)).toContain(mockDevice.id);
      expect(devices.map((d) => d.id)).toContain(device2.id);
    });
  });

  describe('error handling', () => {
    it('should emit error event on failure', () => {
      const errors: Error[] = [];
      service.on('error', (error) => errors.push(error));

      service.simulateError(new Error('Network error'));

      expect(errors).toHaveLength(1);
      expect(errors[0]?.message).toBe('Network error');
    });
  });
});
