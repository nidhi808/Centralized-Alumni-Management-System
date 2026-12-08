import rateLimit from 'express-rate-limit';

/**
 * General API Limiter: 100 requests per 15 minutes per IP
 */
export const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'TooManyRequests',
    message: 'Too many requests from this IP. Please try again after 15 minutes.'
  }
});

/**
 * Strict OTP Send Limiter: 5 OTP requests per 15 minutes per IP
 * Protects Gmail SMTP daily quota and prevents mail-bombing attacks.
 */
export const otpSendLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'TooManyOtpRequests',
    message: 'Too many OTP requests from this device. Please wait 15 minutes before requesting a new code.'
  }
});

/**
 * OTP Verification Limiter: 10 verify attempts per 15 minutes per IP
 * Mitigates automated brute-force attacks against the 6-digit OTP code.
 */
export const otpVerifyLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'TooManyVerifyAttempts',
    message: 'Too many incorrect verification attempts. Please wait 15 minutes before retrying.'
  }
});

/**
 * Login Attempt Tracker Limiter: 30 requests per 15 minutes per IP
 */
export const loginAttemptLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'TooManyLoginChecks',
    message: 'Too many authentication attempts from this network. Please wait before retrying.'
  }
});
