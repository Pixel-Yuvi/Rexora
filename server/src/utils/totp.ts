/**
 * Minimal RFC 6238 TOTP implementation using Node's built-in crypto.
 * No external dependencies — used by the 2FA enrollment flow.
 */
import { createHmac, randomBytes } from 'node:crypto';

const BASE32_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

export function generateBase32Secret(bytes = 20): string {
  const buffer = randomBytes(bytes);
  let bits = 0;
  let value = 0;
  let output = '';
  for (const byte of buffer) {
    value = (value << 8) | byte;
    bits += 8;
    while (bits >= 5) {
      output += BASE32_ALPHABET[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) {
    output += BASE32_ALPHABET[(value << (5 - bits)) & 31];
  }
  return output;
}

export function generateTotp(
  secret: string,
  timeStepMs = 30_000,
  digits = 6,
): string {
  const counter = Math.floor(Date.now() / timeStepMs);
  return generateTotpForCounter(secret, counter, digits);
}

export function verifyTotp(
  secret: string,
  token: string,
  window = 1,
  timeStepMs = 30_000,
): boolean {
  const normalized = token.replace(/\s+/g, '').trim();
  if (!/^\d{6}$/.test(normalized)) return false;
  for (let offset = -window; offset <= window; offset++) {
    const counter = Math.floor(Date.now() / timeStepMs) + offset;
    if (generateTotpForCounter(secret, counter, 6) === normalized) return true;
  }
  return false;
}

function generateTotpForCounter(secret: string, counter: number, digits: number): string {
  const counterBuffer = Buffer.alloc(8);
  counterBuffer.writeBigUInt64BE(BigInt(counter));
  const hmac = createHmac('sha1', base32Decode(secret)).update(counterBuffer).digest();
  const offset = hmac[hmac.length - 1] & 0x0f;
  const binary =
    ((hmac[offset] & 0x7f) << 24) |
    ((hmac[offset + 1] & 0xff) << 16) |
    ((hmac[offset + 2] & 0xff) << 8) |
    (hmac[offset + 3] & 0xff);
  return String(binary % 10 ** digits).padStart(digits, '0');
}

export function generateRecoveryCodes(count = 10): string[] {
  const codes = new Set<string>();
  while (codes.size < count) {
    const bytes = randomBytes(5);
    const value = bytes.readUInt32BE(0) % 100000;
    codes.add(String(value).padStart(5, '0'));
  }
  return [...codes];
}

export function buildOtpauthUri(secret: string, accountEmail: string): string {
  const label = encodeURIComponent(`Rexora:${accountEmail}`);
  return `otpauth://totp/${label}?secret=${secret}&issuer=Rexora&algorithm=SHA1&digits=6&period=30`;
}

function base32Decode(input: string): Buffer {
  const normalized = input.toUpperCase().replace(/[^A-Z2-7]/g, '');
  let bits = 0;
  let value = 0;
  const bytes: number[] = [];
  for (const char of normalized) {
    value = (value << 5) | BASE32_ALPHABET.indexOf(char);
    bits += 5;
    if (bits >= 8) {
      bytes.push((value >>> (bits - 8)) & 0xff);
      bits -= 8;
    }
  }
  return Buffer.from(bytes);
}
