import { renderHook, waitFor, act } from '@testing-library/react-native';
import { useAudioStream, AudioStreamChunk } from '../useAudioStream';
import { Audio } from 'expo-av';

// Mock expo-av
jest.mock('expo-av', () => ({
  Audio: {
    requestPermissionsAsync: jest.fn().mockResolvedValue({
      status: 'granted',
      granted: true,
      canAskAgain: true,
      expires: 'never',
    }),
    getPermissionsAsync: jest.fn().mockResolvedValue({
      status: 'granted',
      granted: true,
      canAskAgain: true,
      expires: 'never',
    }),
    setAudioModeAsync: jest.fn().mockResolvedValue(undefined),
    Recording: jest.fn().mockImplementation(() => ({
      prepareToRecordAsync: jest.fn().mockResolvedValue(undefined),
      startAsync: jest.fn().mockResolvedValue(undefined),
      stopAndUnloadAsync: jest.fn().mockResolvedValue(undefined),
      getStatusAsync: jest.fn().mockResolvedValue({ isRecording: false }),
      setOnRecordingStatusUpdate: jest.fn(),
      getURI: jest.fn().mockReturnValue('file://test.m4a'),
    })),
    RecordingOptionsPresets: {
      HIGH_QUALITY: {
        android: {},
        ios: {},
        web: {},
      },
    },
  },
}));

describe('useAudioStream', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Stream initialization', () => {
    it('should initialize with isStreaming false', () => {
      const { result } = renderHook(() => useAudioStream());
      expect(result.current.isStreaming).toBe(false);
    });

    it('should have default stream configuration', () => {
      const { result } = renderHook(() => useAudioStream());
      expect(result.current.config).toBeDefined();
      expect(result.current.config.sampleRate).toBe(48000);
      expect(result.current.config.channels).toBe(1);
    });
  });

  describe('Stream control', () => {
    it('should start streaming when startStream is called', async () => {
      const { result } = renderHook(() => useAudioStream());

      await act(async () => {
        await result.current.startStream();
      });

      expect(result.current.isStreaming).toBe(true);
    });

    it('should stop streaming when stopStream is called', async () => {
      const { result } = renderHook(() => useAudioStream());

      await act(async () => {
        await result.current.startStream();
      });

      await act(async () => {
        await result.current.stopStream();
      });

      expect(result.current.isStreaming).toBe(false);
    });
  });

  describe('Stream configuration', () => {
    it('should accept custom sample rate', () => {
      const { result } = renderHook(() =>
        useAudioStream({ sampleRate: 44100 })
      );
      expect(result.current.config.sampleRate).toBe(44100);
    });

    it('should accept custom channels', () => {
      const { result } = renderHook(() => useAudioStream({ channels: 2 }));
      expect(result.current.config.channels).toBe(2);
    });

    it('should accept custom chunk size', () => {
      const { result } = renderHook(() => useAudioStream({ chunkSize: 512 }));
      expect(result.current.config.chunkSize).toBe(512);
    });
  });

  describe('Stream callbacks', () => {
    it('should call onChunk when stream emits data', async () => {
      const onChunk = jest.fn();
      const { result } = renderHook(() => useAudioStream({ onChunk }));

      await act(async () => {
        await result.current.startStream();
      });

      // Simulate receiving a chunk
      act(() => {
        result.current.simulateChunk({
          data: new Float32Array([0.1, 0.2, 0.3]),
          timestamp: Date.now(),
          sequenceNumber: 1,
        });
      });

      expect(onChunk).toHaveBeenCalled();
    });

    it('should call onError when an error occurs', async () => {
      const onError = jest.fn();
      const { result } = renderHook(() => useAudioStream({ onError }));

      act(() => {
        result.current.simulateError(new Error('Test error'));
      });

      expect(onError).toHaveBeenCalledWith(expect.any(Error));
    });
  });

  describe('Stream statistics', () => {
    it('should track chunks sent count', async () => {
      const { result } = renderHook(() => useAudioStream());

      await act(async () => {
        await result.current.startStream();
      });

      act(() => {
        result.current.simulateChunk({
          data: new Float32Array([0.1, 0.2]),
          timestamp: Date.now(),
          sequenceNumber: 1,
        });
        result.current.simulateChunk({
          data: new Float32Array([0.3, 0.4]),
          timestamp: Date.now(),
          sequenceNumber: 2,
        });
      });

      expect(result.current.stats.chunksSent).toBe(2);
    });

    it('should track total bytes sent', async () => {
      const { result } = renderHook(() => useAudioStream());

      await act(async () => {
        await result.current.startStream();
      });

      const chunk = new Float32Array([0.1, 0.2, 0.3, 0.4]);
      act(() => {
        result.current.simulateChunk({
          data: chunk,
          timestamp: Date.now(),
          sequenceNumber: 1,
        });
      });

      expect(result.current.stats.bytesSent).toBe(chunk.byteLength);
    });
  });
});
