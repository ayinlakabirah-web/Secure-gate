---
trigger: always_on
---

# Security Rules — SecureGate

> Agent rule file. Read this before writing auth, rate-limiting, or secrets-handling code.

---

## Authentication Constraints

- Hash all passwords with bcrypt — exactly 12 salt rounds
- Never store or log plaintext passwords — at rest, in transit, or in logs
- Never reveal whether a specific email is registered — use generic error messages for login, signup, and password reset
- Return the same response time regardless of whether the email exists (use a constant-time comparison where feasible)

---

## Rate Limiting

- **Login endpoint:** max 5 attempts per IP in a 10-minute sliding window
- **Forgot-password endpoint:** rate-limited (stricter than login)
- Use Upstash Redis as the rate-limit store
- Rate-limit key format: `ratelimit:{identifier}:{endpoint}`
- On rate-limit hit: return HTTP 429 with a `Retry-After` header; never reveal attempt counts

---

## Error Handling

- Never leak stack traces, database errors, or internal state in API responses
- Log internal errors server-side with a context tag (e.g. `[LOGIN_ERROR]`, `[RATE_LIMIT_ERROR]`)
- All API responses follow the shape: `{ success: boolean, message: string, data?: T }`
- Use `safeParse` from Zod — never `parse` — so validation errors are caught without throwing

---

## Secrets & Environment Variables

- All secrets go in `.env.local` — never committed
- Validate all environment variables at startup using Zod (pattern in `lib/env.ts`)
- Required variables: `DATABASE_URL`, `NEXTAUTH_SECRET`, `NEXTAUTH_URL`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`
- Never hardcode tokens, API keys, or secrets anywhere in code
- If a required env var is missing, the app must fail fast at startup — not at runtime

---

## Security Headers

Configure in `next.config.js`:

| Header | Value |
|---|---|
| `X-Frame-Options` | `DENY` |
| `X-Content-Type-Options` | `nosniff` |
| `Referrer-Policy` | `strict-origin-when-cross-origin` |
| `Strict-Transport-Security` | `max-age=63072000; includeSubDomains; preload` |

---

## Token Security

- Verification tokens: expire after 15 minutes, single-use, deleted after verification
- Password reset tokens: expire after 1 hour, single-use, marked `used` after reset
- Generate tokens using `crypto.randomBytes(32)` — never `Math.random()` or UUIDs for security-sensitive tokens
- Tokens must be unpredictable, URL-safe, and hashed in the database where feasible

---

## Engineering Principles

| Principle | Application |
|---|---|
| Murphy's Law | Assume every request is malicious; every DB call can fail; every email can bounce |
| Defensive Programming | Validate everything, trust nothing — even your own database |
| Kerckhoffs's Principle | Security depends on the secret key, not on hiding the system design |
| Least Surprise | Return consistent, predictable responses; no side effects without documentation |
| Least Privilege | Query only the fields you need; never fetch entire objects when you need one column |
