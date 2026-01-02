import type { Device } from '@remotemic/types';

export type DiscoveryState = 'idle' | 'announcing' | 'discovering';

export interface DiscoveryServiceOptions {
  deviceTimeout?: number;
}

type EventMap = {
  deviceFound: Device;
  deviceLost: Device;
  stateChange: DiscoveryState;
  error: Error;
};

type EventHandler<T> = (data: T) => void;

export class DiscoveryService {
  private state: DiscoveryState = 'idle';
  private devices: Map<string, Device> = new Map();
  private deviceTimers: Map<string, ReturnType<typeof setTimeout>> = new Map();
  private eventHandlers: Map<keyof EventMap, Set<EventHandler<unknown>>> = new Map();
  private deviceTimeout: number;
  public announcingDevice: Device | null = null;

  constructor(options: DiscoveryServiceOptions = {}) {
    this.deviceTimeout = options.deviceTimeout ?? 30000;
  }

  get isAnnouncing(): boolean {
    return this.state === 'announcing';
  }

  get isDiscovering(): boolean {
    return this.state === 'discovering';
  }

  on<K extends keyof EventMap>(event: K, handler: EventHandler<EventMap[K]>): void {
    if (!this.eventHandlers.has(event)) {
      this.eventHandlers.set(event, new Set());
    }
    this.eventHandlers.get(event)!.add(handler as EventHandler<unknown>);
  }

  off<K extends keyof EventMap>(event: K, handler: EventHandler<EventMap[K]>): void {
    const handlers = this.eventHandlers.get(event);
    if (handlers) {
      handlers.delete(handler as EventHandler<unknown>);
    }
  }

  private emit<K extends keyof EventMap>(event: K, data: EventMap[K]): void {
    const handlers = this.eventHandlers.get(event);
    if (handlers) {
      handlers.forEach((handler) => handler(data));
    }
  }

  announce(device: Device): void {
    this.announcingDevice = device;
    this.setState('announcing');
    // In a real implementation, this would use mDNS to broadcast the device
  }

  discover(): void {
    this.setState('discovering');
    // In a real implementation, this would use mDNS to listen for devices
  }

  stop(): void {
    this.announcingDevice = null;
    this.setState('idle');
    // Clear all device timers
    for (const timer of this.deviceTimers.values()) {
      clearTimeout(timer);
    }
    this.deviceTimers.clear();
  }

  getDiscoveredDevices(): Device[] {
    return Array.from(this.devices.values());
  }

  // Method for testing - simulates finding a device
  simulateDeviceFound(device: Device): void {
    const existingDevice = this.devices.has(device.id);

    // Clear existing timer if any
    const existingTimer = this.deviceTimers.get(device.id);
    if (existingTimer) {
      clearTimeout(existingTimer);
    }

    // Set up timeout for this device
    const timer = setTimeout(() => {
      this.handleDeviceLost(device.id);
    }, this.deviceTimeout);
    this.deviceTimers.set(device.id, timer);

    // Store the device
    this.devices.set(device.id, device);

    // Only emit deviceFound if it's a new device
    if (!existingDevice) {
      this.emit('deviceFound', device);
    }
  }

  // Method for testing - simulates an error
  simulateError(error: Error): void {
    this.emit('error', error);
  }

  private handleDeviceLost(deviceId: string): void {
    const device = this.devices.get(deviceId);
    if (device) {
      this.devices.delete(deviceId);
      this.deviceTimers.delete(deviceId);
      this.emit('deviceLost', device);
    }
  }

  private setState(newState: DiscoveryState): void {
    if (this.state !== newState) {
      this.state = newState;
      this.emit('stateChange', newState);
    }
  }
}
