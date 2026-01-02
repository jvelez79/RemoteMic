// Protocol
export { serialize, deserialize } from './protocol/index.js';

// Discovery
export { DiscoveryService } from './discovery/index.js';
export type { DiscoveryState, DiscoveryServiceOptions } from './discovery/index.js';

// Crypto
export {
  generateKeyPair,
  generateSessionKey,
  encrypt,
  decrypt,
  generatePairingCode,
  validatePairingCode,
} from './crypto/index.js';
export type { KeyPair } from './crypto/index.js';

// Audio
export { AudioEncoder, AudioDecoder, JitterBuffer } from './audio/index.js';
export type { JitterBufferOptions, JitterBufferStats } from './audio/index.js';
