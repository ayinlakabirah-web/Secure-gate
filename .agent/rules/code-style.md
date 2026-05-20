---
trigger: always_on
---

# Code Style Rules — SecureGate

> Agent rule file. Read this before writing any TypeScript, API logic, or validation code.

---

## Language & Runtime

- TypeScript **strict mode** is always on — no `any`, no `@ts-ignore`
- Target: ES2022+, Node.js 18+
- All files use `.ts` or `.tsx` extensions
- No JavaScript files — even config files use TypeScript where supported

---

## Naming Conventions

| Thing | Convention | Example |
|---|---|---|
| Files | kebab-case | `rate-limit.ts`, `verify-email.ts` |
| React components | PascalCase | `LoginForm.tsx`, `AuthCard.tsx` |
| Functions | camelCase | `generateToken()`, `hashPassword()` |
| Constants | SCREAMING_SNAKE_CASE | `TOKEN_EXPIRY_HOURS`, `SALT_ROUNDS` |
| Types / Interfaces | PascalCase | `UserSession`, `VerifyEmailPayload` |
| Zod schemas | camelCase + `Schema` suffix | `loginSchema`, `resetPasswordSchema` |
| API routes | lowercase, kebab-case folders | `/api/forgot-password/route.ts` |
| Environment variables | SCREAMING_SNAKE_CASE | `SMTP_HOST`, `NEXTAUTH_SECRET` |

---

## TypeScript Rules

**Always type function signatures explicitly:**
```ts
// ✅ Correct
async function sendVerificationEmail(email: string, token: string): Promise<void> {}

// ❌ Wrong
async function sendVerificationEmail(email, token) {}
```

**Never use `any` — use `unknown` and narrow it:**
```ts
// ✅ Correct
function parseBody(data: unknown): LoginPayload {
  return loginSchema.parse(data)
}

// ❌ Wrong
function parseBody(data: any) {}
```

**Always type API responses:**
```ts
type ApiResponse<T = null> = {
  success: boolean
  message: string
  data?: T
}
```

**Use `type` for shapes, `interface` for extensible contracts:**
```ts
type TokenPayload = { token: string; userId: string }
interface EmailOptions { to: string; subject: string; html: string }
```

---

## Validation with Zod

All incoming data — request bodies, query params, environment variables — must be validated with Zod **before** use.

**Schema location:** `src/lib/validations/`

**Pattern:**
```ts
import { z } from 'zod'

export const loginSchema = z.object({
  email: z.string().email({ message: 'Invalid email address' }),
  password: z.string().min(8, { message: 'Password must be at least 8 characters' }),
})

export type LoginInput = z.infer<typeof loginSchema>
```

**In API routes — always parse, never trust:**
```ts
const body = await req.json()
const result = loginSchema.safeParse(body)

if (!result.success) {
  return Response.json(
    { success: false, message: 'Invalid input', errors: result.error.flatten().fieldErrors },
    { status: 400 }
  )
}

const { email, password } = result.data
```

**Password rules (enforced via Zod):**
- Minimum 8 characters
- At least one uppercase letter
- At least one number
- At least one special character

```ts
export const passwordSchema = z
  .string()
  .min(8)
  .regex(/[A-Z]/, 'Must contain at least one uppercase letter')
  .regex(/[0-9]/, 'Must contain at least one number')
  .regex(/[^A-Za-z0-9]/, 'Must contain at least one special character')
```

---

## Error Handling

**API routes must never leak internal details:**

```ts
// ✅ Safe — vague on purpose
return Response.json({ success: false, message: 'Invalid credentials' }, { status: 401 })

// ❌ Dangerous — reveals system state
return Response.json({ success: false, message: 'No user found with that email' }, { status: 401 })
```

**Use try/catch on all async operations:**
```ts
try {
  await db.user.create({ data: { ... } })
} catch (error) {
  console.error('[REGISTER_ERROR]', error)
  return Response.json({ success: false, message: 'Something went wrong' }, { status: 500 })
}
```

**Log errors server-side with context tags:**
```ts
console.error('[VERIFY_EMAIL_ERROR]', error)
console.error('[RESET_PASSWORD_ERROR]', error)
console.error('[RATE_LIMIT_ERROR]', error)
```

Never `console.log` in production code paths. Use tagged `console.error` only.

---

## Async/Await

- Always use `async/await` — never `.then()` chains
- Always `await` Prisma calls — never fire-and-forget
- Always `await` email sends and handle failures gracefully

---

## Constants

Define magic numbers and strings as named constants in `lib/`:

```ts
// lib/constants.ts
export const SALT_ROUNDS = 12
export const VERIFICATION_TOKEN_EXPIRY_MINUTES = 15
export const RESET_TOKEN_EXPIRY_HOURS = 1
export const RATE_LIMIT_LOGIN_MAX = 5
export const RATE_LIMIT_LOGIN_WINDOW_SECONDS = 600
```

Never write `12` or `15` inline. Always reference a named constant.

---

## Imports

- Use absolute imports via `@/` path alias — never relative `../../`
- Group imports: external packages → internal lib → types → styles

```ts
// ✅ Correct
import { z } from 'zod'
import { db } from '@/lib/db'
import { loginSchema } from '@/lib/validations/auth'
import type { LoginInput } from '@/lib/validations/auth'
```

---

## Comments

Write comments that explain **why**, not **what**:

```ts
// ✅ Useful
// Return the same success response even if the email doesn't exist
// to prevent email enumeration attacks
return Response.json({ success: true, message: 'If that email exists, a link has been sent.' })

// ❌ Useless
// Return response
return Response.json({ ... })
```

---

## File Length

- API route files: max ~80 lines (delegate logic to `lib/`)
- `lib/` helper files: max ~120 lines
- Component files: max ~150 lines
- If a file exceeds these limits, split it

---

## Forbidden Patterns

| Pattern | Reason |
|---|---|
| `process.env.X` without validation | Fails silently at runtime |
| `console.log` in route handlers | Leaks data in production logs |
| `catch (e) {}` with empty body | Swallows errors silently |
| `any` type | Defeats TypeScript entirely |
| Inline SQL or raw queries | Use Prisma only |
| Hardcoded tokens or secrets | Security violation |
| `res.status(200).json({ error: ... })` | Status code contradicts body |