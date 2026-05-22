export interface RateLimitResult {
  allowed: boolean
  remaining: number
  resetInSeconds: number
}

const inMemoryStore = new Map<string, { count: number; resetAt: number }>()

export async function rateLimit(
  identifier: string,
  maxAttempts: number,
  windowSeconds: number,
): Promise<RateLimitResult> {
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
