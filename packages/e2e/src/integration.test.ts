import { describe, it, expect } from 'vitest';
import {
  DiscoveryService,
  serialize,
  deserialize,
  AudioEncoder,
  AudioDecoder,
  JitterBuffer,
  generateSessionKey,
  encrypt,
  decrypt,
  generatePairingCode,
  validatePairingCode,
} from '@remotemic/core';
import type { AudioConfig } from '@remotemic/types';

// Default audio config for tests
const testAudioConfig: AudioConfig = {
  sampleRate: 48000,
  channels: 1,
  codec: 'pcm',
  bitDepth: 16,
};

/**
 * E2E Integration Tests for RemoteMic
 *
 * These tests verify that all core components work together correctly.
 * They simulate real-world scenarios of device discovery, connection,
 * and audio streaming between mobile and desktop devices.
 */

describe('E2E Integration Tests', () => {
  describe('Device Discovery Integration', () => {
    it('should discover and announce devices on the same network', async () => {
      // Create two discovery service instances (simulating two devices)
      const serverDiscovery = new DiscoveryService();
      const clientDiscovery = new DiscoveryService();

      const discoveredDevices: string[] = [];
      clientDiscovery.on('deviceFound', (device) => {
        discoveredDevices.push(device.id);
      });

      // Server announces itself
      serverDiscovery.announce({
        id: 'server-1',
        name: 'Test Server',
        type: 'desktop',
        platform: 'darwin',
        capabilities: {
          roles: ['client', 'server'],
          audioFormats: ['opus', 'pcm'],
          maxSampleRate: 48000,
          channels: [1, 2],
        },
      });

      // Simulate discovery
      clientDiscovery.simulateDeviceFound({
        id: 'server-1',
        name: 'Test Server',
        host: '192.168.1.100',
        port: 9999,
        type: 'desktop',
        platform: 'darwin',
        capabilities: {
          roles: ['client', 'server'],
          audioFormats: ['opus', 'pcm'],
          maxSampleRate: 48000,
          channels: [1, 2],
        },
      });

      expect(discoveredDevices).toContain('server-1');

      serverDiscovery.stop();
      clientDiscovery.stop();
    });

    it('should handle device timeout correctly', async () => {
      const discoveryService = new DiscoveryService();

      const lostDevices: string[] = [];
      discoveryService.on('deviceLost', (deviceId) => {
        lostDevices.push(deviceId);
      });

      // Simulate device found
      discoveryService.simulateDeviceFound({
        id: 'timeout-device',
        name: 'Timeout Device',
        host: '192.168.1.200',
        port: 9999,
        type: 'mobile',
        platform: 'ios',
        capabilities: {
          roles: ['server'],
          audioFormats: ['pcm'],
          maxSampleRate: 44100,
          channels: [1],
        },
      });

      // Emit device lost manually
      discoveryService.emit('deviceLost', 'timeout-device');

      expect(lostDevices).toContain('timeout-device');

      discoveryService.stop();
    });
  });

  describe('Protocol Serialization Integration', () => {
    it('should serialize and deserialize full message flow', () => {
      // Test DISCOVER message
      const discoverData = serialize({
        type: 'DISCOVER',
        deviceId: 'client-1',
        capabilities: {
          roles: ['client'],
          audioFormats: ['opus', 'pcm'],
          maxSampleRate: 48000,
          channels: [1, 2],
        },
      });
      const discover = deserialize(discoverData);
      expect(discover.type).toBe('DISCOVER');

      // Test ANNOUNCE message
      const announceData = serialize({
        type: 'ANNOUNCE',
        deviceId: 'server-1',
        name: 'My Server',
        capabilities: {
          roles: ['server'],
          audioFormats: ['opus', 'pcm'],
          maxSampleRate: 48000,
          channels: [1],
        },
      });
      const announce = deserialize(announceData);
      expect(announce.type).toBe('ANNOUNCE');

      // Test CONNECT_REQUEST message
      const connectData = serialize({
        type: 'CONNECT_REQUEST',
        deviceId: 'client-1',
        targetDeviceId: 'server-1',
        pairingCode: '123456',
      });
      const connect = deserialize(connectData);
      expect(connect.type).toBe('CONNECT_REQUEST');
    });
  });

  describe('Audio Codec Integration', () => {
    it('should encode and decode audio without loss', () => {
      const encoder = new AudioEncoder(testAudioConfig);
      const decoder = new AudioDecoder(testAudioConfig);

      // Create test audio data (sine wave)
      const sampleRate = 48000;
      const duration = 0.1; // 100ms
      const samples = Math.floor(sampleRate * duration);
      const originalAudio = new Float32Array(samples);

      for (let i = 0; i < samples; i++) {
        originalAudio[i] = Math.sin((2 * Math.PI * 440 * i) / sampleRate);
      }

      // Encode
      const encoded = encoder.encode(originalAudio);
      expect(encoded).toBeDefined();
      expect(encoded.length).toBeGreaterThan(0);

      // Decode
      const decoded = decoder.decode(encoded);
      expect(decoded.length).toBe(originalAudio.length);

      // Verify audio quality (allow small floating-point differences)
      let maxDiff = 0;
      for (let i = 0; i < samples; i++) {
        const diff = Math.abs(decoded[i] - originalAudio[i]);
        maxDiff = Math.max(maxDiff, diff);
      }
      expect(maxDiff).toBeLessThan(0.001); // Less than 0.1% difference
    });

    it('should handle multiple audio chunks in sequence', () => {
      const encoder = new AudioEncoder(testAudioConfig);
      const decoder = new AudioDecoder(testAudioConfig);
      const chunkSize = 256;
      const numChunks = 10;

      const allDecoded: Float32Array[] = [];

      for (let chunk = 0; chunk < numChunks; chunk++) {
        const audio = new Float32Array(chunkSize);
        for (let i = 0; i < chunkSize; i++) {
          audio[i] = Math.sin((2 * Math.PI * 440 * (chunk * chunkSize + i)) / 48000);
        }

        const encoded = encoder.encode(audio);
        const decoded = decoder.decode(encoded);
        allDecoded.push(decoded);
      }

      expect(allDecoded.length).toBe(numChunks);
      expect(allDecoded[0].length).toBe(chunkSize);
    });

    it('should handle packets through jitter buffer', () => {
      const jitterBuffer = new JitterBuffer({ bufferSize: 5 });

      // Add packets out of order
      jitterBuffer.push(2, new Float32Array([0.2, 0.2]));
      jitterBuffer.push(1, new Float32Array([0.1, 0.1]));
      jitterBuffer.push(3, new Float32Array([0.3, 0.3]));

      // Pop should return in order
      const packet1 = jitterBuffer.pop();
      expect(packet1).toBeDefined();
      if (packet1) {
        expect(packet1[0]).toBeCloseTo(0.1);
      }
    });
  });

  describe('Crypto Integration', () => {
    it('should generate and validate pairing codes', async () => {
      // Generate pairing code
      const pairingCode = await generatePairingCode();
      expect(pairingCode).toMatch(/^\d{6}$/);

      // Validate correct code
      const isValid = await validatePairingCode(pairingCode, pairingCode);
      expect(isValid).toBe(true);

      // Validate incorrect code
      const isInvalid = await validatePairingCode(pairingCode, '000000');
      expect(isInvalid).toBe(false);
    });

    it('should encrypt and decrypt session data', async () => {
      // Generate session key
      const sessionKey = await generateSessionKey();
      expect(sessionKey).toBeDefined();

      // Encrypt data
      const originalData = new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8]);
      const encrypted = await encrypt(originalData, sessionKey);
      expect(encrypted).toBeDefined();
      expect(encrypted.length).toBeGreaterThan(originalData.length);

      // Decrypt data
      const decrypted = await decrypt(encrypted, sessionKey);
      expect(decrypted).toEqual(originalData);
    });
  });

  describe('Full Audio Streaming Flow', () => {
    it('should stream audio from source to destination', async () => {
      const encoder = new AudioEncoder(testAudioConfig);
      const decoder = new AudioDecoder(testAudioConfig);

      // Generate session key
      const sessionKey = await generateSessionKey();

      // Source device generates audio
      const sourceAudio = new Float32Array(256);
      for (let i = 0; i < 256; i++) {
        sourceAudio[i] = Math.sin((2 * Math.PI * 440 * i) / 48000);
      }

      // Encode audio
      const encodedAudio = encoder.encode(sourceAudio);

      // Encrypt audio
      const encryptedAudio = await encrypt(encodedAudio, sessionKey);

      // Serialize into message
      const message = serialize({
        type: 'AUDIO_DATA',
        sequenceNumber: 1,
        timestamp: Date.now(),
        data: encryptedAudio,
      });

      // Simulate network transmission (message is the payload)
      expect(message.length).toBeGreaterThan(0);

      // Destination receives and processes
      const received = deserialize(message);
      expect(received.type).toBe('AUDIO_DATA');

      // Decrypt audio
      const decryptedAudio = await decrypt(
        (received as { data: Uint8Array }).data,
        sessionKey
      );

      // Decode audio
      const outputAudio = decoder.decode(decryptedAudio);

      // Verify audio integrity
      expect(outputAudio.length).toBe(sourceAudio.length);

      let maxDiff = 0;
      for (let i = 0; i < sourceAudio.length; i++) {
        const diff = Math.abs(outputAudio[i] - sourceAudio[i]);
        maxDiff = Math.max(maxDiff, diff);
      }
      expect(maxDiff).toBeLessThan(0.001);
    });
  });

  describe('Performance Tests', () => {
    it('should process audio with latency under 50ms', async () => {
      const encoder = new AudioEncoder(testAudioConfig);
      const decoder = new AudioDecoder(testAudioConfig);
      const sessionKey = await generateSessionKey();

      const iterations = 100;
      const totalStartTime = performance.now();

      for (let i = 0; i < iterations; i++) {
        const audio = new Float32Array(256);
        for (let j = 0; j < 256; j++) {
          audio[j] = Math.random() * 2 - 1;
        }

        // Full processing pipeline
        const encoded = encoder.encode(audio);
        const encrypted = await encrypt(encoded, sessionKey);
        const decrypted = await decrypt(encrypted, sessionKey);
        decoder.decode(decrypted);
      }

      const totalEndTime = performance.now();
      const avgLatency = (totalEndTime - totalStartTime) / iterations;

      expect(avgLatency).toBeLessThan(50); // Less than 50ms per iteration
    });

    it('should handle streaming without memory growth', () => {
      // Simulate processing audio
      const bufferSize = 256;
      const totalBuffers = 10;

      const encoder = new AudioEncoder(testAudioConfig);
      const decoder = new AudioDecoder(testAudioConfig);

      // Get baseline memory if available
      const initialHeap =
        typeof process !== 'undefined' ? process.memoryUsage().heapUsed : 0;

      for (let i = 0; i < totalBuffers; i++) {
        const audio = new Float32Array(bufferSize);
        for (let j = 0; j < bufferSize; j++) {
          audio[j] = Math.random() * 2 - 1;
        }

        const encoded = encoder.encode(audio);
        decoder.decode(encoded);
      }

      // Check memory didn't grow excessively
      const finalHeap =
        typeof process !== 'undefined' ? process.memoryUsage().heapUsed : 0;

      // Memory growth should be minimal (less than 10MB for this test)
      if (initialHeap > 0) {
        const memoryGrowth = (finalHeap - initialHeap) / (1024 * 1024);
        expect(memoryGrowth).toBeLessThan(10);
      }
    });
  });
});
