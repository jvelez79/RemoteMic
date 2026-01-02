import { renderHook, waitFor, act } from '@testing-library/react-native';
import { useMicrophoneSelector, MicrophoneDevice } from '../useMicrophoneSelector';

describe('useMicrophoneSelector', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Device listing', () => {
    it('should return a list of available microphones', async () => {
      const { result } = renderHook(() => useMicrophoneSelector());

      await waitFor(() => {
        expect(result.current.devices.length).toBeGreaterThan(0);
      });
    });

    it('should have a default device selected', async () => {
      const { result } = renderHook(() => useMicrophoneSelector());

      await waitFor(() => {
        expect(result.current.selectedDevice).toBeDefined();
      });
    });

    it('should have at least the built-in microphone', async () => {
      const { result } = renderHook(() => useMicrophoneSelector());

      await waitFor(() => {
        const builtIn = result.current.devices.find(
          (d) => d.type === 'built-in'
        );
        expect(builtIn).toBeDefined();
      });
    });

    it('should stop loading after devices are fetched', async () => {
      const { result } = renderHook(() => useMicrophoneSelector());

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });
    });
  });

  describe('Device selection', () => {
    it('should allow selecting a different device', async () => {
      const { result } = renderHook(() => useMicrophoneSelector());

      await waitFor(() => {
        expect(result.current.devices.length).toBeGreaterThan(0);
      });

      const firstDevice = result.current.devices[0];

      act(() => {
        result.current.selectDevice(firstDevice.id);
      });

      expect(result.current.selectedDevice?.id).toBe(firstDevice.id);
    });
  });

  describe('Device change callback', () => {
    it('should call onDeviceChange when device is selected', async () => {
      const onDeviceChange = jest.fn();
      const { result } = renderHook(() =>
        useMicrophoneSelector({ onDeviceChange })
      );

      await waitFor(() => {
        expect(result.current.devices.length).toBeGreaterThan(0);
      });

      const firstDevice = result.current.devices[0];

      act(() => {
        result.current.selectDevice(firstDevice.id);
      });

      expect(onDeviceChange).toHaveBeenCalledWith(firstDevice);
    });
  });

  describe('Refresh devices', () => {
    it('should refresh the device list when refreshDevices is called', async () => {
      const { result } = renderHook(() => useMicrophoneSelector());

      await waitFor(() => {
        expect(result.current.devices.length).toBeGreaterThan(0);
      });

      act(() => {
        result.current.refreshDevices();
      });

      // After refresh, devices should still be available
      expect(result.current.devices.length).toBeGreaterThan(0);
    });
  });
});
