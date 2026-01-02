import { useState, useCallback, useEffect, useRef } from 'react';
import Zeroconf from 'react-native-zeroconf';
import { Platform } from 'react-native';

export type DevicePlatform = 'ios' | 'android' | 'macos' | 'windows' | 'linux';

export interface DiscoveredDevice {
  id: string;
  name: string;
  host: string;
  port: number;
  platform: DevicePlatform;
  lastSeen: number;
}

export interface AnnounceOptions {
  name: string;
  port: number;
}

export interface UseDiscoveryOptions {
  onDeviceFound?: (device: DiscoveredDevice) => void;
  onDeviceLost?: (deviceId: string) => void;
  onError?: (error: Error) => void;
}

export interface UseDiscoveryReturn {
  devices: DiscoveredDevice[];
  isScanning: boolean;
  isAnnouncing: boolean;
  error: Error | null;
  startDiscovery: () => void;
  stopDiscovery: () => void;
  startAnnounce: (options: AnnounceOptions) => Promise<void>;
  stopAnnounce: () => void;
  // Test helpers
  simulateDeviceFound: (device: DiscoveredDevice) => void;
  simulateDeviceLost: (deviceId: string) => void;
}

const SERVICE_TYPE = '_remotemic._tcp.';
const DOMAIN = 'local.';

export function useDiscovery(
  options: UseDiscoveryOptions = {}
): UseDiscoveryReturn {
  const [devices, setDevices] = useState<DiscoveredDevice[]>([]);
  const [isScanning, setIsScanning] = useState(false);
  const [isAnnouncing, setIsAnnouncing] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const zeroconfRef = useRef<Zeroconf | null>(null);
  const onDeviceFoundRef = useRef(options.onDeviceFound);
  const onDeviceLostRef = useRef(options.onDeviceLost);
  const onErrorRef = useRef(options.onError);

  // Update callback refs when they change
  useEffect(() => {
    onDeviceFoundRef.current = options.onDeviceFound;
    onDeviceLostRef.current = options.onDeviceLost;
    onErrorRef.current = options.onError;
  }, [options.onDeviceFound, options.onDeviceLost, options.onError]);

  // Initialize Zeroconf
  useEffect(() => {
    try {
      zeroconfRef.current = new Zeroconf();
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Failed to initialize Zeroconf');
      setError(error);
      if (onErrorRef.current) {
        onErrorRef.current(error);
      }
    }

    return () => {
      if (zeroconfRef.current) {
        zeroconfRef.current.stop();
      }
    };
  }, []);

  const startDiscovery = useCallback(() => {
    try {
      if (zeroconfRef.current) {
        zeroconfRef.current.scan(SERVICE_TYPE, 'tcp', DOMAIN);
        setIsScanning(true);
      }
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Failed to start discovery');
      setError(error);
      if (onErrorRef.current) {
        onErrorRef.current(error);
      }
    }
  }, []);

  const stopDiscovery = useCallback(() => {
    try {
      if (zeroconfRef.current) {
        zeroconfRef.current.stop();
        setIsScanning(false);
      }
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Failed to stop discovery');
      setError(error);
      if (onErrorRef.current) {
        onErrorRef.current(error);
      }
    }
  }, []);

  const startAnnounce = useCallback(async (announceOptions: AnnounceOptions) => {
    try {
      if (zeroconfRef.current) {
        const txtRecord = {
          platform: Platform.OS,
          version: '1.0.0',
        };

        zeroconfRef.current.publishService(
          SERVICE_TYPE,
          'tcp',
          DOMAIN,
          announceOptions.name,
          announceOptions.port,
          txtRecord
        );
        setIsAnnouncing(true);
      }
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Failed to start announcing');
      setError(error);
      if (onErrorRef.current) {
        onErrorRef.current(error);
      }
    }
  }, []);

  const stopAnnounce = useCallback(() => {
    try {
      if (zeroconfRef.current) {
        zeroconfRef.current.unpublishService('RemoteMic');
        setIsAnnouncing(false);
      }
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Failed to stop announcing');
      setError(error);
      if (onErrorRef.current) {
        onErrorRef.current(error);
      }
    }
  }, []);

  // Test helper: simulate device found
  const simulateDeviceFound = useCallback((device: DiscoveredDevice) => {
    setDevices((prev) => {
      const existing = prev.find((d) => d.id === device.id);
      if (existing) {
        return prev.map((d) => (d.id === device.id ? device : d));
      }
      return [...prev, device];
    });

    if (onDeviceFoundRef.current) {
      onDeviceFoundRef.current(device);
    }
  }, []);

  // Test helper: simulate device lost
  const simulateDeviceLost = useCallback((deviceId: string) => {
    setDevices((prev) => prev.filter((d) => d.id !== deviceId));

    if (onDeviceLostRef.current) {
      onDeviceLostRef.current(deviceId);
    }
  }, []);

  return {
    devices,
    isScanning,
    isAnnouncing,
    error,
    startDiscovery,
    stopDiscovery,
    startAnnounce,
    stopAnnounce,
    simulateDeviceFound,
    simulateDeviceLost,
  };
}
