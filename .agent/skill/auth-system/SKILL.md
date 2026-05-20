# auth.skill.md

# Authentication Skill

## Purpose
Handle authentication and authorization securely using NextAuth, Prisma, JWT sessions, and middleware protection.

## Responsibilities
- User signup
- User login
- Session handling
- Route protection
- Logout functionality
- Credential validation
- Password hashing verification
- Email verification
- Forgot password
- Reset password

## Stack
- NextAuth.js
- Prisma
- MySQL
- bcryptjs
- crypto
- Zod

## Rules
- Never store plain text passwords
- Always hash passwords using bcrypt with 12 salt rounds
- Never expose whether email or password is incorrect
- Only verified users can access protected routes
- Redirect unauthenticated users to /login
- Validate all input server-side using Zod
- Rate-limit login and forgot-password attempts
- Verification tokens expire after 15 minutes
- Password reset tokens expire after 1 hour
- Used or invalid tokens must be rejected safely

## Core Flows

### Signup Flow
1. Validate input
2. Check existing user (generic error if found)
3. Hash password
4. Create user
5. Generate verification token
6. Send verification email

### Email Verification Flow
1. Validate token from URL
2. Look up token in database
3. Check token expiration
4. Mark user as verified
5. Delete used token
6. Redirect to login with success message

### Login Flow
1. Rate-limit check
2. Validate credentials
3. Compare password hash (generic error if mismatch)
4. Create session
5. Redirect to dashboard

### Logout Flow
1. Clear session
2. Redirect to login

### Forgot Password Flow
1. Rate-limit check
2. Validate email input
3. Look up user (generic response regardless)
4. Generate reset token
5. Send reset email with link

### Reset Password Flow
1. Validate token from URL
2. Look up token in database
3. Check token expiration and usage
4. Validate new password
5. Hash new password
6. Update user password
7. Mark token as used
8. Redirect to login with success message

### Protected Route Flow
1. Check session
2. Check email verification
3. Redirect to login if unauthorized

## Failure Handling
- Invalid credentials → generic error message
- Missing fields → validation errors
- Missing session → redirect to login
- Unverified user → deny dashboard access
- Expired verification token → show expiration message, offer resend
- Expired reset token → show expiration message, offer new request
- Invalid or used token → reject request safely
- Rate limit exceeded → block request with retry-after guidance
- Email delivery failure → return safe generic response