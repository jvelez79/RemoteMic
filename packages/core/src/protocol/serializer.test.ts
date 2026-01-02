import { describe, it, expect } from 'vitest';
import { serialize, deserialize } from './serializer.js';
import type {
  DiscoverMessage,
  AnnounceMessage,
  ConnectRequestMessage,
  ConnectAcceptMessage,
  AudioDataMessage,
  Device,
  AudioConfig,
} from '@remotemic/types';

describe('Protocol Serializer', () => {
  describe('DISCOVER message', () => {
    it('should serialize and deserialize DISCOVER message', () => {
      const message: DiscoverMessage = {
        type: 'DISCOVER',
        deviceId: 'device-123',
        deviceName: 'Test Phone',
        deviceType: 'mobile',
      };

      const serialized = serialize(message);
      expect(serialized).toBeInstanceOf(Uint8Array);

      const deserialized = deserialize(serialized);
      expect(deserialized).toEqual(message);
    });

    it('should handle special characters in device name', () => {
      const message: DiscoverMessage = {
        type: 'DISCOVER',
        deviceId: 'device-123',
        deviceName: 'Test Phone 日本語 🎤',
        deviceType: 'desktop',
      };

      const serialized = serialize(message);
      const deserialized = deserialize(serialized);
      expect(deserialized).toEqual(message);
    });
  });

  describe('ANNOUNCE message', () => {
    it('should serialize and deserialize ANNOUNCE message', () => {
      const device: Device = {
        id: 'device-456',
        name: 'My Desktop',
        type: 'desktop',
        capabilities: {
          maxSampleRate: 48000,
          maxChannels: 2,
          supportedCodecs: ['opus', 'pcm'],
        },
        address: '192.168.1.100',
        port: 8080,
      };

      const message: AnnounceMessage = {
        type: 'ANNOUNCE',
        device,
      };

      const serialized = serialize(message);
      expect(serialized).toBeInstanceOf(Uint8Array);

      const deserialized = deserialize(serialized);
      expect(deserialized).toEqual(message);
    });
  });

  describe('CONNECT_REQUEST message', () => {
    it('should serialize and deserialize CONNECT_REQUEST message', () => {
      const audioConfig: AudioConfig = {
        sampleRate: 48000,
        channels: 1,
        codec: 'opus',
        bitrate: 128000,
      };

      const message: ConnectRequestMessage = {
        type: 'CONNECT_REQUEST',
        fromDeviceId: 'device-1',
        toDeviceId: 'device-2',
        pairingCode: '123456',
        audioConfig,
      };

      const serialized = serialize(message);
      expect(serialized).toBeInstanceOf(Uint8Array);

      const deserialized = deserialize(serialized);
      expect(deserialized).toEqual(message);
    });
  });

  describe('CONNECT_ACCEPT message', () => {
    it('should serialize and deserialize CONNECT_ACCEPT message', () => {
      const audioConfig: AudioConfig = {
        sampleRate: 48000,
        channels: 1,
        codec: 'opus',
      };

      const message: ConnectAcceptMessage = {
        type: 'CONNECT_ACCEPT',
        fromDeviceId: 'device-2',
        toDeviceId: 'device-1',
        sessionKey: 'base64encodedkey==',
        audioConfig,
      };

      const serialized = serialize(message);
      expect(serialized).toBeInstanceOf(Uint8Array);

      const deserialized = deserialize(serialized);
      expect(deserialized).toEqual(message);
    });
  });

  describe('AUDIO_DATA message', () => {
    it('should serialize and deserialize AUDIO_DATA message', () => {
      const audioData = new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8]);

      const message: AudioDataMessage = {
        type: 'AUDIO_DATA',
        sequenceNumber: 12345,
        timestamp: Date.now(),
        data: audioData,
      };

      const serialized = serialize(message);
      expect(serialized).toBeInstanceOf(Uint8Array);

      const deserialized = deserialize(serialized) as AudioDataMessage;
      expect(deserialized.type).toBe('AUDIO_DATA');
      expect(deserialized.sequenceNumber).toBe(message.sequenceNumber);
      expect(deserialized.timestamp).toBe(message.timestamp);
      expect(deserialized.data).toEqual(audioData);
    });

    it('should handle large audio data', () => {
      const largeAudioData = new Uint8Array(4096);
      for (let i = 0; i < largeAudioData.length; i++) {
        largeAudioData[i] = i % 256;
      }

      const message: AudioDataMessage = {
        type: 'AUDIO_DATA',
        sequenceNumber: 99999,
        timestamp: Date.now(),
        data: largeAudioData,
      };

      const serialized = serialize(message);
      const deserialized = deserialize(serialized) as AudioDataMessage;
      expect(deserialized.data).toEqual(largeAudioData);
    });
  });

  describe('error handling', () => {
    it('should throw on invalid message type', () => {
      const invalidData = new Uint8Array([255, 0, 0, 0]);
      expect(() => deserialize(invalidData)).toThrow();
    });

    it('should throw on truncated message', () => {
      const truncatedData = new Uint8Array([0]);
      expect(() => deserialize(truncatedData)).toThrow();
    });
  });
});
