import { z } from 'zod'

export const passwordSchema = z
  .string()
  .min(8, { message: 'Password must be at least 8 characters' })
  .regex(/[A-Z]/, { message: 'Must contain at least one uppercase letter' })
  .regex(/[0-9]/, { message: 'Must contain at least one number' })
  .regex(/[^A-Za-z0-9]/, { message: 'Must contain at least one special character' })
