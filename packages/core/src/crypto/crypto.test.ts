import { describe, it, expect } from 'vitest';
import {
  generateKeyPair,
  generateSessionKey,
  encrypt,
  decrypt,
  generatePairingCode,
  validatePairingCode,
} from './crypto.js';

describe('Crypto Module', () => {
  describe('generateKeyPair', () => {
    it('should generate a valid key pair', async () => {
      const keyPair = await generateKeyPair();

      expect(keyPair).toHaveProperty('publicKey');
      expect(keyPair).toHaveProperty('privateKey');
      expect(keyPair.publicKey).toBeInstanceOf(Uint8Array);
      expect(keyPair.privateKey).toBeInstanceOf(Uint8Array);
    });

    it('should generate unique key pairs', async () => {
      const keyPair1 = await generateKeyPair();
      const keyPair2 = await generateKeyPair();

      expect(keyPair1.publicKey).not.toEqual(keyPair2.publicKey);
      expect(keyPair1.privateKey).not.toEqual(keyPair2.privateKey);
    });
  });

  describe('generateSessionKey', () => {
    it('should generate a session key', async () => {
      const sessionKey = await generateSessionKey();

      expect(sessionKey).toBeInstanceOf(Uint8Array);
      expect(sessionKey.length).toBeGreaterThan(0);
    });

    it('should generate unique session keys', async () => {
      const key1 = await generateSessionKey();
      const key2 = await generateSessionKey();

      expect(key1).not.toEqual(key2);
    });
  });

  describe('encrypt and decrypt', () => {
    it('should encrypt and decrypt data correctly', async () => {
      const sessionKey = await generateSessionKey();
      const plaintext = new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8]);

      const encrypted = await encrypt(plaintext, sessionKey);
      expect(encrypted).toBeInstanceOf(Uint8Array);
      expect(encrypted).not.toEqual(plaintext);

      const decrypted = await decrypt(encrypted, sessionKey);
      expect(decrypted).toEqual(plaintext);
    });

    it('should encrypt and decrypt text data', async () => {
      const sessionKey = await generateSessionKey();
      const text = 'Hello, RemoteMic!';
      const plaintext = new TextEncoder().encode(text);

      const encrypted = await encrypt(plaintext, sessionKey);
      const decrypted = await decrypt(encrypted, sessionKey);

      expect(new TextDecoder().decode(decrypted)).toBe(text);
    });

    it('should handle large data', async () => {
      const sessionKey = await generateSessionKey();
      const largeData = new Uint8Array(65536);
      for (let i = 0; i < largeData.length; i++) {
        largeData[i] = i % 256;
      }

      const encrypted = await encrypt(largeData, sessionKey);
      const decrypted = await decrypt(encrypted, sessionKey);

      expect(decrypted).toEqual(largeData);
    });

    it('should fail to decrypt with wrong key', async () => {
      const key1 = await generateSessionKey();
      const key2 = await generateSessionKey();
      const plaintext = new Uint8Array([1, 2, 3, 4, 5]);

      const encrypted = await encrypt(plaintext, key1);

      await expect(decrypt(encrypted, key2)).rejects.toThrow();
    });

    it('should fail to decrypt tampered data', async () => {
      const sessionKey = await generateSessionKey();
      const plaintext = new Uint8Array([1, 2, 3, 4, 5]);

      const encrypted = await encrypt(plaintext, sessionKey);
      // Tamper with the encrypted data
      encrypted[encrypted.length - 1] ^= 0xff;

      await expect(decrypt(encrypted, sessionKey)).rejects.toThrow();
    });
  });

  describe('pairing code', () => {
    it('should generate a 6-digit pairing code', () => {
      const code = generatePairingCode();

      expect(code).toMatch(/^\d{6}$/);
    });

    it('should generate unique pairing codes', () => {
      const codes = new Set<string>();
      for (let i = 0; i < 100; i++) {
        codes.add(generatePairingCode());
      }
      // Not all codes need to be unique due to small space, but most should be
      expect(codes.size).toBeGreaterThan(90);
    });

    it('should validate correct pairing code', () => {
      const code = generatePairingCode();
      expect(validatePairingCode(code, code)).toBe(true);
    });

    it('should reject incorrect pairing code', () => {
      const code1 = '123456';
      const code2 = '654321';
      expect(validatePairingCode(code1, code2)).toBe(false);
    });

    it('should reject malformed pairing codes', () => {
      expect(validatePairingCode('123', '123')).toBe(false);
      expect(validatePairingCode('abcdef', 'abcdef')).toBe(false);
      expect(validatePairingCode('1234567', '1234567')).toBe(false);
    });
  });
});
