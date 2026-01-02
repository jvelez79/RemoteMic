import { renderHook, act, waitFor } from '@testing-library/react-native';
import {
  useBackgroundMode,
  BackgroundModeState,
  ConnectionStatus,
} from '../useBackgroundMode';
import * as TaskManager from 'expo-task-manager';
import * as Notifications from 'expo-notifications';

// Mock expo-task-manager
jest.mock('expo-task-manager', () => ({
  defineTask: jest.fn(),
  isTaskRegisteredAsync: jest.fn().mockResolvedValue(false),
  unregisterTaskAsync: jest.fn().mockResolvedValue(undefined),
}));

// Mock expo-notifications
jest.mock('expo-notifications', () => ({
  setNotificationHandler: jest.fn(),
  scheduleNotificationAsync: jest.fn().mockResolvedValue('notification-id'),
  cancelScheduledNotificationAsync: jest.fn().mockResolvedValue(undefined),
  dismissNotificationAsync: jest.fn().mockResolvedValue(undefined),
  requestPermissionsAsync: jest.fn().mockResolvedValue({ status: 'granted' }),
  getPermissionsAsync: jest.fn().mockResolvedValue({ status: 'granted' }),
  AndroidImportance: { MAX: 5 },
}));

const mockTaskManager = TaskManager as jest.Mocked<typeof TaskManager>;
const mockNotifications = Notifications as jest.Mocked<typeof Notifications>;

describe('useBackgroundMode', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockTaskManager.isTaskRegisteredAsync.mockResolvedValue(false);
  });

  describe('Background state', () => {
    it('should start in idle state', () => {
      const { result } = renderHook(() => useBackgroundMode());
      expect(result.current.state).toBe('idle');
    });

    it('should not be active initially', () => {
      const { result } = renderHook(() => useBackgroundMode());
      expect(result.current.isActive).toBe(false);
    });
  });

  describe('Background activation', () => {
    it('should activate background mode when start is called', async () => {
      const { result } = renderHook(() => useBackgroundMode());

      await act(async () => {
        await result.current.start();
      });

      expect(result.current.state).toBe('active');
      expect(result.current.isActive).toBe(true);
    });

    it('should deactivate background mode when stop is called', async () => {
      const { result } = renderHook(() => useBackgroundMode());

      await act(async () => {
        await result.current.start();
      });

      await act(async () => {
        await result.current.stop();
      });

      expect(result.current.state).toBe('idle');
      expect(result.current.isActive).toBe(false);
    });
  });

  describe('Notification handling', () => {
    it('should show notification when streaming in background', async () => {
      const { result } = renderHook(() => useBackgroundMode());

      await act(async () => {
        await result.current.start();
      });

      await act(async () => {
        result.current.updateNotification({
          title: 'RemoteMic',
          body: 'Streaming to Desktop',
        });
      });

      expect(mockNotifications.scheduleNotificationAsync).toHaveBeenCalled();
    });

    it('should dismiss notification when stopped', async () => {
      const { result } = renderHook(() => useBackgroundMode());

      await act(async () => {
        await result.current.start();
      });

      await act(async () => {
        result.current.updateNotification({
          title: 'RemoteMic',
          body: 'Streaming',
        });
      });

      await act(async () => {
        await result.current.stop();
      });

      expect(mockNotifications.dismissNotificationAsync).toHaveBeenCalled();
    });
  });

  describe('Connection status tracking', () => {
    it('should track connection status', async () => {
      const { result } = renderHook(() => useBackgroundMode());

      await act(async () => {
        await result.current.start();
      });

      act(() => {
        result.current.setConnectionStatus('connected');
      });

      expect(result.current.connectionStatus).toBe('connected');
    });

    it('should track disconnected status', async () => {
      const { result } = renderHook(() => useBackgroundMode());

      await act(async () => {
        await result.current.start();
      });

      act(() => {
        result.current.setConnectionStatus('connected');
      });

      act(() => {
        result.current.setConnectionStatus('disconnected');
      });

      expect(result.current.connectionStatus).toBe('disconnected');
    });
  });

  describe('Auto-reconnection', () => {
    beforeEach(() => {
      jest.useFakeTimers();
    });

    afterEach(() => {
      jest.useRealTimers();
    });

    it('should attempt reconnection when connection is lost', async () => {
      const onReconnect = jest.fn();
      const { result } = renderHook(() =>
        useBackgroundMode({ onReconnect, autoReconnect: true, reconnectDelay: 100 })
      );

      await act(async () => {
        await result.current.start();
      });

      act(() => {
        result.current.setConnectionStatus('connected');
      });

      act(() => {
        result.current.simulateConnectionLoss();
      });

      // Fast-forward timer
      act(() => {
        jest.advanceTimersByTime(150);
      });

      expect(onReconnect).toHaveBeenCalled();
    });

    it('should respect max reconnection attempts', async () => {
      const onReconnect = jest.fn();
      const onReconnectFailed = jest.fn();
      const { result } = renderHook(() =>
        useBackgroundMode({
          onReconnect,
          onReconnectFailed,
          autoReconnect: true,
          maxReconnectAttempts: 3,
        })
      );

      await act(async () => {
        await result.current.start();
      });

      act(() => {
        result.current.setConnectionStatus('connected');
      });

      // Simulate multiple failed reconnections
      for (let i = 0; i < 4; i++) {
        act(() => {
          result.current.simulateReconnectFailed();
        });
      }

      expect(onReconnectFailed).toHaveBeenCalled();
    });
  });

  describe('Callbacks', () => {
    it('should call onStart when background mode starts', async () => {
      const onStart = jest.fn();
      const { result } = renderHook(() => useBackgroundMode({ onStart }));

      await act(async () => {
        await result.current.start();
      });

      expect(onStart).toHaveBeenCalled();
    });

    it('should call onStop when background mode stops', async () => {
      const onStop = jest.fn();
      const { result } = renderHook(() => useBackgroundMode({ onStop }));

      await act(async () => {
        await result.current.start();
      });

      await act(async () => {
        await result.current.stop();
      });

      expect(onStop).toHaveBeenCalled();
    });
  });
});
