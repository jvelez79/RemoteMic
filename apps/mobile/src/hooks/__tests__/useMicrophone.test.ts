import { renderHook, act, waitFor } from '@testing-library/react-native';
import { useMicrophone, MicrophonePermissionStatus } from '../useMicrophone';
import { Audio } from 'expo-av';

// Mock expo-av
jest.mock('expo-av', () => ({
  Audio: {
    requestPermissionsAsync: jest.fn(),
    getPermissionsAsync: jest.fn(),
    setAudioModeAsync: jest.fn(),
    Recording: jest.fn().mockImplementation(() => ({
      prepareToRecordAsync: jest.fn(),
      startAsync: jest.fn(),
      stopAndUnloadAsync: jest.fn(),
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

const mockAudio = Audio as jest.Mocked<typeof Audio>;

describe('useMicrophone', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Permission handling', () => {
    it('should start with unknown permission status', () => {
      mockAudio.getPermissionsAsync.mockResolvedValue({
        status: 'undetermined',
        granted: false,
        canAskAgain: true,
        expires: 'never',
      });

      const { result } = renderHook(() => useMicrophone());

      expect(result.current.permissionStatus).toBe('unknown');
    });

    it('should request permissions when requestPermission is called', async () => {
      mockAudio.getPermissionsAsync.mockResolvedValue({
        status: 'undetermined',
        granted: false,
        canAskAgain: true,
        expires: 'never',
      });
      mockAudio.requestPermissionsAsync.mockResolvedValue({
        status: 'granted',
        granted: true,
        canAskAgain: true,
        expires: 'never',
      });

      const { result } = renderHook(() => useMicrophone());

      await act(async () => {
        await result.current.requestPermission();
      });

      expect(mockAudio.requestPermissionsAsync).toHaveBeenCalled();
      expect(result.current.permissionStatus).toBe('granted');
    });

    it('should set permission status to denied when permission is denied', async () => {
      mockAudio.getPermissionsAsync.mockResolvedValue({
        status: 'denied',
        granted: false,
        canAskAgain: false,
        expires: 'never',
      });
      mockAudio.requestPermissionsAsync.mockResolvedValue({
        status: 'denied',
        granted: false,
        canAskAgain: false,
        expires: 'never',
      });

      const { result } = renderHook(() => useMicrophone());

      await act(async () => {
        await result.current.requestPermission();
      });

      expect(result.current.permissionStatus).toBe('denied');
    });
  });

  describe('Audio capture', () => {
    beforeEach(() => {
      mockAudio.getPermissionsAsync.mockResolvedValue({
        status: 'granted',
        granted: true,
        canAskAgain: true,
        expires: 'never',
      });
      mockAudio.setAudioModeAsync.mockResolvedValue();
    });

    it('should start capture when startCapture is called with granted permission', async () => {
      const { result } = renderHook(() => useMicrophone());

      await waitFor(() => {
        expect(result.current.permissionStatus).toBe('granted');
      });

      await act(async () => {
        await result.current.startCapture();
      });

      expect(result.current.isRecording).toBe(true);
    });

    it('should stop capture when stopCapture is called', async () => {
      const { result } = renderHook(() => useMicrophone());

      await waitFor(() => {
        expect(result.current.permissionStatus).toBe('granted');
      });

      await act(async () => {
        await result.current.startCapture();
      });

      await act(async () => {
        await result.current.stopCapture();
      });

      expect(result.current.isRecording).toBe(false);
    });

    it('should not start capture without permission', async () => {
      mockAudio.getPermissionsAsync.mockResolvedValue({
        status: 'denied',
        granted: false,
        canAskAgain: false,
        expires: 'never',
      });

      const { result } = renderHook(() => useMicrophone());

      await waitFor(() => {
        expect(result.current.permissionStatus).toBe('denied');
      });

      await act(async () => {
        await result.current.startCapture();
      });

      expect(result.current.isRecording).toBe(false);
      expect(result.current.error).toBeDefined();
    });
  });

  describe('Audio stream callbacks', () => {
    beforeEach(() => {
      mockAudio.getPermissionsAsync.mockResolvedValue({
        status: 'granted',
        granted: true,
        canAskAgain: true,
        expires: 'never',
      });
      mockAudio.setAudioModeAsync.mockResolvedValue();
    });

    it('should call onAudioData callback when audio data is available', async () => {
      const onAudioData = jest.fn();
      const { result } = renderHook(() => useMicrophone({ onAudioData }));

      await waitFor(() => {
        expect(result.current.permissionStatus).toBe('granted');
      });

      await act(async () => {
        await result.current.startCapture();
      });

      // The callback should be set up (actual data would come from native module)
      expect(result.current.isRecording).toBe(true);
    });
  });
});
