import { z } from 'zod'

const envSchema = z.object({
  DATABASE_URL: z.string().url(),
  NEXTAUTH_SECRET: z.string().min(64),
  NEXTAUTH_URL: z.string().url(),
  SMTP_HOST: z.string().min(1),
  SMTP_PORT: z.string().regex(/^\d+$/),
  SMTP_USER: z.string().min(1),
  SMTP_PASS: z.string().min(1),
  UPSTASH_REDIS_REST_URL: z.string().url().optional(),
  UPSTASH_REDIS_REST_TOKEN: z.string().min(1).optional(),
})

const parsed = envSchema.safeParse(process.env)

if (!parsed.success) {
  console.error('[ENV_ERROR] Invalid environment variables:', parsed.error.flatten().fieldErrors)
  process.exit(1)
}

const isProduction = process.env.NODE_ENV === 'production'

if (isProduction && (!process.env.UPSTASH_REDIS_REST_URL || !process.env.UPSTASH_REDIS_REST_TOKEN)) {
  console.warn('[ENV_WARN] UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN should be set in production for rate limiting to work. Rate limiting will fall back to in-memory store, which is not effective in serverless deployments.')
}

export const env = parsed.data
