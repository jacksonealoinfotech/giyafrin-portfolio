import { z } from 'zod';

export const emailSchema = z
  .string()
  .trim()
  .min(1, 'Email address is required')
  .pipe(z.email('Enter a valid email address'));

export const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .max(128, 'Password must not exceed 128 characters')
  .regex(/[A-Z]/, 'Password must include at least one uppercase letter')
  .regex(/[a-z]/, 'Password must include at least one lowercase letter')
  .regex(/[0-9]/, 'Password must include at least one number');

export const loginPasswordSchema = z
  .string()
  .min(1, 'Password is required')
  .max(128, 'Password must not exceed 128 characters');

export const fullNameSchema = z
  .string()
  .trim()
  .min(2, 'Full name must be at least 2 characters')
  .max(100, 'Full name must not exceed 100 characters');

export function requiredStringSchema(fieldLabel: string, minLength = 1, maxLength = 255) {
  return z
    .string()
    .trim()
    .min(minLength, `${fieldLabel} is required`)
    .max(maxLength, `${fieldLabel} must not exceed ${maxLength} characters`);
}
