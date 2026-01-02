import { useState, useCallback, useEffect, useRef } from 'react';

export type ConnectionState = 'connecting' | 'connected' | 'disconnected' | 'error';

export interface WebSocketClient {
  id: string;
  address: string;
  connectedAt: number;
  state: ConnectionState;
}

export interface ServerOptions {
  port: number;
}

export interface UseWebSocketServerOptions {
  onClientConnect?: (client: WebSocketClient) => void;
  onClientDisconnect?: (clientId: string) => void;
  onMessage?: (clientId: string, message: unknown) => void;
  onError?: (error: Error) => void;
}

export interface UseWebSocketServerReturn {
  isRunning: boolean;
  port: number | null;
  clients: WebSocketClient[];
  error: Error | null;
  start: (options: ServerOptions) => Promise<void>;
  stop: () => Promise<void>;
  send: (clientId: string, message: unknown) => void;
  broadcast: (message: unknown) => void;
  // Test helpers
  simulateClientConnect: (client: WebSocketClient) => void;
  simulateClientDisconnect: (clientId: string) => void;
  simulateMessage: (clientId: string, message: unknown) => void;
}

export function useWebSocketServer(
  options: UseWebSocketServerOptions = {}
): UseWebSocketServerReturn {
  const [isRunning, setIsRunning] = useState(false);
  const [port, setPort] = useState<number | null>(null);
  const [clients, setClients] = useState<WebSocketClient[]>([]);
  const [error, setError] = useState<Error | null>(null);

  const onClientConnectRef = useRef(options.onClientConnect);
  const onClientDisconnectRef = useRef(options.onClientDisconnect);
  const onMessageRef = useRef(options.onMessage);
  const onErrorRef = useRef(options.onError);

  // Store connected sockets (in a real implementation)
  const socketsRef = useRef<Map<string, unknown>>(new Map());

  // Update callback refs when they change
  useEffect(() => {
    onClientConnectRef.current = options.onClientConnect;
    onClientDisconnectRef.current = options.onClientDisconnect;
    onMessageRef.current = options.onMessage;
    onErrorRef.current = options.onError;
  }, [
    options.onClientConnect,
    options.onClientDisconnect,
    options.onMessage,
    options.onError,
  ]);

  const start = useCallback(async (serverOptions: ServerOptions) => {
    try {
      setError(null);
      // In a real implementation, we would start a WebSocket server here
      // For React Native, we'd use a native module or a library like react-native-tcp-socket
      setPort(serverOptions.port);
      setIsRunning(true);
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Failed to start server');
      setError(error);
      if (onErrorRef.current) {
        onErrorRef.current(error);
      }
    }
  }, []);

  const stop = useCallback(async () => {
    try {
      setError(null);
      // Close all connections
      socketsRef.current.clear();
      setClients([]);
      setIsRunning(false);
      setPort(null);
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Failed to stop server');
      setError(error);
      if (onErrorRef.current) {
        onErrorRef.current(error);
      }
    }
  }, []);

  const send = useCallback((clientId: string, message: unknown) => {
    // In a real implementation, we'd send via the actual WebSocket
    const socket = socketsRef.current.get(clientId);
    if (!socket) {
      console.warn(`No socket found for client ${clientId}`);
      return;
    }
    // socket.send(JSON.stringify(message));
  }, []);

  const broadcast = useCallback((message: unknown) => {
    clients.forEach((client) => {
      send(client.id, message);
    });
  }, [clients, send]);

  // Test helper: simulate client connect
  const simulateClientConnect = useCallback((client: WebSocketClient) => {
    setClients((prev) => [...prev, client]);
    socketsRef.current.set(client.id, {});

    if (onClientConnectRef.current) {
      onClientConnectRef.current(client);
    }
  }, []);

  // Test helper: simulate client disconnect
  const simulateClientDisconnect = useCallback((clientId: string) => {
    setClients((prev) => prev.filter((c) => c.id !== clientId));
    socketsRef.current.delete(clientId);

    if (onClientDisconnectRef.current) {
      onClientDisconnectRef.current(clientId);
    }
  }, []);

  // Test helper: simulate message
  const simulateMessage = useCallback((clientId: string, message: unknown) => {
    if (onMessageRef.current) {
      onMessageRef.current(clientId, message);
    }
  }, []);

  return {
    isRunning,
    port,
    clients,
    error,
    start,
    stop,
    send,
    broadcast,
    simulateClientConnect,
    simulateClientDisconnect,
    simulateMessage,
  };
}
