import {
  compare as bcryptCompare,
  hash as bcryptHash,
} from 'bcrypt-ts-edge';

// Passwords are hashed with bcrypt: a random salt per password and a
// deliberately slow work factor make stolen hashes expensive to crack.
const BCRYPT_COST = 12;

// Hash a password for storage
export const hash = async (plainPassword: string): Promise<string> => {
  return bcryptHash(plainPassword, BCRYPT_COST);
};

// Older accounts were stored as a keyed HMAC-SHA-256 (hex, no salt). They
// still sign in, and auth.ts re-hashes them with bcrypt on success.
export const isLegacyHash = (storedHash: string): boolean => {
  return !storedHash.startsWith('$2');
};

const legacyHash = async (plainPassword: string): Promise<string> => {
  const encoder = new TextEncoder();
  const cryptoKey = await crypto.subtle.importKey(
    'raw',
    encoder.encode(process.env.ENCRYPTION_KEY),
    { name: 'HMAC', hash: { name: 'SHA-256' } },
    false,
    ['sign']
  );

  const hashBuffer = await crypto.subtle.sign(
    'HMAC',
    cryptoKey,
    encoder.encode(plainPassword)
  );

  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
};

// Compare two strings in constant time, so the comparison does not leak
// how many leading characters matched
const safeEqual = (a: string, b: string): boolean => {
  if (a.length !== b.length) return false;

  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }

  return diff === 0;
};

// Check a password against a stored bcrypt or legacy hash
export const compare = async (
  plainPassword: string,
  storedHash: string
): Promise<boolean> => {
  if (isLegacyHash(storedHash)) {
    return safeEqual(await legacyHash(plainPassword), storedHash);
  }

  return bcryptCompare(plainPassword, storedHash);
};
