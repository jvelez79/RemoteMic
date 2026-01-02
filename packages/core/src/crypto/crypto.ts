import { webcrypto } from 'node:crypto';

const crypto = webcrypto as typeof globalThis.crypto;

export interface KeyPair {
  publicKey: Uint8Array;
  privateKey: Uint8Array;
}

const AES_KEY_LENGTH = 256;
const AES_ALGORITHM = 'AES-GCM';
const IV_LENGTH = 12;

export async function generateKeyPair(): Promise<KeyPair> {
  // Generate an ECDH key pair for key exchange
  const keyPair = await crypto.subtle.generateKey(
    {
      name: 'ECDH',
      namedCurve: 'P-256',
    },
    true,
    ['deriveKey', 'deriveBits']
  );

  const publicKeyBuffer = await crypto.subtle.exportKey('raw', keyPair.publicKey);
  const privateKeyBuffer = await crypto.subtle.exportKey('pkcs8', keyPair.privateKey);

  return {
    publicKey: new Uint8Array(publicKeyBuffer),
    privateKey: new Uint8Array(privateKeyBuffer),
  };
}

export async function generateSessionKey(): Promise<Uint8Array> {
  // Generate a random AES-256 key
  const key = await crypto.subtle.generateKey(
    {
      name: AES_ALGORITHM,
      length: AES_KEY_LENGTH,
    },
    true,
    ['encrypt', 'decrypt']
  );

  const rawKey = await crypto.subtle.exportKey('raw', key);
  return new Uint8Array(rawKey);
}

export async function encrypt(plaintext: Uint8Array, key: Uint8Array): Promise<Uint8Array> {
  // Import the key
  const cryptoKey = await crypto.subtle.importKey(
    'raw',
    key,
    { name: AES_ALGORITHM },
    false,
    ['encrypt']
  );

  // Generate a random IV
  const iv = crypto.getRandomValues(new Uint8Array(IV_LENGTH));

  // Encrypt the data
  const ciphertext = await crypto.subtle.encrypt(
    {
      name: AES_ALGORITHM,
      iv,
    },
    cryptoKey,
    plaintext
  );

  // Prepend the IV to the ciphertext
  const result = new Uint8Array(IV_LENGTH + ciphertext.byteLength);
  result.set(iv, 0);
  result.set(new Uint8Array(ciphertext), IV_LENGTH);

  return result;
}

export async function decrypt(ciphertext: Uint8Array, key: Uint8Array): Promise<Uint8Array> {
  if (ciphertext.length < IV_LENGTH) {
    throw new Error('Ciphertext too short');
  }

  // Extract the IV
  const iv = ciphertext.slice(0, IV_LENGTH);
  const encryptedData = ciphertext.slice(IV_LENGTH);

  // Import the key
  const cryptoKey = await crypto.subtle.importKey(
    'raw',
    key,
    { name: AES_ALGORITHM },
    false,
    ['decrypt']
  );

  // Decrypt the data
  try {
    const plaintext = await crypto.subtle.decrypt(
      {
        name: AES_ALGORITHM,
        iv,
      },
      cryptoKey,
      encryptedData
    );

    return new Uint8Array(plaintext);
  } catch {
    throw new Error('Decryption failed - invalid key or tampered data');
  }
}

export function generatePairingCode(): string {
  const randomBytes = crypto.getRandomValues(new Uint8Array(4));
  const number =
    ((randomBytes[0] as number) << 24) |
    ((randomBytes[1] as number) << 16) |
    ((randomBytes[2] as number) << 8) |
    (randomBytes[3] as number);

  // Take absolute value and mod by 1000000 to get 6 digits
  const code = Math.abs(number) % 1000000;

  // Pad with leading zeros if necessary
  return code.toString().padStart(6, '0');
}

export function validatePairingCode(expected: string, actual: string): boolean {
  // Validate format: must be exactly 6 digits
  const codePattern = /^\d{6}$/;

  if (!codePattern.test(expected) || !codePattern.test(actual)) {
    return false;
  }

  // Constant-time comparison to prevent timing attacks
  let result = 0;
  for (let i = 0; i < 6; i++) {
    result |= expected.charCodeAt(i) ^ actual.charCodeAt(i);
  }

  return result === 0;
}
