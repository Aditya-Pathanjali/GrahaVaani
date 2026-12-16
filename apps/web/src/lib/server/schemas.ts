// Server-only. Shared field rules for the account routes (requirements §10.5: size limits on every field).
import { z } from 'zod';

export const Email = z.email({ message: 'Enter a valid email address.' }).max(254, 'That email is too long.');
export const NewPassword = z.string().min(10, 'Use at least 10 characters for the password.').max(128, 'That password is too long.');
export const AnyPassword = z.string().min(1, 'Enter your password.').max(128);
export const Token = z.string().min(20).max(100);
