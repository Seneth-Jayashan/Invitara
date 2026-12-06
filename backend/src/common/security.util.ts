import {
  createHmac,
  randomBytes,
  scryptSync,
  timingSafeEqual,
} from 'node:crypto';

/**
 * Constant-time string equality check to prevent timing attacks on secrets/PINs.
 */
export function constantTimeEquals(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) {
    // Run dummy comparison against self so timing does not leak length mismatch
    timingSafeEqual(bufA, bufA);
    return false;
  }
  return timingSafeEqual(bufA, bufB);
}

/**
 * Generates an unguessable URL-safe cryptographic token.
 */
export function generateSecureToken(byteLength = 24): string {
  return randomBytes(byteLength).toString('base64url');
}

/**
 * Hashes an event access PIN using scrypt with a random 16-byte salt.
 */
export function hashAccessPin(pin: string): string {
  const salt = randomBytes(16).toString('hex');
  const derived = scryptSync(pin, salt, 32).toString('hex');
  return `${salt}:${derived}`;
}

/**
 * Verifies a user-provided access PIN against a stored `salt:hash` value.
 */
export function verifyAccessPin(pin: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;
  const derivedHex = scryptSync(pin, salt, 32).toString('hex');
  return constantTimeEquals(derivedHex, expectedHex);
}

/**
 * Produces a URL-safe slug with a short random suffix to avoid collisions.
 */
export function createEventSlug(title: string): string {
  const base = title
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  const suffix = randomBytes(3).toString('hex');
  return `${base || 'event'}-${suffix}`;
}

/**
 * Validates that a user-supplied URL uses an allowed web protocol (http/https)
 * and rejects dangerous schemes such as `javascript:` or `data:`.
 */
export function sanitizeExternalUrl(rawUrl: string | undefined | null): string | null {
  if (!rawUrl) return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

/**
 * Signs an event pass token with HMAC-SHA256 for tamper-evident QR verification.
 */
export function signPassPayload(token: string, secret: string): string {
  const sig = createHmac('sha256', secret).update(token).digest('base64url');
  return `${token}.${sig}`;
}

/**
 * Verifies an HMAC-signed pass token and returns the underlying token if valid.
 */
export function verifySignedPassPayload(
  signedValue: string,
  secret: string,
): string | null {
  const dotIdx = signedValue.lastIndexOf('.');
  if (dotIdx <= 0) return null;
  const token = signedValue.slice(0, dotIdx);
  const providedSig = signedValue.slice(dotIdx + 1);
  const expectedSig = createHmac('sha256', secret)
    .update(token)
    .digest('base64url');
  return constantTimeEquals(providedSig, expectedSig) ? token : null;
}

/**
 * Escapes text fields for RFC 5545 iCalendar (.ics) output.
 */
export function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,');
}

