import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock os module before importing
vi.mock('os', async (importOriginal) => {
  const actual = await importOriginal<typeof import('os')>();
  return {
    ...actual,
    platform: vi.fn(() => 'darwin'),
  };
});

import { VirtualAudioDriverFactory } from './VirtualAudioDriver';

describe('VirtualAudioDriver', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('VirtualAudioDriverFactory', () => {
    it('should create a driver instance', () => {
      const driver = VirtualAudioDriverFactory.create();
      expect(driver).toBeDefined();
    });

    it('should have isInstalled property', () => {
      const driver = VirtualAudioDriverFactory.create();
      expect(typeof driver.isInstalled).toBe('boolean');
    });

    it('should have isRunning property', () => {
      const driver = VirtualAudioDriverFactory.create();
      expect(typeof driver.isRunning).toBe('boolean');
    });

    it('should have start method', () => {
      const driver = VirtualAudioDriverFactory.create();
      expect(typeof driver.start).toBe('function');
    });

    it('should have stop method', () => {
      const driver = VirtualAudioDriverFactory.create();
      expect(typeof driver.stop).toBe('function');
    });

    it('should have writeAudio method', () => {
      const driver = VirtualAudioDriverFactory.create();
      expect(typeof driver.writeAudio).toBe('function');
    });

    it('should accept custom config', () => {
      const driver = VirtualAudioDriverFactory.create({
        sampleRate: 44100,
        channels: 2,
        bufferSize: 512,
      });
      expect(driver).toBeDefined();
    });
  });

  describe('Driver Lifecycle', () => {
    it('should be not running initially', () => {
      const driver = VirtualAudioDriverFactory.create();
      expect(driver.isRunning).toBe(false);
    });

    it('should stop without error when not running', () => {
      const driver = VirtualAudioDriverFactory.create();
      expect(() => driver.stop()).not.toThrow();
    });

    it('should handle writeAudio when not running', () => {
      const driver = VirtualAudioDriverFactory.create();
      const samples = new Float32Array([0.1, 0.2, 0.3]);
      expect(() => driver.writeAudio(samples)).not.toThrow();
    });
  });
});
