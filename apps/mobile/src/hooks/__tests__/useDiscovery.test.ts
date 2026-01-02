import { renderHook, act, waitFor } from '@testing-library/react-native';
import { useDiscovery, DiscoveredDevice } from '../useDiscovery';
import { Device } from '@remotemic/types';

// Mock react-native-zeroconf
const mockZeroconf = {
  scan: jest.fn(),
  stop: jest.fn(),
  publishService: jest.fn(),
  unpublishService: jest.fn(),
  on: jest.fn(),
  removeListener: jest.fn(),
};

jest.mock('react-native-zeroconf', () => {
  return jest.fn().mockImplementation(() => mockZeroconf);
});

describe('useDiscovery', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Device discovery', () => {
    it('should start with empty devices list', () => {
      const { result } = renderHook(() => useDiscovery());
      expect(result.current.devices).toEqual([]);
    });

    it('should start scanning when startDiscovery is called', async () => {
      const { result } = renderHook(() => useDiscovery());

      await act(async () => {
        result.current.startDiscovery();
      });

      expect(result.current.isScanning).toBe(true);
    });

    it('should stop scanning when stopDiscovery is called', async () => {
      const { result } = renderHook(() => useDiscovery());

      await act(async () => {
        result.current.startDiscovery();
      });

      await act(async () => {
        result.current.stopDiscovery();
      });

      expect(result.current.isScanning).toBe(false);
    });

    it('should add device when found', async () => {
      const { result } = renderHook(() => useDiscovery());

      await act(async () => {
        result.current.startDiscovery();
      });

      const mockDevice: DiscoveredDevice = {
        id: 'device-1',
        name: 'Test Device',
        host: '192.168.1.100',
        port: 9999,
        platform: 'ios',
        lastSeen: Date.now(),
      };

      act(() => {
        result.current.simulateDeviceFound(mockDevice);
      });

      expect(result.current.devices).toHaveLength(1);
      expect(result.current.devices[0].name).toBe('Test Device');
    });

    it('should remove device when lost', async () => {
      const { result } = renderHook(() => useDiscovery());

      await act(async () => {
        result.current.startDiscovery();
      });

      const mockDevice: DiscoveredDevice = {
        id: 'device-1',
        name: 'Test Device',
        host: '192.168.1.100',
        port: 9999,
        platform: 'ios',
        lastSeen: Date.now(),
      };

      act(() => {
        result.current.simulateDeviceFound(mockDevice);
      });

      expect(result.current.devices).toHaveLength(1);

      act(() => {
        result.current.simulateDeviceLost('device-1');
      });

      expect(result.current.devices).toHaveLength(0);
    });
  });

  describe('Service announcement', () => {
    it('should announce service when startAnnounce is called', async () => {
      const { result } = renderHook(() => useDiscovery());

      await act(async () => {
        await result.current.startAnnounce({
          name: 'My Phone',
          port: 9999,
        });
      });

      expect(result.current.isAnnouncing).toBe(true);
    });

    it('should stop announcing when stopAnnounce is called', async () => {
      const { result } = renderHook(() => useDiscovery());

      await act(async () => {
        await result.current.startAnnounce({
          name: 'My Phone',
          port: 9999,
        });
      });

      await act(async () => {
        result.current.stopAnnounce();
      });

      expect(result.current.isAnnouncing).toBe(false);
    });
  });

  describe('Callbacks', () => {
    it('should call onDeviceFound when device is discovered', async () => {
      const onDeviceFound = jest.fn();
      const { result } = renderHook(() => useDiscovery({ onDeviceFound }));

      await act(async () => {
        result.current.startDiscovery();
      });

      const mockDevice: DiscoveredDevice = {
        id: 'device-1',
        name: 'Test Device',
        host: '192.168.1.100',
        port: 9999,
        platform: 'android',
        lastSeen: Date.now(),
      };

      act(() => {
        result.current.simulateDeviceFound(mockDevice);
      });

      expect(onDeviceFound).toHaveBeenCalledWith(mockDevice);
    });

    it('should call onDeviceLost when device is lost', async () => {
      const onDeviceLost = jest.fn();
      const { result } = renderHook(() => useDiscovery({ onDeviceLost }));

      await act(async () => {
        result.current.startDiscovery();
      });

      const mockDevice: DiscoveredDevice = {
        id: 'device-1',
        name: 'Test Device',
        host: '192.168.1.100',
        port: 9999,
        platform: 'ios',
        lastSeen: Date.now(),
      };

      act(() => {
        result.current.simulateDeviceFound(mockDevice);
      });

      act(() => {
        result.current.simulateDeviceLost('device-1');
      });

      expect(onDeviceLost).toHaveBeenCalledWith('device-1');
    });
  });
});
