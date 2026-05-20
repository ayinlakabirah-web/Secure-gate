# deployment.skill.md

# Deployment Skill

## Purpose
Deploy SecureGate securely to production using Vercel.

## Responsibilities
- Configure environment variables
- Deploy production build
- Verify live authentication flows
- Protect secrets

## Stack
- Vercel
- GitHub

## Required Environment Variables
- DATABASE_URL
- NEXTAUTH_SECRET
- NEXTAUTH_URL
- SMTP_HOST
- SMTP_PORT
- SMTP_USER
- SMTP_PASS
- UPSTASH_REDIS_REST_URL
- UPSTASH_REDIS_REST_TOKEN

## Rules
- Never hardcode secrets
- Never commit .env.local
- Store secrets in Vercel dashboard
- Test live deployment end-to-end

## Deployment Checklist
- Signup works
- Verification email works
- Login works
- Dashboard protection works
- Password reset works
- Rate limiting works
- No secrets exposed

## Failure Handling
- Missing env vars → deployment failure
- Broken auth flow → block release
- Exposed secrets → rotate immediately