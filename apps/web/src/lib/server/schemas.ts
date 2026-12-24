// Server-only. Shared field rules for the account routes (requirements §10.5: size limits on every field).
import { z } from 'zod';

export const Email = z.email({ message: 'Enter a valid email address.' }).max(254, 'That email is too long.');
export const NewPassword = z.string().min(10, 'Use at least 10 characters for the password.').max(128, 'That password is too long.');
export const AnyPassword = z.string().min(1, 'Enter your password.').max(128);
export const Token = z.string().min(20).max(100);

/** Usernames (decision D25): 3–30 characters, letters, digits, dot, dash or underscore; compared lower-cased. */
const RESERVED = new Set(['admin', 'administrator', 'root', 'support', 'help', 'astromihira', 'grahavaani', 'system', 'null', 'undefined']);
export const Username = z.string().trim().toLowerCase()
  .min(3, 'Use at least 3 characters for the username.')
  .max(30, 'Use at most 30 characters for the username.')
  .regex(/^[a-z0-9][a-z0-9._-]*$/, 'Use only letters, numbers, dot, dash or underscore, starting with a letter or number.')
  .refine((u) => !RESERVED.has(u), 'That username is not available. Try another.');
export const AnyUsername = z.string().trim().toLowerCase().min(1, 'Enter your username.').max(30);
/** Sign-up username is optional (D25): empty means "make one from my email". */
export const OptionalUsername = z.preprocess((v) => (typeof v === 'string' && v.trim() === '' ? undefined : v), Username.optional());
/** The sign-in box takes a username or an email address. */
export const LoginId = z.string().trim().toLowerCase().min(1, 'Enter your username or email.').max(254);
