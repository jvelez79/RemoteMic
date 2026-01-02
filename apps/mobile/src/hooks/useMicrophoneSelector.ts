import { useState, useCallback, useEffect, useRef } from 'react';
import { Platform } from 'react-native';

export type MicrophoneType = 'built-in' | 'wired-headset' | 'bluetooth' | 'usb';

export interface MicrophoneDevice {
  id: string;
  name: string;
  type: MicrophoneType;
  isDefault: boolean;
}

export interface UseMicrophoneSelectorOptions {
  onDeviceChange?: (device: MicrophoneDevice) => void;
}

export interface UseMicrophoneSelectorReturn {
  devices: MicrophoneDevice[];
  selectedDevice: MicrophoneDevice | null;
  selectDevice: (deviceId: string) => void;
  refreshDevices: () => void;
  isLoading: boolean;
}

// Default built-in microphone for mobile devices
const getDefaultDevices = (): MicrophoneDevice[] => {
  const platform = Platform.OS;

  return [
    {
      id: 'built-in-mic',
      name: platform === 'ios' ? 'iPhone Microphone' : 'Built-in Microphone',
      type: 'built-in',
      isDefault: true,
    },
  ];
};

export function useMicrophoneSelector(
  options: UseMicrophoneSelectorOptions = {}
): UseMicrophoneSelectorReturn {
  const [devices, setDevices] = useState<MicrophoneDevice[]>([]);
  const [selectedDevice, setSelectedDevice] = useState<MicrophoneDevice | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const onDeviceChangeRef = useRef(options.onDeviceChange);

  // Update callback ref when it changes
  useEffect(() => {
    onDeviceChangeRef.current = options.onDeviceChange;
  }, [options.onDeviceChange]);

  const refreshDevices = useCallback(() => {
    setIsLoading(true);

    // In React Native/Expo, direct audio device enumeration is limited
    // We provide the default built-in microphone
    // Additional devices would be detected through audio routing changes
    const availableDevices = getDefaultDevices();

    setDevices(availableDevices);

    // Select the default device if none selected
    if (!selectedDevice) {
      const defaultDevice = availableDevices.find((d) => d.isDefault) || availableDevices[0];
      if (defaultDevice) {
        setSelectedDevice(defaultDevice);
      }
    }

    setIsLoading(false);
  }, [selectedDevice]);

  // Initialize devices on mount
  useEffect(() => {
    refreshDevices();
  }, []);

  const selectDevice = useCallback((deviceId: string) => {
    const device = devices.find((d) => d.id === deviceId);
    if (device) {
      setSelectedDevice(device);
      if (onDeviceChangeRef.current) {
        onDeviceChangeRef.current(device);
      }
    }
  }, [devices]);

  return {
    devices,
    selectedDevice,
    selectDevice,
    refreshDevices,
    isLoading,
  };
}
