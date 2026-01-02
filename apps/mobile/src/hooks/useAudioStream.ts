import { useState, useCallback, useEffect, useRef } from 'react';
import { Audio } from 'expo-av';

export interface AudioStreamChunk {
  data: Float32Array;
  timestamp: number;
  sequenceNumber: number;
}

export interface AudioStreamConfig {
  sampleRate: number;
  channels: number;
  chunkSize: number;
  bitDepth: number;
}

export interface AudioStreamStats {
  chunksSent: number;
  bytesSent: number;
  startTime: number | null;
  duration: number;
}

export interface UseAudioStreamOptions {
  sampleRate?: number;
  channels?: number;
  chunkSize?: number;
  bitDepth?: number;
  onChunk?: (chunk: AudioStreamChunk) => void;
  onError?: (error: Error) => void;
}

export interface UseAudioStreamReturn {
  isStreaming: boolean;
  config: AudioStreamConfig;
  stats: AudioStreamStats;
  error: Error | null;
  startStream: () => Promise<void>;
  stopStream: () => Promise<void>;
  // Test helpers
  simulateChunk: (chunk: AudioStreamChunk) => void;
  simulateError: (error: Error) => void;
}

const DEFAULT_CONFIG: AudioStreamConfig = {
  sampleRate: 48000,
  channels: 1,
  chunkSize: 1024,
  bitDepth: 16,
};

export function useAudioStream(
  options: UseAudioStreamOptions = {}
): UseAudioStreamReturn {
  const config: AudioStreamConfig = {
    sampleRate: options.sampleRate ?? DEFAULT_CONFIG.sampleRate,
    channels: options.channels ?? DEFAULT_CONFIG.channels,
    chunkSize: options.chunkSize ?? DEFAULT_CONFIG.chunkSize,
    bitDepth: options.bitDepth ?? DEFAULT_CONFIG.bitDepth,
  };

  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [stats, setStats] = useState<AudioStreamStats>({
    chunksSent: 0,
    bytesSent: 0,
    startTime: null,
    duration: 0,
  });

  const recordingRef = useRef<Audio.Recording | null>(null);
  const onChunkRef = useRef(options.onChunk);
  const onErrorRef = useRef(options.onError);

  // Update callback refs when they change
  useEffect(() => {
    onChunkRef.current = options.onChunk;
    onErrorRef.current = options.onError;
  }, [options.onChunk, options.onError]);

  const startStream = useCallback(async () => {
    try {
      setError(null);

      // Check and request permissions
      const { status } = await Audio.getPermissionsAsync();
      if (status !== 'granted') {
        const { status: newStatus } = await Audio.requestPermissionsAsync();
        if (newStatus !== 'granted') {
          throw new Error('Microphone permission denied');
        }
      }

      // Configure audio mode
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });

      // Create and start recording
      const recording = new Audio.Recording();
      await recording.prepareToRecordAsync(Audio.RecordingOptionsPresets.HIGH_QUALITY);
      await recording.startAsync();

      recordingRef.current = recording;
      setIsStreaming(true);
      setStats((prev) => ({
        ...prev,
        startTime: Date.now(),
        chunksSent: 0,
        bytesSent: 0,
      }));
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Failed to start stream');
      setError(error);
      if (onErrorRef.current) {
        onErrorRef.current(error);
      }
    }
  }, []);

  const stopStream = useCallback(async () => {
    try {
      if (recordingRef.current) {
        await recordingRef.current.stopAndUnloadAsync();
        recordingRef.current = null;
      }
      setIsStreaming(false);
      setStats((prev) => ({
        ...prev,
        duration: prev.startTime ? Date.now() - prev.startTime : 0,
      }));
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Failed to stop stream');
      setError(error);
      if (onErrorRef.current) {
        onErrorRef.current(error);
      }
    }
  }, []);

  // Test helper: simulate receiving a chunk
  const simulateChunk = useCallback((chunk: AudioStreamChunk) => {
    if (onChunkRef.current) {
      onChunkRef.current(chunk);
    }
    setStats((prev) => ({
      ...prev,
      chunksSent: prev.chunksSent + 1,
      bytesSent: prev.bytesSent + chunk.data.byteLength,
    }));
  }, []);

  // Test helper: simulate an error
  const simulateError = useCallback((error: Error) => {
    setError(error);
    if (onErrorRef.current) {
      onErrorRef.current(error);
    }
  }, []);

  return {
    isStreaming,
    config,
    stats,
    error,
    startStream,
    stopStream,
    simulateChunk,
    simulateError,
  };
}
