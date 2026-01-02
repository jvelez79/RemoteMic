import { EventEmitter } from 'events';
import mdns from 'multicast-dns';
import { WebSocket } from 'ws';

export interface DiscoveredDevice {
  id: string;
  name: string;
  host: string;
  port: number;
  platform: string;
}

type ConnectionState = 'disconnected' | 'connecting' | 'connected';

export type VirtualDriverCallback = (audioData: Float32Array) => void;

export class ClientService extends EventEmitter {
  private mdnsClient: ReturnType<typeof mdns> | null = null;
  private ws: WebSocket | null = null;
  private _isDiscovering = false;
  private _connectionState: ConnectionState = 'disconnected';
  private devices: Map<string, DiscoveredDevice> = new Map();
  private virtualDriverCallback: VirtualDriverCallback | null = null;

  get isDiscovering(): boolean {
    return this._isDiscovering;
  }

  get isConnected(): boolean {
    return this._connectionState === 'connected';
  }

  get connectionState(): ConnectionState {
    return this._connectionState;
  }

  startDiscovery(): void {
    if (this._isDiscovering) return;

    this.mdnsClient = mdns();
    this._isDiscovering = true;

    this.mdnsClient.on('response', (response) => {
      // Parse mDNS response for RemoteMic services
      const srvRecord = response.answers.find((a) => a.type === 'SRV');
      const txtRecord = response.answers.find((a) => a.type === 'TXT');
      const aRecord = response.answers.find((a) => a.type === 'A');

      if (srvRecord && aRecord) {
        const device: DiscoveredDevice = {
          id: srvRecord.name,
          name: srvRecord.name.split('.')[0],
          host: aRecord.data as string,
          port: (srvRecord.data as { port: number }).port,
          platform: txtRecord ? String(txtRecord.data) : 'unknown',
        };

        if (!this.devices.has(device.id)) {
          this.devices.set(device.id, device);
          this.emit('deviceFound', device);
        }
      }
    });

    // Query for RemoteMic services
    this.mdnsClient.query({
      questions: [{ name: '_remotemic._tcp.local', type: 'PTR' }],
    });
  }

  stopDiscovery(): void {
    if (this.mdnsClient) {
      this.mdnsClient.destroy();
      this.mdnsClient = null;
    }
    this._isDiscovering = false;
    this.devices.clear();
  }

  async connect(device: DiscoveredDevice): Promise<void> {
    this._connectionState = 'connecting';
    this.emit('stateChange', 'connecting');

    try {
      this.ws = new WebSocket(`ws://${device.host}:${device.port}`);

      this.ws.on('open', () => {
        this._connectionState = 'connected';
        this.emit('stateChange', 'connected');
      });

      this.ws.on('message', (data: Buffer) => {
        // Handle incoming audio data
        const audioData = new Float32Array(data.buffer);
        this.emit('audioData', audioData);

        // Calculate and emit audio level
        const level = this.calculateAudioLevel(audioData);
        this.emit('audioLevel', level);
      });

      this.ws.on('close', () => {
        this._connectionState = 'disconnected';
        this.emit('stateChange', 'disconnected');
      });

      this.ws.on('error', (error) => {
        this.emit('error', error);
        this._connectionState = 'disconnected';
        this.emit('stateChange', 'disconnected');
      });
    } catch (error) {
      this._connectionState = 'disconnected';
      this.emit('stateChange', 'disconnected');
      throw error;
    }
  }

  disconnect(): void {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this._connectionState = 'disconnected';
    this.emit('stateChange', 'disconnected');
  }

  stop(): void {
    this.stopDiscovery();
    this.disconnect();
  }

  private calculateAudioLevel(samples: Float32Array): number {
    let sum = 0;
    for (let i = 0; i < samples.length; i++) {
      sum += samples[i] * samples[i];
    }
    return Math.sqrt(sum / samples.length);
  }

  // Test helpers
  simulateDeviceFound(device: DiscoveredDevice): void {
    this.devices.set(device.id, device);
    this.emit('deviceFound', device);
  }

  simulateAudioData(data: Float32Array): void {
    this.emit('audioData', data);
    const level = this.calculateAudioLevel(data);
    this.emit('audioLevel', level);

    // Route to virtual driver if callback is set
    if (this.virtualDriverCallback) {
      this.virtualDriverCallback(data);
    }
  }

  simulateRawAudioData(buffer: Buffer): void {
    const audioData = new Float32Array(buffer.buffer, buffer.byteOffset, buffer.byteLength / 4);
    this.simulateAudioData(audioData);
  }

  setVirtualDriverCallback(callback: VirtualDriverCallback | null): void {
    this.virtualDriverCallback = callback;
  }
}
