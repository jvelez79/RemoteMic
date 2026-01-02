export interface JitterBufferOptions {
  bufferSize?: number;
  maxWaitMs?: number;
}

export interface JitterBufferStats {
  packetsReceived: number;
  packetsDropped: number;
  packetsReordered: number;
}

interface BufferedPacket {
  sequenceNumber: number;
  data: Uint8Array;
  receivedAt: number;
}

export class JitterBuffer {
  private packets: Map<number, BufferedPacket> = new Map();
  private nextSequence: number = 1;
  private bufferSize: number;
  private maxWaitMs: number;

  // Stats
  private packetsReceived: number = 0;
  private packetsDropped: number = 0;
  private packetsReordered: number = 0;
  private lastReceivedSequence: number = 0;

  private waitingSince: number | null = null;

  constructor(options: JitterBufferOptions = {}) {
    this.bufferSize = options.bufferSize ?? 10;
    this.maxWaitMs = options.maxWaitMs ?? 100;
  }

  get size(): number {
    return this.packets.size;
  }

  push(sequenceNumber: number, data: Uint8Array): void {
    this.packetsReceived++;

    // Check if this packet is out of order
    if (sequenceNumber < this.lastReceivedSequence) {
      this.packetsReordered++;
    }
    this.lastReceivedSequence = sequenceNumber;

    // Handle buffer overflow
    if (this.packets.size >= this.bufferSize) {
      this.dropOldestPacket();
    }

    // Store the packet
    this.packets.set(sequenceNumber, {
      sequenceNumber,
      data,
      receivedAt: Date.now(),
    });
  }

  pop(): Uint8Array | null {
    if (this.packets.size === 0) {
      return null;
    }

    // Try to get the next expected packet
    const packet = this.packets.get(this.nextSequence);

    if (packet) {
      this.packets.delete(this.nextSequence);
      this.nextSequence++;
      this.waitingSince = null;
      return packet.data;
    }

    // Packet is missing - check if we should wait or skip
    if (this.waitingSince === null) {
      this.waitingSince = Date.now();
      return null;
    }

    const waitedMs = Date.now() - this.waitingSince;
    if (waitedMs < this.maxWaitMs) {
      return null;
    }

    // Timeout - skip to next available packet
    this.waitingSince = null;
    this.packetsDropped++;

    // Find the next available sequence number
    const sequences = Array.from(this.packets.keys()).sort((a, b) => a - b);
    if (sequences.length > 0 && sequences[0] !== undefined) {
      const nextAvailable = sequences[0];
      this.nextSequence = nextAvailable;

      const nextPacket = this.packets.get(nextAvailable);
      if (nextPacket) {
        this.packets.delete(nextAvailable);
        this.nextSequence = nextAvailable + 1;
        return nextPacket.data;
      }
    }

    return null;
  }

  getStats(): JitterBufferStats {
    return {
      packetsReceived: this.packetsReceived,
      packetsDropped: this.packetsDropped,
      packetsReordered: this.packetsReordered,
    };
  }

  clear(): void {
    this.packets.clear();
    this.nextSequence = 1;
    this.waitingSince = null;
  }

  private dropOldestPacket(): void {
    const sequences = Array.from(this.packets.keys()).sort((a, b) => a - b);
    if (sequences.length > 0 && sequences[0] !== undefined) {
      this.packets.delete(sequences[0]);
      this.packetsDropped++;
    }
  }
}
