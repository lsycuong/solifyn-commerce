import * as crypto from 'crypto';
import { uuidv7 } from 'uuidv7';

const ALGORITHM = 'aes-256-gcm';
const IV_LENGTH = 12;

function getEncryptionKey(): Buffer {
  const secret =
    process.env.ENCRYPTION_KEY ||
    process.env.JWT_SECRET ||
    'solifyn_enterprise_gold_standard_secret_32_bytes!';
  // Ensure key is exactly 32 bytes for AES-256
  return crypto.createHash('sha256').update(String(secret)).digest();
}

/**
 * Encrypts a plaintext string using enterprise-grade AES-256-GCM.
 */
export function encrypt(text: string | null | undefined): string | null {
  if (!text) return null;
  try {
    const iv = crypto.randomBytes(IV_LENGTH);
    const key = getEncryptionKey();
    const cipher = crypto.createCipheriv(ALGORITHM, key, iv);

    let encrypted = cipher.update(text, 'utf8', 'hex');
    encrypted += cipher.final('hex');

    const tag = cipher.getAuthTag();

    // Combine IV, Auth Tag, and Encrypted Text using colons
    return `${iv.toString('hex')}:${tag.toString('hex')}:${encrypted}`;
  } catch (error) {
    console.error('[CryptoUtil] Encryption failed:', error);
    return null;
  }
}

/**
 * Decrypts an encrypted string using AES-256-GCM.
 * Falls back to returning the original string if it is plain text (legacy data) or decryption fails.
 */
export function decrypt(
  encryptedText: string | null | undefined,
): string | null {
  if (!encryptedText) return null;
  try {
    const parts = encryptedText.split(':');
    if (parts.length !== 3) {
      // If it doesn't match our 'iv:tag:encrypted' format, treat it as legacy plaintext
      return encryptedText;
    }

    const [ivHex, tagHex, encryptedHex] = parts;
    if (ivHex.length !== IV_LENGTH * 2 || tagHex.length !== 32) {
      // Validate length to ensure it is indeed our format
      return encryptedText;
    }

    const iv = Buffer.from(ivHex, 'hex');
    const tag = Buffer.from(tagHex, 'hex');
    const key = getEncryptionKey();

    const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
    decipher.setAuthTag(tag);

    let decrypted = decipher.update(encryptedHex, 'hex', 'utf8');
    decrypted += decipher.final('utf8');

    return decrypted;
  } catch (error) {
    // Return original text if decryption fails (safeguard for legacy/uncrypted data)
    return encryptedText;
  }
}

/**
 * Generates a random API key with a prefix
 * Example: pk_live_384729...
 */
export function generateApiKey(prefix: string): string {
  const randomBytes = crypto.randomBytes(32).toString('hex');
  return `${prefix}_${randomBytes}`;
}

/**
 * Generates a concise random ID with a prefix
 * Example: prod_c7sfsdvcxcv
 */
export function generateId(prefix?: string): string {
  // Generate a UUID v7 and remove hyphens for a clean, sequential Stripe-like ID
  const uuid = uuidv7().replace(/-/g, '');
  return prefix ? `${prefix}_${uuid}` : uuid;
}
