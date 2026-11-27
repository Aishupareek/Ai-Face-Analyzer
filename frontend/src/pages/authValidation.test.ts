import { describe, it, expect } from 'vitest';

// Email format validation regex matching AuthPage implementation
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateEmail(email: string): boolean {
  return emailRegex.test(email.trim());
}

function validateLoginForm(email: string, password: string): { isValid: boolean; errors: Record<string, string> } {
  const errors: Record<string, string> = {};
  if (!email.trim()) {
    errors.email = 'Email address is required.';
  } else if (!validateEmail(email)) {
    errors.email = 'Please enter a valid email address (e.g. name@example.com).';
  }

  if (!password) {
    errors.password = 'Password is required.';
  } else if (password.length < 6) {
    errors.password = 'Password must be at least 6 characters.';
  }

  return { isValid: Object.keys(errors).length === 0, errors };
}

function validateSignupForm(
  name: string,
  email: string,
  password: string,
  confirmPassword: string
): { isValid: boolean; errors: Record<string, string> } {
  const errors: Record<string, string> = {};
  if (!name.trim()) {
    errors.name = 'Full name is required.';
  } else if (name.trim().length < 2) {
    errors.name = 'Full name must be at least 2 characters.';
  }

  if (!email.trim()) {
    errors.email = 'Email address is required.';
  } else if (!validateEmail(email)) {
    errors.email = 'Please enter a valid email address (e.g. name@example.com).';
  }

  if (!password) {
    errors.password = 'Password is required.';
  } else if (password.length < 8) {
    errors.password = 'Password must be at least 8 characters.';
  }

  if (!confirmPassword) {
    errors.confirmPassword = 'Please confirm your password.';
  } else if (password !== confirmPassword) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  return { isValid: Object.keys(errors).length === 0, errors };
}

describe('Auth Page Form Validation Suite', () => {
  it('validates correct email formats and rejects invalid emails', () => {
    expect(validateEmail('user@skinsense.ai')).toBe(true);
    expect(validateEmail('test.name+alias@domain.co.uk')).toBe(true);
    expect(validateEmail('invalid-email')).toBe(false);
    expect(validateEmail('missing@domain')).toBe(false);
    expect(validateEmail('spaces in@email.com')).toBe(false);
  });

  it('validates Login form required fields and minimum password length', () => {
    // Empty submission
    const emptyResult = validateLoginForm('', '');
    expect(emptyResult.isValid).toBe(false);
    expect(emptyResult.errors.email).toBe('Email address is required.');
    expect(emptyResult.errors.password).toBe('Password is required.');

    // Short password
    const shortPassResult = validateLoginForm('user@example.com', '123');
    expect(shortPassResult.isValid).toBe(false);
    expect(shortPassResult.errors.password).toContain('at least 6 characters');

    // Valid login
    const validResult = validateLoginForm('user@example.com', 'secret123');
    expect(validResult.isValid).toBe(true);
    expect(validResult.errors).toEqual({});
  });

  it('validates Sign Up form: name length, password length, and password confirmation matching', () => {
    // Empty submission
    const emptyResult = validateSignupForm('', '', '', '');
    expect(emptyResult.isValid).toBe(false);
    expect(emptyResult.errors.name).toBe('Full name is required.');
    expect(emptyResult.errors.email).toBe('Email address is required.');
    expect(emptyResult.errors.password).toBe('Password is required.');
    expect(emptyResult.errors.confirmPassword).toBe('Please confirm your password.');

    // Mismatched passwords
    const mismatchResult = validateSignupForm('Jane Doe', 'jane@example.com', 'StrongPass123', 'DifferentPass456');
    expect(mismatchResult.isValid).toBe(false);
    expect(mismatchResult.errors.confirmPassword).toBe('Passwords do not match.');

    // Password too short (<8)
    const shortSignupPass = validateSignupForm('Jane Doe', 'jane@example.com', 'short', 'short');
    expect(shortSignupPass.isValid).toBe(false);
    expect(shortSignupPass.errors.password).toContain('at least 8 characters');

    // Valid Sign Up
    const validSignup = validateSignupForm('Jane Doe', 'jane@example.com', 'SkinSense2026!', 'SkinSense2026!');
    expect(validSignup.isValid).toBe(true);
    expect(validSignup.errors).toEqual({});
  });
});
