# security.skill.md

# Security Skill

## Purpose
Protect SecureGate against common authentication and security vulnerabilities.

## Responsibilities
- Password hashing
- Rate limiting
- Secure error handling
- Environment variable protection
- Security headers
- Defensive programming

## Stack
- bcryptjs
- Upstash Redis or custom middleware
- next.config.js

## Security Rules
- Hash passwords using bcrypt
- Use 12 salt rounds
- Never reveal whether an email exists
- Never leak stack traces
- Add rate limiting to auth endpoints
- Use environment variables for secrets
- Configure security headers

## Rate Limiting Rules

### Login Endpoint
- Maximum 5 attempts
- 10-minute window

### Forgot Password Endpoint
- Rate limited

## Required Headers
- X-Frame-Options
- X-Content-Type-Options
- Referrer-Policy

## Engineering Principles
- Murphy’s Law
- Defensive Programming
- Kerckhoffs’s Principle
- Principle of Least Surprise

## Failure Handling
- Too many attempts → block request
- Missing env vars → fail securely
- Invalid token → reject safely
- Unauthorized access → redirect to login