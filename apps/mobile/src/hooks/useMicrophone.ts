import { useState, useCallback, useEffect, useRef } from 'react';
import { Audio } from 'expo-av';

export type MicrophonePermissionStatus = 'unknown' | 'granted' | 'denied';

export interface AudioChunk {
  data: ArrayBuffer;
  timestamp: number;
  sampleRate: number;
}

export interface UseMicrophoneOptions {
  onAudioData?: (chunk: AudioChunk) => void;
  sampleRate?: number;
  channels?: number;
}

export interface UseMicrophoneReturn {
  permissionStatus: MicrophonePermissionStatus;
  isRecording: boolean;
  error: Error | null;
  requestPermission: () => Promise<void>;
  startCapture: () => Promise<void>;
  stopCapture: () => Promise<void>;
}

export function useMicrophone(options: UseMicrophoneOptions = {}): UseMicrophoneReturn {
  const [permissionStatus, setPermissionStatus] = useState<MicrophonePermissionStatus>('unknown');
  const [isRecording, setIsRecording] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const recordingRef = useRef<Audio.Recording | null>(null);
  const onAudioDataRef = useRef(options.onAudioData);

  // Update callback ref when it changes
  useEffect(() => {
    onAudioDataRef.current = options.onAudioData;
  }, [options.onAudioData]);

  // Check permission status on mount
  useEffect(() => {
    const checkPermission = async () => {
      try {
        const { status } = await Audio.getPermissionsAsync();
        if (status === 'granted') {
          setPermissionStatus('granted');
        } else if (status === 'denied') {
          setPermissionStatus('denied');
        } else {
          setPermissionStatus('unknown');
        }
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Failed to check permissions'));
      }
    };
    checkPermission();
  }, []);

  const requestPermission = useCallback(async () => {
    try {
      setError(null);
      const { status } = await Audio.requestPermissionsAsync();
      if (status === 'granted') {
        setPermissionStatus('granted');
      } else {
        setPermissionStatus('denied');
      }
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to request permissions'));
    }
  }, []);

  const startCapture = useCallback(async () => {
    try {
      setError(null);

      if (permissionStatus !== 'granted') {
        setError(new Error('Microphone permission not granted'));
        return;
      }

      // Configure audio mode for recording
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });

      // Create and prepare recording
      const recording = new Audio.Recording();
      await recording.prepareToRecordAsync(Audio.RecordingOptionsPresets.HIGH_QUALITY);

      // Set up status update callback
      recording.setOnRecordingStatusUpdate((status) => {
        if (status.isRecording && onAudioDataRef.current) {
          // Note: expo-av doesn't provide raw audio data directly
          // In a real implementation, we'd use a native module for streaming
          // For now, we just track the recording status
        }
      });

      await recording.startAsync();
      recordingRef.current = recording;
      setIsRecording(true);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to start recording'));
    }
  }, [permissionStatus]);

  const stopCapture = useCallback(async () => {
    try {
      setError(null);
      if (recordingRef.current) {
        await recordingRef.current.stopAndUnloadAsync();
        recordingRef.current = null;
      }
      setIsRecording(false);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to stop recording'));
    }
  }, []);

  return {
    permissionStatus,
    isRecording,
    error,
    requestPermission,
    startCapture,
    stopCapture,
  };
}
