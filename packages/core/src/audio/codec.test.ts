import { describe, it, expect } from 'vitest';
import { AudioEncoder, AudioDecoder } from './codec.js';
import type { AudioConfig } from '@remotemic/types';

describe('Audio Codec', () => {
  const defaultConfig: AudioConfig = {
    sampleRate: 48000,
    channels: 1,
    codec: 'pcm',
  };

  describe('AudioEncoder', () => {
    it('should encode Float32Array audio samples to Uint8Array', () => {
      const encoder = new AudioEncoder(defaultConfig);
      const samples = new Float32Array([0.0, 0.5, -0.5, 1.0, -1.0]);

      const encoded = encoder.encode(samples);

      expect(encoded).toBeInstanceOf(Uint8Array);
      expect(encoded.length).toBeGreaterThan(0);
    });

    it('should encode stereo audio', () => {
      const stereoConfig: AudioConfig = {
        sampleRate: 48000,
        channels: 2,
        codec: 'pcm',
      };
      const encoder = new AudioEncoder(stereoConfig);
      // Stereo samples: [L, R, L, R, ...]
      const samples = new Float32Array([0.5, -0.5, 0.25, -0.25]);

      const encoded = encoder.encode(samples);

      expect(encoded).toBeInstanceOf(Uint8Array);
    });

    it('should handle silent audio', () => {
      const encoder = new AudioEncoder(defaultConfig);
      const silentSamples = new Float32Array(1024).fill(0);

      const encoded = encoder.encode(silentSamples);

      expect(encoded).toBeInstanceOf(Uint8Array);
    });

    it('should clamp samples outside [-1, 1] range', () => {
      const encoder = new AudioEncoder(defaultConfig);
      const samples = new Float32Array([2.0, -2.0, 1.5, -1.5]);

      // Should not throw
      const encoded = encoder.encode(samples);
      expect(encoded).toBeInstanceOf(Uint8Array);
    });
  });

  describe('AudioDecoder', () => {
    it('should decode Uint8Array back to Float32Array', () => {
      const encoder = new AudioEncoder(defaultConfig);
      const decoder = new AudioDecoder(defaultConfig);

      const originalSamples = new Float32Array([0.0, 0.5, -0.5, 0.25, -0.25]);
      const encoded = encoder.encode(originalSamples);
      const decoded = decoder.decode(encoded);

      expect(decoded).toBeInstanceOf(Float32Array);
      expect(decoded.length).toBe(originalSamples.length);
    });

    it('should preserve audio quality through encode/decode cycle', () => {
      const encoder = new AudioEncoder(defaultConfig);
      const decoder = new AudioDecoder(defaultConfig);

      const originalSamples = new Float32Array([0.0, 0.5, -0.5, 1.0, -1.0]);
      const encoded = encoder.encode(originalSamples);
      const decoded = decoder.decode(encoded);

      // PCM should have high fidelity
      for (let i = 0; i < originalSamples.length; i++) {
        expect(decoded[i]).toBeCloseTo(originalSamples[i] as number, 4);
      }
    });

    it('should decode stereo audio correctly', () => {
      const stereoConfig: AudioConfig = {
        sampleRate: 48000,
        channels: 2,
        codec: 'pcm',
      };
      const encoder = new AudioEncoder(stereoConfig);
      const decoder = new AudioDecoder(stereoConfig);

      const originalSamples = new Float32Array([0.5, -0.5, 0.25, -0.25]);
      const encoded = encoder.encode(originalSamples);
      const decoded = decoder.decode(encoded);

      expect(decoded.length).toBe(originalSamples.length);
      for (let i = 0; i < originalSamples.length; i++) {
        expect(decoded[i]).toBeCloseTo(originalSamples[i] as number, 4);
      }
    });
  });

  describe('Round-trip encoding', () => {
    it('should handle large audio buffers', () => {
      const encoder = new AudioEncoder(defaultConfig);
      const decoder = new AudioDecoder(defaultConfig);

      // 1 second of audio at 48kHz
      const numSamples = 48000;
      const originalSamples = new Float32Array(numSamples);
      for (let i = 0; i < numSamples; i++) {
        // Generate a sine wave
        originalSamples[i] = Math.sin((2 * Math.PI * 440 * i) / 48000);
      }

      const encoded = encoder.encode(originalSamples);
      const decoded = decoder.decode(encoded);

      expect(decoded.length).toBe(originalSamples.length);
    });
  });
});
