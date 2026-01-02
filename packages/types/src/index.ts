// Device Types
export type DeviceType = 'mobile' | 'desktop';

export interface DeviceCapabilities {
  maxSampleRate: number;
  maxChannels: number;
  supportedCodecs: AudioCodec[];
}

export interface Device {
  id: string;
  name: string;
  type: DeviceType;
  capabilities: DeviceCapabilities;
  address: string;
  port: number;
}

// Microphone Types
export interface Microphone {
  id: string;
  name: string;
  isDefault: boolean;
}

// Audio Configuration
export type AudioCodec = 'opus' | 'pcm';

export interface AudioConfig {
  sampleRate: number;
  channels: number;
  codec: AudioCodec;
  bitrate?: number;
}

// Protocol Message Types
export type MessageType =
  | 'DISCOVER'
  | 'ANNOUNCE'
  | 'CONNECT_REQUEST'
  | 'CONNECT_ACCEPT'
  | 'CONNECT_REJECT'
  | 'AUDIO_DATA'
  | 'DISCONNECT'
  | 'PING'
  | 'PONG';

export interface BaseMessage {
  type: MessageType;
}

export interface DiscoverMessage extends BaseMessage {
  type: 'DISCOVER';
  deviceId: string;
  deviceName: string;
  deviceType: DeviceType;
}

export interface AnnounceMessage extends BaseMessage {
  type: 'ANNOUNCE';
  device: Device;
}

export interface ConnectRequestMessage extends BaseMessage {
  type: 'CONNECT_REQUEST';
  fromDeviceId: string;
  toDeviceId: string;
  pairingCode: string;
  audioConfig: AudioConfig;
}

export interface ConnectAcceptMessage extends BaseMessage {
  type: 'CONNECT_ACCEPT';
  fromDeviceId: string;
  toDeviceId: string;
  sessionKey: string;
  audioConfig: AudioConfig;
}

export interface ConnectRejectMessage extends BaseMessage {
  type: 'CONNECT_REJECT';
  fromDeviceId: string;
  toDeviceId: string;
  reason: string;
}

export interface AudioDataMessage extends BaseMessage {
  type: 'AUDIO_DATA';
  sequenceNumber: number;
  timestamp: number;
  data: Uint8Array;
}

export interface DisconnectMessage extends BaseMessage {
  type: 'DISCONNECT';
  deviceId: string;
  reason?: string;
}

export interface PingMessage extends BaseMessage {
  type: 'PING';
  timestamp: number;
}

export interface PongMessage extends BaseMessage {
  type: 'PONG';
  timestamp: number;
}

export type ProtocolMessage =
  | DiscoverMessage
  | AnnounceMessage
  | ConnectRequestMessage
  | ConnectAcceptMessage
  | ConnectRejectMessage
  | AudioDataMessage
  | DisconnectMessage
  | PingMessage
  | PongMessage;

// Connection States
export type ConnectionState =
  | 'disconnected'
  | 'discovering'
  | 'connecting'
  | 'pairing'
  | 'connected'
  | 'streaming'
  | 'error';

export interface ConnectionInfo {
  state: ConnectionState;
  remoteDevice?: Device;
  localDevice?: Device;
  audioConfig?: AudioConfig;
  latency?: number;
  error?: string;
}

// Discovery Events
export type DiscoveryEvent = 'deviceFound' | 'deviceLost' | 'error';

export interface DiscoveryEventMap {
  deviceFound: Device;
  deviceLost: Device;
  error: Error;
}
