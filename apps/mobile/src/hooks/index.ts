export { useMicrophone } from './useMicrophone';
export type { UseMicrophoneReturn, UseMicrophoneOptions, AudioChunk, MicrophonePermissionStatus } from './useMicrophone';

export { useMicrophoneSelector } from './useMicrophoneSelector';
export type { UseMicrophoneSelectorReturn, UseMicrophoneSelectorOptions, MicrophoneDevice, MicrophoneType } from './useMicrophoneSelector';

export { useAudioStream } from './useAudioStream';
export type { UseAudioStreamReturn, UseAudioStreamOptions, AudioStreamChunk, AudioStreamConfig, AudioStreamStats } from './useAudioStream';

export { useDiscovery } from './useDiscovery';
export type { UseDiscoveryReturn, UseDiscoveryOptions, DiscoveredDevice, DevicePlatform, AnnounceOptions } from './useDiscovery';

export { useWebSocketServer } from './useWebSocketServer';
export type { UseWebSocketServerReturn, UseWebSocketServerOptions, WebSocketClient, ConnectionState, ServerOptions } from './useWebSocketServer';

export { usePairing } from './usePairing';
export type { UsePairingReturn, UsePairingOptions, PairingState } from './usePairing';

export { useBackgroundMode } from './useBackgroundMode';
export type { UseBackgroundModeReturn, UseBackgroundModeOptions, BackgroundModeState, ConnectionStatus } from './useBackgroundMode';
