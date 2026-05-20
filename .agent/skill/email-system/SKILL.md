# email.skill.md

# Email System Skill

## Purpose
Handle transactional authentication emails using Nodemailer.

## Responsibilities
- Send verification emails
- Send password reset emails
- Generate token links
- Handle email delivery failures

## Stack
- Nodemailer
- crypto

## Rules
- Verification tokens expire after 15 minutes
- Password reset tokens expire after 1 hour
- Never expose internal mail errors to users
- Email links must contain secure random tokens

## Verification Email Flow
1. Generate secure token
2. Save token in database
3. Send email with verification link
4. Verify token on click
5. Mark account as verified
6. Delete token

## Password Reset Flow
1. Request reset
2. Generate secure token
3. Save token with expiry
4. Send reset email
5. Validate token
6. Hash new password
7. Delete token

## Failure Handling
- Email delivery failure → return safe generic response
- Expired token → show expiration message
- Invalid token → reject request