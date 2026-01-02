import { renderHook, act, waitFor } from '@testing-library/react-native';
import {
  useWebSocketServer,
  WebSocketClient,
  ConnectionState,
} from '../useWebSocketServer';

describe('useWebSocketServer', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Server lifecycle', () => {
    it('should start with server stopped', () => {
      const { result } = renderHook(() => useWebSocketServer());
      expect(result.current.isRunning).toBe(false);
    });

    it('should start server on specified port', async () => {
      const { result } = renderHook(() => useWebSocketServer());

      await act(async () => {
        await result.current.start({ port: 9999 });
      });

      expect(result.current.isRunning).toBe(true);
      expect(result.current.port).toBe(9999);
    });

    it('should stop server when stop is called', async () => {
      const { result } = renderHook(() => useWebSocketServer());

      await act(async () => {
        await result.current.start({ port: 9999 });
      });

      await act(async () => {
        await result.current.stop();
      });

      expect(result.current.isRunning).toBe(false);
    });
  });

  describe('Client connections', () => {
    it('should track connected clients', async () => {
      const { result } = renderHook(() => useWebSocketServer());

      await act(async () => {
        await result.current.start({ port: 9999 });
      });

      const mockClient: WebSocketClient = {
        id: 'client-1',
        address: '192.168.1.50',
        connectedAt: Date.now(),
        state: 'connected',
      };

      act(() => {
        result.current.simulateClientConnect(mockClient);
      });

      expect(result.current.clients).toHaveLength(1);
      expect(result.current.clients[0].id).toBe('client-1');
    });

    it('should remove client on disconnect', async () => {
      const { result } = renderHook(() => useWebSocketServer());

      await act(async () => {
        await result.current.start({ port: 9999 });
      });

      const mockClient: WebSocketClient = {
        id: 'client-1',
        address: '192.168.1.50',
        connectedAt: Date.now(),
        state: 'connected',
      };

      act(() => {
        result.current.simulateClientConnect(mockClient);
      });

      act(() => {
        result.current.simulateClientDisconnect('client-1');
      });

      expect(result.current.clients).toHaveLength(0);
    });
  });

  describe('Callbacks', () => {
    it('should call onClientConnect when client connects', async () => {
      const onClientConnect = jest.fn();
      const { result } = renderHook(() =>
        useWebSocketServer({ onClientConnect })
      );

      await act(async () => {
        await result.current.start({ port: 9999 });
      });

      const mockClient: WebSocketClient = {
        id: 'client-1',
        address: '192.168.1.50',
        connectedAt: Date.now(),
        state: 'connected',
      };

      act(() => {
        result.current.simulateClientConnect(mockClient);
      });

      expect(onClientConnect).toHaveBeenCalledWith(mockClient);
    });

    it('should call onClientDisconnect when client disconnects', async () => {
      const onClientDisconnect = jest.fn();
      const { result } = renderHook(() =>
        useWebSocketServer({ onClientDisconnect })
      );

      await act(async () => {
        await result.current.start({ port: 9999 });
      });

      const mockClient: WebSocketClient = {
        id: 'client-1',
        address: '192.168.1.50',
        connectedAt: Date.now(),
        state: 'connected',
      };

      act(() => {
        result.current.simulateClientConnect(mockClient);
      });

      act(() => {
        result.current.simulateClientDisconnect('client-1');
      });

      expect(onClientDisconnect).toHaveBeenCalledWith('client-1');
    });

    it('should call onMessage when message is received', async () => {
      const onMessage = jest.fn();
      const { result } = renderHook(() => useWebSocketServer({ onMessage }));

      await act(async () => {
        await result.current.start({ port: 9999 });
      });

      const mockMessage = { type: 'ping', data: {} };

      act(() => {
        result.current.simulateMessage('client-1', mockMessage);
      });

      expect(onMessage).toHaveBeenCalledWith('client-1', mockMessage);
    });
  });

  describe('Message sending', () => {
    it('should send message to specific client', async () => {
      const { result } = renderHook(() => useWebSocketServer());

      await act(async () => {
        await result.current.start({ port: 9999 });
      });

      const mockClient: WebSocketClient = {
        id: 'client-1',
        address: '192.168.1.50',
        connectedAt: Date.now(),
        state: 'connected',
      };

      act(() => {
        result.current.simulateClientConnect(mockClient);
      });

      // Should not throw
      await act(async () => {
        result.current.send('client-1', { type: 'audio', data: new ArrayBuffer(0) });
      });
    });

    it('should broadcast message to all clients', async () => {
      const { result } = renderHook(() => useWebSocketServer());

      await act(async () => {
        await result.current.start({ port: 9999 });
      });

      const mockClient1: WebSocketClient = {
        id: 'client-1',
        address: '192.168.1.50',
        connectedAt: Date.now(),
        state: 'connected',
      };

      const mockClient2: WebSocketClient = {
        id: 'client-2',
        address: '192.168.1.51',
        connectedAt: Date.now(),
        state: 'connected',
      };

      act(() => {
        result.current.simulateClientConnect(mockClient1);
        result.current.simulateClientConnect(mockClient2);
      });

      // Should not throw
      await act(async () => {
        result.current.broadcast({ type: 'status', data: { isStreaming: true } });
      });
    });
  });
});
