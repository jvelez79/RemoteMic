import { renderHook, act, waitFor } from '@testing-library/react-native';
import { usePairing, PairingState } from '../usePairing';
import { generatePairingCode, validatePairingCode } from '@remotemic/core';

// Mock @remotemic/core crypto functions
jest.mock('@remotemic/core', () => ({
  generatePairingCode: jest.fn().mockReturnValue('123456'),
  validatePairingCode: jest.fn().mockImplementation((code) => code === '123456'),
}));

const mockGeneratePairingCode = generatePairingCode as jest.Mock;
const mockValidatePairingCode = validatePairingCode as jest.Mock;

describe('usePairing', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockGeneratePairingCode.mockReturnValue('123456');
    mockValidatePairingCode.mockImplementation((code) => code === '123456');
  });

  describe('Pairing state', () => {
    it('should start with idle state', () => {
      const { result } = renderHook(() => usePairing());
      expect(result.current.state).toBe('idle');
    });

    it('should have no pairing code initially', () => {
      const { result } = renderHook(() => usePairing());
      expect(result.current.pairingCode).toBeNull();
    });
  });

  describe('Code generation', () => {
    it('should generate pairing code when startPairing is called', async () => {
      const { result } = renderHook(() => usePairing());

      await act(async () => {
        await result.current.startPairing();
      });

      expect(result.current.pairingCode).toBe('123456');
      expect(result.current.state).toBe('waiting');
    });

    it('should set state to waiting after generating code', async () => {
      const { result } = renderHook(() => usePairing());

      await act(async () => {
        await result.current.startPairing();
      });

      expect(result.current.state).toBe('waiting');
    });
  });

  describe('Code validation', () => {
    it('should validate correct pairing code', async () => {
      const { result } = renderHook(() => usePairing());

      await act(async () => {
        await result.current.startPairing();
      });

      let isValid = false;
      await act(async () => {
        isValid = result.current.validateCode('123456');
      });

      expect(isValid).toBe(true);
    });

    it('should reject incorrect pairing code', async () => {
      const { result } = renderHook(() => usePairing());

      await act(async () => {
        await result.current.startPairing();
      });

      let isValid = true;
      await act(async () => {
        isValid = result.current.validateCode('000000');
      });

      expect(isValid).toBe(false);
    });
  });

  describe('Pairing completion', () => {
    it('should set state to paired when pairing completes', async () => {
      const { result } = renderHook(() => usePairing());

      await act(async () => {
        await result.current.startPairing();
      });

      act(() => {
        result.current.completePairing('client-1');
      });

      expect(result.current.state).toBe('paired');
      expect(result.current.pairedClientId).toBe('client-1');
    });

    it('should call onPaired callback when pairing completes', async () => {
      const onPaired = jest.fn();
      const { result } = renderHook(() => usePairing({ onPaired }));

      await act(async () => {
        await result.current.startPairing();
      });

      act(() => {
        result.current.completePairing('client-1');
      });

      expect(onPaired).toHaveBeenCalledWith('client-1');
    });
  });

  describe('Pairing cancellation', () => {
    it('should reset state when cancelPairing is called', async () => {
      const { result } = renderHook(() => usePairing());

      await act(async () => {
        await result.current.startPairing();
      });

      act(() => {
        result.current.cancelPairing();
      });

      expect(result.current.state).toBe('idle');
      expect(result.current.pairingCode).toBeNull();
    });
  });

  describe('Pairing timeout', () => {
    it('should set error state on timeout', async () => {
      const { result } = renderHook(() => usePairing({ timeout: 100 }));

      await act(async () => {
        await result.current.startPairing();
      });

      // Simulate timeout
      act(() => {
        result.current.simulateTimeout();
      });

      expect(result.current.state).toBe('error');
      expect(result.current.error).toBeDefined();
    });
  });
});
