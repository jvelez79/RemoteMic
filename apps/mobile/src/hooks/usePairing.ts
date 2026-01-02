import { useState, useCallback, useEffect, useRef } from 'react';
import { generatePairingCode, validatePairingCode } from '@remotemic/core';

export type PairingState = 'idle' | 'waiting' | 'pairing' | 'paired' | 'error';

export interface UsePairingOptions {
  timeout?: number;
  onPaired?: (clientId: string) => void;
  onError?: (error: Error) => void;
}

export interface UsePairingReturn {
  state: PairingState;
  pairingCode: string | null;
  pairedClientId: string | null;
  error: Error | null;
  startPairing: () => Promise<void>;
  cancelPairing: () => void;
  validateCode: (code: string) => boolean;
  completePairing: (clientId: string) => void;
  // Test helper
  simulateTimeout: () => void;
}

const DEFAULT_TIMEOUT = 120000; // 2 minutes

export function usePairing(options: UsePairingOptions = {}): UsePairingReturn {
  const [state, setState] = useState<PairingState>('idle');
  const [pairingCode, setPairingCode] = useState<string | null>(null);
  const [pairedClientId, setPairedClientId] = useState<string | null>(null);
  const [error, setError] = useState<Error | null>(null);

  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const onPairedRef = useRef(options.onPaired);
  const onErrorRef = useRef(options.onError);
  const currentCodeRef = useRef<string | null>(null);

  // Update callback refs when they change
  useEffect(() => {
    onPairedRef.current = options.onPaired;
    onErrorRef.current = options.onError;
  }, [options.onPaired, options.onError]);

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const startPairing = useCallback(async () => {
    try {
      setError(null);

      // Generate a new pairing code
      const code = generatePairingCode();
      setPairingCode(code);
      currentCodeRef.current = code;
      setState('waiting');

      // Set timeout
      const timeout = options.timeout ?? DEFAULT_TIMEOUT;
      timeoutRef.current = setTimeout(() => {
        setState('error');
        setError(new Error('Pairing timeout'));
        if (onErrorRef.current) {
          onErrorRef.current(new Error('Pairing timeout'));
        }
      }, timeout);
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Failed to start pairing');
      setState('error');
      setError(error);
      if (onErrorRef.current) {
        onErrorRef.current(error);
      }
    }
  }, [options.timeout]);

  const cancelPairing = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    setState('idle');
    setPairingCode(null);
    currentCodeRef.current = null;
    setError(null);
  }, []);

  const validateCode = useCallback((code: string): boolean => {
    return validatePairingCode(code);
  }, []);

  const completePairing = useCallback((clientId: string) => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }

    setState('paired');
    setPairedClientId(clientId);

    if (onPairedRef.current) {
      onPairedRef.current(clientId);
    }
  }, []);

  // Test helper: simulate timeout
  const simulateTimeout = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    setState('error');
    setError(new Error('Pairing timeout'));
    if (onErrorRef.current) {
      onErrorRef.current(new Error('Pairing timeout'));
    }
  }, []);

  return {
    state,
    pairingCode,
    pairedClientId,
    error,
    startPairing,
    cancelPairing,
    validateCode,
    completePairing,
    simulateTimeout,
  };
}
