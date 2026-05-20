const inMemoryStore = new Map<string, { count: number; resetAt: number }>()

interface RateLimitResult {
  allowed: boolean
  remaining: number
  resetInSeconds: number
}

let redisClient: { incr: (key: string) => Promise<number>; expire: (key: string, seconds: number) => Promise<0 | 1>; ttl: (key: string) => Promise<number> } | null = null

async function getRedisClient() {
  if (redisClient !== null) return redisClient

  const url = process.env.UPSTASH_REDIS_REST_URL
  const token = process.env.UPSTASH_REDIS_REST_TOKEN

  if (!url || !token) {
    redisClient = null as never
    return null
  }

  const { Redis } = await import('@upstash/redis')
  const redis = new Redis({ url, token })
  redisClient = redis
  return redis
}

export async function rateLimit(
  identifier: string,
  maxAttempts: number,
  windowSeconds: number,
): Promise<RateLimitResult> {
  const redis = await getRedisClient()

  if (redis) {
    const key = `ratelimit:${identifier}`
    const current = await redis.incr(key)
    if (current === 1) {
      await redis.expire(key, windowSeconds)
    }
    const ttl = await redis.ttl(key)
    return {
      allowed: current <= maxAttempts,
      remaining: Math.max(0, maxAttempts - current),
      resetInSeconds: Math.max(0, ttl),
    }
  }

  const now = Date.now()
  const record = inMemoryStore.get(identifier)

  if (!record || now > record.resetAt) {
    inMemoryStore.set(identifier, { count: 1, resetAt: now + windowSeconds * 1000 })
    return { allowed: true, remaining: maxAttempts - 1, resetInSeconds: windowSeconds }
  }

  record.count++
  return {
    allowed: record.count <= maxAttempts,
    remaining: Math.max(0, maxAttempts - record.count),
    resetInSeconds: Math.max(0, Math.ceil((record.resetAt - now) / 1000)),
  }
}

export function getIp(req: Request): string {
  return (
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    req.headers.get('x-real-ip') ||
    'unknown'
  )
}
