import { describe, it, expect, beforeEach } from 'vitest';
import { JitterBuffer } from './jitter-buffer.js';

describe('JitterBuffer', () => {
  let buffer: JitterBuffer;

  beforeEach(() => {
    buffer = new JitterBuffer({ bufferSize: 5 });
  });

  describe('push and pop', () => {
    it('should store and retrieve packets in order', () => {
      buffer.push(1, new Uint8Array([1, 2, 3]));
      buffer.push(2, new Uint8Array([4, 5, 6]));
      buffer.push(3, new Uint8Array([7, 8, 9]));

      const packet1 = buffer.pop();
      expect(packet1).toEqual(new Uint8Array([1, 2, 3]));

      const packet2 = buffer.pop();
      expect(packet2).toEqual(new Uint8Array([4, 5, 6]));

      const packet3 = buffer.pop();
      expect(packet3).toEqual(new Uint8Array([7, 8, 9]));
    });

    it('should reorder out-of-order packets', () => {
      buffer.push(3, new Uint8Array([7, 8, 9]));
      buffer.push(1, new Uint8Array([1, 2, 3]));
      buffer.push(2, new Uint8Array([4, 5, 6]));

      const packet1 = buffer.pop();
      expect(packet1).toEqual(new Uint8Array([1, 2, 3]));

      const packet2 = buffer.pop();
      expect(packet2).toEqual(new Uint8Array([4, 5, 6]));

      const packet3 = buffer.pop();
      expect(packet3).toEqual(new Uint8Array([7, 8, 9]));
    });

    it('should return null when buffer is empty', () => {
      expect(buffer.pop()).toBeNull();
    });

    it('should return null when next packet is not available', () => {
      buffer.push(2, new Uint8Array([4, 5, 6])); // Skip seq 1
      buffer.push(3, new Uint8Array([7, 8, 9]));

      // Sequence 1 is missing, should wait
      expect(buffer.pop()).toBeNull();
    });
  });

  describe('missing packet handling', () => {
    it('should handle missing packets after timeout', async () => {
      const quickBuffer = new JitterBuffer({ bufferSize: 5, maxWaitMs: 10 });

      quickBuffer.push(1, new Uint8Array([1, 2, 3]));
      quickBuffer.push(3, new Uint8Array([7, 8, 9])); // Skip seq 2

      const packet1 = quickBuffer.pop();
      expect(packet1).toEqual(new Uint8Array([1, 2, 3]));

      // First call starts the wait timer
      expect(quickBuffer.pop()).toBeNull();

      // Wait for timeout to expire
      await new Promise((resolve) => setTimeout(resolve, 20));

      // After timeout, should skip missing packet and return next available
      const packet3 = quickBuffer.pop();
      expect(packet3).toEqual(new Uint8Array([7, 8, 9]));
    });
  });

  describe('buffer overflow', () => {
    it('should drop oldest packets when buffer is full', () => {
      const smallBuffer = new JitterBuffer({ bufferSize: 3 });

      smallBuffer.push(1, new Uint8Array([1]));
      smallBuffer.push(2, new Uint8Array([2]));
      smallBuffer.push(3, new Uint8Array([3]));
      smallBuffer.push(4, new Uint8Array([4])); // Should cause overflow

      expect(smallBuffer.size).toBeLessThanOrEqual(3);
    });
  });

  describe('stats', () => {
    it('should track buffer statistics', () => {
      buffer.push(1, new Uint8Array([1, 2, 3]));
      buffer.push(2, new Uint8Array([4, 5, 6]));

      const stats = buffer.getStats();

      expect(stats).toHaveProperty('packetsReceived');
      expect(stats).toHaveProperty('packetsDropped');
      expect(stats).toHaveProperty('packetsReordered');
      expect(stats.packetsReceived).toBe(2);
    });

    it('should count reordered packets', () => {
      buffer.push(3, new Uint8Array([7, 8, 9]));
      buffer.push(1, new Uint8Array([1, 2, 3]));
      buffer.push(2, new Uint8Array([4, 5, 6]));

      const stats = buffer.getStats();
      expect(stats.packetsReordered).toBeGreaterThan(0);
    });
  });

  describe('clear', () => {
    it('should clear all packets from buffer', () => {
      buffer.push(1, new Uint8Array([1, 2, 3]));
      buffer.push(2, new Uint8Array([4, 5, 6]));

      buffer.clear();

      expect(buffer.size).toBe(0);
      expect(buffer.pop()).toBeNull();
    });
  });
});
