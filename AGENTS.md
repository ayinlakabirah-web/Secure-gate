# AGENTS.md — SecureGate AI Agent Context

> This file is the entry point for any AI agent (e.g. Antigravity) working on the SecureGate project.
> It defines what is being built, how to behave, and where to find detailed rules.

---

## What Is SecureGate?

SecureGate is a standalone authentication and security application built as a live assessment for the **Design to MVP Bootcamp**. It is not a full product — it is a focused, production-quality demonstration of identity and access management (IAM) principles.

The goal is to prove deep understanding of:
- Secure authentication architecture
- Defensive programming
- Clean, maintainable, production-ready engineering

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js (App Router) |
| Language | TypeScript |
| ORM | Prisma |
| Database | MySQL |
| Auth | NextAuth.js |
| Email | Nodemailer |
| Password Hashing | bcryptjs |
| Validation | Zod |
| Rate Limiting | Upstash Redis |
| Styling | Tailwind CSS |
| Deployment | Vercel |

---

## Features to Build

1. Sign Up
2. Login
3. Email Verification
4. Protected Dashboard
5. Forgot Password
6. Reset Password
7. Logout
8. Password Hashing
9. Rate Limiting
10. Secure Session Handling

---

## Build Phases

Build **incrementally**, one phase at a time. Do not scaffold everything at once.

| Phase | Scope |
|---|---|
| 1 | Scaffold & Database Schema |
| 2 | Authentication Core |
| 3 | Email Verification Flow |
| 4 | Forgot Password Flow |
| 5 | Security Hardening |
| 6 | UI Polish & Deployment |
| 7 | REFLECTION.md |

---

## Rule Files

All agent rules live in `.agent/rules/`. Read these before writing any code.

| File | Purpose |
|---|---|
| `.agent/rules/architecture.md` | Folder structure, routing, module boundaries |
| `.agent/rules/code-style.md` | TypeScript, naming, validation, error handling |
| `.agent/rules/design-system.md` | Tailwind usage, UI components, design tokens |
| `.agent/rules/security.md` | Auth constraints, secrets, rate limiting, hashing |

---

## Agent Behaviour

- Build **phase by phase** — do not jump ahead
- Ask for clarification before making assumptions on security-critical logic
- Never hardcode secrets, tokens, or API keys
- Never expose internal error details in API responses
- Always validate input server-side with Zod before touching the database
- Follow the principle of **least surprise** — write code the next developer can read without confusion
- Apply **defensive programming** — assume all input is malicious until proven otherwise
- Write code as though **Murphy's Law is always active** — if something can break, handle it

---

## Deliverables

- [ ] Working Next.js app with all 10 auth features
- [ ] Prisma schema with User, VerificationToken, PasswordResetToken models
- [ ] API routes for each auth flow
- [ ] Middleware protecting `/dashboard`
- [ ] Rate-limited login and forgot-password endpoints
- [ ] Email flows via Nodemailer
- [ ] Security headers in `next.config.js`
- [ ] Environment variables documented (never committed)
- [ ] `REFLECTION.md` answering all 15 engineering law questions