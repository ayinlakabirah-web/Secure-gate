---
trigger: always_on
---

# Architecture Rules — SecureGate

> Agent rule file. Read this before creating folders, files, routes, or modules.

---

## App Router Structure

SecureGate uses the **Next.js App Router**. All routing lives under `src/app/`.

```
src/
├── app/
│   ├── (auth)/                         # Route group — no layout chrome
│   │   ├── login/
│   │   │   └── page.tsx
│   │   ├── signup/
│   │   │   └── page.tsx
│   │   ├── verify-email/
│   │   │   └── page.tsx
│   │   ├── forgot-password/
│   │   │   └── page.tsx
│   │   └── reset-password/
│   │       └── page.tsx
│   ├── dashboard/
│   │   └── page.tsx                    # Protected — middleware enforces auth
│   ├── api/
│   │   ├── auth/
│   │   │   └── [...nextauth]/
│   │   │       └── route.ts            # NextAuth handler
│   │   ├── register/
│   │   │   └── route.ts
│   │   ├── verify-email/
│   │   │   └── route.ts
│   │   ├── forgot-password/
│   │   │   └── route.ts
│   │   └── reset-password/
│   │       └── route.ts
│   ├── layout.tsx
│   └── page.tsx                        # Root redirect → /login
├── components/
│   ├── ui/                             # Reusable primitives (Button, Input, etc.)
│   └── auth/                           # Auth-specific forms and wrappers
├── lib/
│   ├── auth.ts                         # NextAuth config and options
│   ├── db.ts                           # Prisma client singleton
│   ├── email.ts                        # Nodemailer emailer sender
│   ├── rate-limit.ts                   # Upstash Redis rate limiter
│   ├── tokens.ts                       # Token generation and validation helpers
│   └── validations/
│       ├── auth.ts                     # Zod schemas for auth forms
│       └── password.ts                 # Zod schemas for password rules
├── middleware.ts                       # Route protection and redirect logic
├── prisma/
│   └── schema.prisma
├── types/
│   └── next-auth.d.ts                  # NextAuth session type extensions
└── .env.local                          # Never committed
```

---

## Routing Rules

- The `(auth)` route group uses parentheses to group pages without affecting the URL path
- `/dashboard` is the only protected route — middleware handles the redirect
- All API routes return JSON — never HTML
- The root `/` page redirects to `/login` if unauthenticated, `/dashboard` if authenticated
- Dynamic segments (e.g. `?token=...`) are query params, not path segments, for token flows

---

## Middleware

`middleware.ts` sits at the root of `src/`. It must:

- Protect `/dashboard` — redirect to `/login` if no valid session
- Allow all `/api/auth/*` routes to pass through without checks
- Allow all `(auth)` pages to pass through without checks
- Not leak session details in redirect URLs

```ts
// Pattern: match protected paths explicitly, not with a wildcard catch-all
export const config = {
  matcher: ['/dashboard/:path*'],
}
```

---

## Prisma Schema Models (MySQL + XAMPP)

Three models are required at minimum:

```prisma
model User {
  id                String    @id @default(cuid())
  email             String    @unique
  password          String    // bcrypt hash — never plaintext
  emailVerified     DateTime?
  createdAt         DateTime  @default(now())
  updatedAt         DateTime  @updatedAt

  verificationTokens  VerificationToken[]
  passwordResetTokens PasswordResetToken[]
}

model VerificationToken {
  id        String   @id @default(cuid())
  token     String   @unique
  userId    String
  expiresAt DateTime
  createdAt DateTime @default(now())

  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
}

model PasswordResetToken {
  id        String   @id @default(cuid())
  token     String   @unique
  userId    String
  expiresAt DateTime
  used      Boolean  @default(false)
  createdAt DateTime @default(now())

  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
}
```

---

## Module Boundaries

| Module | Responsibility | Must NOT |
|---|---|---|
| `lib/auth.ts` | NextAuth config, session callbacks | Contain business logic |
| `lib/db.ts` | Prisma client export (singleton) | Open multiple connections |
| `lib/email.ts` | Send emails via Nodemailer | Know about DB or tokens |
| `lib/tokens.ts` | Generate and validate tokens | Send emails or hash passwords |
| `lib/rate-limit.ts` | Check and enforce rate limits | Know about auth logic |
| `app/api/*` | Handle HTTP — validate, call lib, respond | Contain business logic inline |
| `components/` | Render UI | Directly call Prisma or mutate DB |

---

## API Route Pattern

Every API route follows this structure:

```ts
export async function POST(req: Request) {
  // 1. Rate limit check (if applicable)
  // 2. Parse and validate body with Zod
  // 3. Business logic via lib/ helpers
  // 4. Return sanitised JSON response
}
```

No business logic lives directly in route handlers — delegate to `lib/`.

---

## Environment Variables

All secrets live in `.env.local`. Never committed. Required variables:

```
DATABASE_URL=
NEXTAUTH_SECRET=
NEXTAUTH_URL=
SMTP_HOST=
SMTP_PORT=
SMTP_USER=
SMTP_PASS=
UPSTASH_REDIS_REST_URL=
UPSTASH_REDIS_REST_TOKEN=
```

Document these in `.env.example` with placeholder values only.

---

## YAGNI Enforcement

- Do not build role-based access control (RBAC) — not required
- Do not build OAuth providers — not in scope
- Do not build user profile editing — not in scope
- Do not add a database admin panel
- Do not build multi-tenancy

Build only what the feature list requires. Every addition is scope creep.