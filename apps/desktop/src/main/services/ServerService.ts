import { EventEmitter } from 'events';
import mdns from 'multicast-dns';
import { WebSocketServer, WebSocket } from 'ws';
import { networkInterfaces } from 'os';

export class ServerService extends EventEmitter {
  private wss: WebSocketServer | null = null;
  private mdnsServer: ReturnType<typeof mdns> | null = null;
  private clients: Map<string, WebSocket> = new Map();
  private _port: number | null = null;
  private _isAnnouncing = false;
  private _isCapturing = false;
  private announceInterval: ReturnType<typeof setInterval> | null = null;
  private serviceName: string = 'RemoteMic Desktop';

  get isRunning(): boolean {
    return this.wss !== null;
  }

  get port(): number | null {
    return this._port;
  }

  get isAnnouncing(): boolean {
    return this._isAnnouncing;
  }

  get clientCount(): number {
    return this.clients.size;
  }

  get isCapturing(): boolean {
    return this._isCapturing;
  }

  async start(port: number): Promise<void> {
    this._port = port;

    this.wss = new WebSocketServer({ port });

    this.wss.on('connection', (ws, req) => {
      const clientId = `${req.socket.remoteAddress}:${req.socket.remotePort}`;
      this.clients.set(clientId, ws);
      this.emit('clientConnected', clientId);

      ws.on('message', (data: Buffer) => {
        this.emit('message', clientId, data);
      });

      ws.on('close', () => {
        this.clients.delete(clientId);
        this.emit('clientDisconnected', clientId);
      });

      ws.on('error', (error) => {
        this.emit('error', error);
      });
    });
  }

  stop(): void {
    this.stopCapture();
    this.stopAnnounce();

    if (this.wss) {
      this.wss.close();
      this.wss = null;
    }

    this.clients.clear();
    this._port = null;
  }

  startCapture(): void {
    if (this._isCapturing) return;
    this._isCapturing = true;
    // In production, this would hook into system audio capture
    // For now, we'll rely on simulateAudioCapture for testing
  }

  stopCapture(): void {
    this._isCapturing = false;
  }

  startAnnounce(name: string): void {
    if (this._isAnnouncing) return;

    this.serviceName = name;
    this.mdnsServer = mdns();
    this._isAnnouncing = true;

    const announce = () => {
      if (!this.mdnsServer || !this._port) return;

      const ip = this.getLocalIP();
      if (!ip) return;

      this.mdnsServer.respond({
        answers: [
          {
            name: '_remotemic._tcp.local',
            type: 'PTR',
            data: `${this.serviceName}._remotemic._tcp.local`,
          },
          {
            name: `${this.serviceName}._remotemic._tcp.local`,
            type: 'SRV',
            data: {
              port: this._port,
              target: `${this.serviceName}.local`,
              priority: 0,
              weight: 0,
            },
          },
          {
            name: `${this.serviceName}.local`,
            type: 'A',
            data: ip,
          },
          {
            name: `${this.serviceName}._remotemic._tcp.local`,
            type: 'TXT',
            data: `platform=${process.platform}`,
          },
        ],
      });
    };

    // Announce immediately and then every 10 seconds
    announce();
    this.announceInterval = setInterval(announce, 10000);
  }

  stopAnnounce(): void {
    if (this.announceInterval) {
      clearInterval(this.announceInterval);
      this.announceInterval = null;
    }

    if (this.mdnsServer) {
      this.mdnsServer.destroy();
      this.mdnsServer = null;
    }

    this._isAnnouncing = false;
  }

  broadcastAudio(data: Float32Array): void {
    const buffer = Buffer.from(data.buffer);

    for (const ws of this.clients.values()) {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(buffer);
      }
    }
  }

  private getLocalIP(): string | null {
    const interfaces = networkInterfaces();
    for (const name of Object.keys(interfaces)) {
      const iface = interfaces[name];
      if (!iface) continue;

      for (const info of iface) {
        if (info.family === 'IPv4' && !info.internal) {
          return info.address;
        }
      }
    }
    return null;
  }

  private calculateAudioLevel(samples: Float32Array): number {
    let sum = 0;
    for (let i = 0; i < samples.length; i++) {
      sum += samples[i] * samples[i];
    }
    return Math.sqrt(sum / samples.length);
  }

  // Test helpers
  simulateClientConnect(clientId: string): void {
    this.clients.set(clientId, {} as WebSocket);
    this.emit('clientConnected', clientId);
  }

  simulateClientDisconnect(clientId: string): void {
    this.clients.delete(clientId);
    this.emit('clientDisconnected', clientId);
  }

  simulateAudioCapture(data: Float32Array): void {
    const level = this.calculateAudioLevel(data);
    this.emit('audioLevel', level);
    this.broadcastAudio(data);
  }
}
