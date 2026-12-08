import { createHmac, timingSafeEqual } from 'node:crypto';

const getSigningSecret = () => {
  return (
    process.env.TOKEN_SIGNING_SECRET ||
    process.env.ADMIN_EMAIL_PASS ||
    process.env.FIREBASE_PROJECT_ID ||
    'alumniconnexie-fallback-signing-key'
  );
};

/**
 * Escapes HTML special characters to prevent HTML injection in outbound emails.
 */
export function escapeHtml(input) {
  if (input === null || input === undefined) return '';
  return String(input)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Normalizes email addresses consistently across auth/OTP/lockout modules.
 */
export function normalizeEmail(email) {
  return typeof email === 'string' ? email.trim().toLowerCase() : '';
}

/**
 * Creates a compact HMAC-SHA256 signed verification token (base64url payload + sig).
 */
export function signVerificationToken(payloadObj) {
  const payload = Buffer.from(JSON.stringify(payloadObj), 'utf8').toString('base64url');
  const sig = createHmac('sha256', getSigningSecret()).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

/**
 * Verifies an HMAC-SHA256 signed token using constant-time comparison.
 */
export function verifyVerificationToken(token) {
  if (!token || typeof token !== 'string' || !token.includes('.')) {
    return null;
  }
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return null;

  const expectedSig = createHmac('sha256', getSigningSecret()).update(payload).digest('base64url');
  const sigBuf = Buffer.from(sig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');

  if (sigBuf.length !== expectedBuf.length || !timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (parsed.exp && Date.now() > parsed.exp) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

/**
 * Generates an HMAC-SHA256 cryptographic signature for donation receipt integrity.
 */
export function createReceiptSignature(donationPayload) {
  const canonical = `${donationPayload.donorId}|${donationPayload.amount}|${donationPayload.category}|${donationPayload.issuedAt}`;
  return createHmac('sha256', getSigningSecret()).update(canonical).digest('hex');
}
