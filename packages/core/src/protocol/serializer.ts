import type { ProtocolMessage, AudioDataMessage } from '@remotemic/types';

const MESSAGE_TYPE_CODES: Record<string, number> = {
  DISCOVER: 0x01,
  ANNOUNCE: 0x02,
  CONNECT_REQUEST: 0x03,
  CONNECT_ACCEPT: 0x04,
  CONNECT_REJECT: 0x05,
  AUDIO_DATA: 0x06,
  DISCONNECT: 0x07,
  PING: 0x08,
  PONG: 0x09,
};

const CODE_TO_MESSAGE_TYPE: Record<number, string> = Object.fromEntries(
  Object.entries(MESSAGE_TYPE_CODES).map(([k, v]) => [v, k])
);

const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder();

export function serialize(message: ProtocolMessage): Uint8Array {
  const typeCode = MESSAGE_TYPE_CODES[message.type];
  if (typeCode === undefined) {
    throw new Error(`Unknown message type: ${message.type}`);
  }

  if (message.type === 'AUDIO_DATA') {
    return serializeAudioData(message);
  }

  // For non-audio messages, use JSON serialization with type prefix
  const json = JSON.stringify(message);
  const jsonBytes = textEncoder.encode(json);

  const result = new Uint8Array(1 + 4 + jsonBytes.length);
  result[0] = typeCode;

  // Write length as 4 bytes (big endian)
  const view = new DataView(result.buffer);
  view.setUint32(1, jsonBytes.length, false);

  result.set(jsonBytes, 5);
  return result;
}

function serializeAudioData(message: AudioDataMessage): Uint8Array {
  // Optimized binary format for audio data:
  // [type: 1 byte][seqNum: 4 bytes][timestamp: 8 bytes][dataLen: 4 bytes][data: N bytes]
  const headerSize = 1 + 4 + 8 + 4;
  const result = new Uint8Array(headerSize + message.data.length);
  const view = new DataView(result.buffer);

  let offset = 0;
  result[offset] = MESSAGE_TYPE_CODES['AUDIO_DATA'] as number;
  offset += 1;

  view.setUint32(offset, message.sequenceNumber, false);
  offset += 4;

  // Use BigInt for timestamp to preserve precision
  view.setBigUint64(offset, BigInt(message.timestamp), false);
  offset += 8;

  view.setUint32(offset, message.data.length, false);
  offset += 4;

  result.set(message.data, offset);

  return result;
}

export function deserialize(data: Uint8Array): ProtocolMessage {
  if (data.length < 5) {
    throw new Error('Message too short');
  }

  const typeCode = data[0];
  const messageType = CODE_TO_MESSAGE_TYPE[typeCode as number];

  if (!messageType) {
    throw new Error(`Unknown message type code: ${typeCode}`);
  }

  if (messageType === 'AUDIO_DATA') {
    return deserializeAudioData(data);
  }

  // For non-audio messages, read JSON
  const view = new DataView(data.buffer, data.byteOffset, data.byteLength);
  const jsonLength = view.getUint32(1, false);

  if (data.length < 5 + jsonLength) {
    throw new Error('Message truncated');
  }

  const jsonBytes = data.slice(5, 5 + jsonLength);
  const json = textDecoder.decode(jsonBytes);

  return JSON.parse(json) as ProtocolMessage;
}

function deserializeAudioData(data: Uint8Array): AudioDataMessage {
  // Header: [type: 1 byte][seqNum: 4 bytes][timestamp: 8 bytes][dataLen: 4 bytes]
  const headerSize = 1 + 4 + 8 + 4;
  if (data.length < headerSize) {
    throw new Error('Audio data message too short');
  }

  const view = new DataView(data.buffer, data.byteOffset, data.byteLength);

  let offset = 1; // Skip type byte
  const sequenceNumber = view.getUint32(offset, false);
  offset += 4;

  const timestamp = Number(view.getBigUint64(offset, false));
  offset += 8;

  const dataLength = view.getUint32(offset, false);
  offset += 4;

  if (data.length < headerSize + dataLength) {
    throw new Error('Audio data truncated');
  }

  const audioData = data.slice(offset, offset + dataLength);

  return {
    type: 'AUDIO_DATA',
    sequenceNumber,
    timestamp,
    data: audioData,
  };
}
