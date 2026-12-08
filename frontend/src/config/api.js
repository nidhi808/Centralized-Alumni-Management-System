/**
 * Centralized API endpoint & URL security configuration
 */
export const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/+$/, '');

/**
 * Sanitizes user-supplied external links to block javascript:, data:, or vbscript: URI schemes.
 * Prepends https:// for bare domain inputs (e.g. "linkedin.com/in/user").
 */
export function safeExternalUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return '#';
  const trimmed = rawUrl.trim();
  if (!trimmed) return '#';

  const normalized = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : trimmed.includes(':')
      ? ''
      : `https://${trimmed}`;

  if (!normalized) return '#';

  try {
    const parsed = new URL(normalized);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return '#';
  } catch {
    return '#';
  }
}
