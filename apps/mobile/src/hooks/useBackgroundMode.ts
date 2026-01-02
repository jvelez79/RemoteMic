import { useState, useCallback, useEffect, useRef } from 'react';
import * as TaskManager from 'expo-task-manager';
import * as Notifications from 'expo-notifications';

export type BackgroundModeState = 'idle' | 'starting' | 'active' | 'stopping' | 'error';
export type ConnectionStatus = 'disconnected' | 'connecting' | 'connected' | 'reconnecting';

export interface NotificationContent {
  title: string;
  body: string;
}

export interface UseBackgroundModeOptions {
  autoReconnect?: boolean;
  maxReconnectAttempts?: number;
  reconnectDelay?: number;
  onStart?: () => void;
  onStop?: () => void;
  onReconnect?: () => void;
  onReconnectFailed?: () => void;
  onError?: (error: Error) => void;
}

export interface UseBackgroundModeReturn {
  state: BackgroundModeState;
  isActive: boolean;
  connectionStatus: ConnectionStatus;
  reconnectAttempts: number;
  error: Error | null;
  notificationId: string | null;
  start: () => Promise<void>;
  stop: () => Promise<void>;
  updateNotification: (content: NotificationContent) => Promise<void>;
  setConnectionStatus: (status: ConnectionStatus) => void;
  // Test helpers
  simulateConnectionLoss: () => void;
  simulateReconnectFailed: () => void;
}

const BACKGROUND_TASK_NAME = 'remotemic-background-streaming';
const DEFAULT_MAX_RECONNECT_ATTEMPTS = 5;
const DEFAULT_RECONNECT_DELAY = 3000;

// Configure notifications
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: false,
    shouldPlaySound: false,
    shouldSetBadge: false,
    shouldShowBanner: false,
    shouldShowList: false,
  }),
});

export function useBackgroundMode(
  options: UseBackgroundModeOptions = {}
): UseBackgroundModeReturn {
  const [state, setState] = useState<BackgroundModeState>('idle');
  const [connectionStatus, setConnectionStatusState] = useState<ConnectionStatus>('disconnected');
  const [reconnectAttempts, setReconnectAttempts] = useState(0);
  const [error, setError] = useState<Error | null>(null);
  const [notificationId, setNotificationId] = useState<string | null>(null);

  const onStartRef = useRef(options.onStart);
  const onStopRef = useRef(options.onStop);
  const onReconnectRef = useRef(options.onReconnect);
  const onReconnectFailedRef = useRef(options.onReconnectFailed);
  const onErrorRef = useRef(options.onError);
  const reconnectTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const maxAttempts = options.maxReconnectAttempts ?? DEFAULT_MAX_RECONNECT_ATTEMPTS;
  const reconnectDelay = options.reconnectDelay ?? DEFAULT_RECONNECT_DELAY;

  // Update callback refs when they change
  useEffect(() => {
    onStartRef.current = options.onStart;
    onStopRef.current = options.onStop;
    onReconnectRef.current = options.onReconnect;
    onReconnectFailedRef.current = options.onReconnectFailed;
    onErrorRef.current = options.onError;
  }, [
    options.onStart,
    options.onStop,
    options.onReconnect,
    options.onReconnectFailed,
    options.onError,
  ]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
    };
  }, []);

  const start = useCallback(async () => {
    try {
      setError(null);
      setState('starting');

      // Request notification permissions
      const { status } = await Notifications.getPermissionsAsync();
      if (status !== 'granted') {
        await Notifications.requestPermissionsAsync();
      }

      setState('active');

      if (onStartRef.current) {
        onStartRef.current();
      }
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Failed to start background mode');
      setState('error');
      setError(error);
      if (onErrorRef.current) {
        onErrorRef.current(error);
      }
    }
  }, []);

  const stop = useCallback(async () => {
    try {
      setError(null);
      setState('stopping');

      // Dismiss notification
      if (notificationId) {
        await Notifications.dismissNotificationAsync(notificationId);
        setNotificationId(null);
      }

      // Clear reconnect timeout
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
        reconnectTimeoutRef.current = null;
      }

      // Unregister background task if registered
      const isRegistered = await TaskManager.isTaskRegisteredAsync(BACKGROUND_TASK_NAME);
      if (isRegistered) {
        await TaskManager.unregisterTaskAsync(BACKGROUND_TASK_NAME);
      }

      setState('idle');
      setReconnectAttempts(0);

      if (onStopRef.current) {
        onStopRef.current();
      }
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Failed to stop background mode');
      setState('error');
      setError(error);
      if (onErrorRef.current) {
        onErrorRef.current(error);
      }
    }
  }, [notificationId]);

  const updateNotification = useCallback(async (content: NotificationContent) => {
    try {
      // Cancel existing notification if any
      if (notificationId) {
        await Notifications.cancelScheduledNotificationAsync(notificationId);
      }

      // Schedule a persistent notification
      const id = await Notifications.scheduleNotificationAsync({
        content: {
          title: content.title,
          body: content.body,
          sticky: true,
          autoDismiss: false,
          priority: Notifications.AndroidNotificationPriority?.MAX,
        },
        trigger: null, // Show immediately
      });

      setNotificationId(id);
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Failed to update notification');
      if (onErrorRef.current) {
        onErrorRef.current(error);
      }
    }
  }, [notificationId]);

  const setConnectionStatus = useCallback((status: ConnectionStatus) => {
    setConnectionStatusState(status);
  }, []);

  const attemptReconnect = useCallback(() => {
    if (reconnectAttempts >= maxAttempts) {
      if (onReconnectFailedRef.current) {
        onReconnectFailedRef.current();
      }
      return;
    }

    setReconnectAttempts((prev) => prev + 1);
    setConnectionStatusState('reconnecting');

    if (onReconnectRef.current) {
      onReconnectRef.current();
    }
  }, [reconnectAttempts, maxAttempts]);

  // Test helper: simulate connection loss
  const simulateConnectionLoss = useCallback(() => {
    if (options.autoReconnect && state === 'active') {
      setConnectionStatusState('disconnected');
      reconnectTimeoutRef.current = setTimeout(attemptReconnect, reconnectDelay);
    }
  }, [options.autoReconnect, state, attemptReconnect, reconnectDelay]);

  // Test helper: simulate reconnect failed
  const simulateReconnectFailed = useCallback(() => {
    setReconnectAttempts((prev) => {
      const newAttempts = prev + 1;
      if (newAttempts >= maxAttempts && onReconnectFailedRef.current) {
        onReconnectFailedRef.current();
      }
      return newAttempts;
    });
  }, [maxAttempts]);

  return {
    state,
    isActive: state === 'active',
    connectionStatus,
    reconnectAttempts,
    error,
    notificationId,
    start,
    stop,
    updateNotification,
    setConnectionStatus,
    simulateConnectionLoss,
    simulateReconnectFailed,
  };
}
