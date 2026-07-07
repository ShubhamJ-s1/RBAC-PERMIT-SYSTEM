/**
 * utils/validators.js
 * Shared validation helpers used by Register.jsx, CreateUser.jsx, and
 * anywhere else user-identity data is captured. Centralized so the rules
 * (and their error copy) stay consistent across the app.
 */

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Accepts optional +country code, 10-15 digits total, optional spaces/dashes.
export const PHONE_REGEX = /^\+?[0-9]{1,4}[\s-]?[0-9]{6,12}$/;

// At least 8 chars, one uppercase, one lowercase, one number, one special char.
export const STRONG_PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^\w\s]).{8,}$/;

export function isValidEmail(value = '') {
  return EMAIL_REGEX.test(value.trim());
}

export function isValidPhone(value = '') {
  return PHONE_REGEX.test(value.trim());
}

export function isStrongPassword(value = '') {
  return STRONG_PASSWORD_REGEX.test(value);
}

export const PASSWORD_HINT =
  'Minimum 8 characters, including one uppercase letter, one lowercase letter, one number, and one special character.';
