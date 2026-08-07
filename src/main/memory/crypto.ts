import crypto from 'crypto';

function getSafeStorage() {
  try {
    const { safeStorage } = require('electron');
    return safeStorage;
  } catch {
    return null;
  }
}

export const cryptoNative = {
  randomUUID: (): string => {
    return crypto.randomUUID();
  },

  encryptPersonalFact: (plaintext: string): Buffer => {
    const safeStorage = getSafeStorage();
    if (safeStorage && safeStorage.isEncryptionAvailable()) {
      return safeStorage.encryptString(plaintext);
    }
    // Fallback AES-256-GCM using local machine key if safeStorage unavailable
    const key = crypto.scryptSync(process.env.NIMBUS_SECRET || 'nimbus-default-local-key', 'salt', 32);
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
    const encrypted = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
    const tag = cipher.getAuthTag();
    return Buffer.concat([iv, tag, encrypted]);
  },

  decryptPersonalFact: (encryptedBuffer: Buffer): string => {
    const safeStorage = getSafeStorage();
    if (safeStorage && safeStorage.isEncryptionAvailable()) {
      return safeStorage.decryptString(encryptedBuffer);
    }
    const key = crypto.scryptSync(process.env.NIMBUS_SECRET || 'nimbus-default-local-key', 'salt', 32);
    const iv = encryptedBuffer.subarray(0, 16);
    const tag = encryptedBuffer.subarray(16, 32);
    const ciphertext = encryptedBuffer.subarray(32);
    const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
    decipher.setAuthTag(tag);
    return decipher.update(ciphertext) + decipher.final('utf8');
  }
};
