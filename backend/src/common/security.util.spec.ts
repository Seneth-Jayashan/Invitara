import { describe, expect, it } from 'vitest';
import {
  constantTimeEquals,
  createEventSlug,
  escapeIcsText,
  generateSecureToken,
  hashAccessPin,
  sanitizeExternalUrl,
  signPassPayload,
  verifyAccessPin,
  verifySignedPassPayload,
} from './security.util.js';

describe('security.util', () => {
  it('performs constant-time comparison accurately', () => {
    expect(constantTimeEquals('secret-token', 'secret-token')).toBe(true);
    expect(constantTimeEquals('secret-token', 'secret-tokem')).toBe(false);
    expect(constantTimeEquals('short', 'much-longer')).toBe(false);
  });

  it('hashes and verifies event access PINs with per-salt scrypt', () => {
    const hashA = hashAccessPin('2026');
    const hashB = hashAccessPin('2026');
    expect(hashA).not.toBe(hashB);
    expect(verifyAccessPin('2026', hashA)).toBe(true);
    expect(verifyAccessPin('9999', hashA)).toBe(false);
  });

  it('rejects unsafe URL schemes and preserves valid http/https URLs', () => {
    expect(sanitizeExternalUrl('https://invitara.app/venue?id=1')).toBe(
      'https://invitara.app/venue?id=1',
    );
    expect(sanitizeExternalUrl('javascript:alert(1)')).toBeNull();
    expect(sanitizeExternalUrl('data:text/html,<script>alert(1)</script>')).toBeNull();
    expect(sanitizeExternalUrl('not a url')).toBeNull();
  });

  it('signs and verifies tamper-evident QR pass tokens', () => {
    const token = generateSecureToken(16);
    const signed = signPassPayload(token, 'unit-test-secret');
    expect(verifySignedPassPayload(signed, 'unit-test-secret')).toBe(token);
    expect(verifySignedPassPayload(`${signed}tampered`, 'unit-test-secret')).toBeNull();
    expect(verifySignedPassPayload(signed, 'wrong-secret')).toBeNull();
  });

  it('builds URL-safe slugs and escapes ICS strings', () => {
    const slug = createEventSlug("Aria & Liam's Gala!");
    expect(slug).toMatch(/^aria-liam-s-gala-[0-9a-f]{6}$/);
    expect(escapeIcsText('Hello, World;\nLine 2')).toBe(
      'Hello\\, World\\;\\nLine 2',
    );
  });
});

