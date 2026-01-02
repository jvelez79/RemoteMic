import { expectType, expectAssignable } from 'tsd';
import type {
  Device,
  DeviceCapabilities,
  DeviceType,
  Microphone,
  AudioConfig,
  AudioCodec,
  DiscoverMessage,
  AnnounceMessage,
  ConnectRequestMessage,
  ConnectAcceptMessage,
  AudioDataMessage,
  ProtocolMessage,
} from './index.js';

// Device types tests
const device: Device = {
  id: 'device-1',
  name: 'Test Device',
  type: 'mobile',
  capabilities: {
    maxSampleRate: 48000,
    maxChannels: 2,
    supportedCodecs: ['opus', 'pcm'],
  },
  address: '192.168.1.100',
  port: 8080,
};

expectType<string>(device.id);
expectType<string>(device.name);
expectType<DeviceType>(device.type);
expectType<DeviceCapabilities>(device.capabilities);

// Microphone tests
const mic: Microphone = {
  id: 'mic-1',
  name: 'Built-in Microphone',
  isDefault: true,
};

expectType<string>(mic.id);
expectType<string>(mic.name);
expectType<boolean>(mic.isDefault);

// AudioConfig tests
const audioConfig: AudioConfig = {
  sampleRate: 48000,
  channels: 1,
  codec: 'opus',
  bitrate: 128000,
};

expectType<number>(audioConfig.sampleRate);
expectType<number>(audioConfig.channels);
expectType<AudioCodec>(audioConfig.codec);

// Protocol message tests
const discoverMsg: DiscoverMessage = {
  type: 'DISCOVER',
  deviceId: 'device-1',
  deviceName: 'Test Device',
  deviceType: 'desktop',
};

expectType<'DISCOVER'>(discoverMsg.type);

const announceMsg: AnnounceMessage = {
  type: 'ANNOUNCE',
  device: device,
};

expectType<'ANNOUNCE'>(announceMsg.type);
expectType<Device>(announceMsg.device);

const connectRequestMsg: ConnectRequestMessage = {
  type: 'CONNECT_REQUEST',
  fromDeviceId: 'device-1',
  toDeviceId: 'device-2',
  pairingCode: '123456',
  audioConfig: audioConfig,
};

expectType<'CONNECT_REQUEST'>(connectRequestMsg.type);
expectType<string>(connectRequestMsg.pairingCode);
expectType<AudioConfig>(connectRequestMsg.audioConfig);

const connectAcceptMsg: ConnectAcceptMessage = {
  type: 'CONNECT_ACCEPT',
  fromDeviceId: 'device-2',
  toDeviceId: 'device-1',
  sessionKey: 'base64-encoded-key',
  audioConfig: audioConfig,
};

expectType<'CONNECT_ACCEPT'>(connectAcceptMsg.type);
expectType<string>(connectAcceptMsg.sessionKey);

const audioDataMsg: AudioDataMessage = {
  type: 'AUDIO_DATA',
  sequenceNumber: 1,
  timestamp: 1234567890,
  data: new Uint8Array([1, 2, 3]),
};

expectType<'AUDIO_DATA'>(audioDataMsg.type);
expectType<number>(audioDataMsg.sequenceNumber);
expectType<number>(audioDataMsg.timestamp);
expectType<Uint8Array>(audioDataMsg.data);

// Union type test
expectAssignable<ProtocolMessage>(discoverMsg);
expectAssignable<ProtocolMessage>(announceMsg);
expectAssignable<ProtocolMessage>(connectRequestMsg);
expectAssignable<ProtocolMessage>(connectAcceptMsg);
expectAssignable<ProtocolMessage>(audioDataMsg);
