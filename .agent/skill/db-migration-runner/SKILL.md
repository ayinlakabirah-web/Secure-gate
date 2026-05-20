# database.skill.md

# Database Skill

## Purpose
Manage SecureGate database models, migrations, and secure data persistence using Prisma and MySQL (XAMPP).

## Responsibilities
- Define Prisma schema
- Run migrations
- Manage user records
- Store verification tokens
- Store password reset tokens
- Handle database queries securely

## Stack
- Prisma ORM
- MySQL (XAMPP)

## Required Models

### User
- id (String, cuid default)
- email (String, unique)
- password (String, bcrypt hash)
- emailVerified (DateTime, nullable)
- createdAt (DateTime, auto)
- updatedAt (DateTime, auto)
- Relations: verificationTokens, passwordResetTokens

### VerificationToken
- id (String, cuid default)
- token (String, unique)
- userId (String, foreign key to User)
- expiresAt (DateTime)
- createdAt (DateTime, auto)
- Relation: user (User, onDelete: Cascade)

### PasswordResetToken
- id (String, cuid default)
- token (String, unique)
- userId (String, foreign key to User)
- expiresAt (DateTime)
- used (Boolean, default false)
- createdAt (DateTime, auto)
- Relation: user (User, onDelete: Cascade)

## Rules
- Passwords must always be hashed
- Tokens must expire
- Used tokens must be deleted
- Never expose database secrets
- Never commit .env.local

## Migration Workflow
1. Update schema.prisma
2. Run prisma migrate dev
3. Confirm DB tables
4. Push changes to GitHub

## Failure Handling
- Invalid schema → stop migration
- Missing env vars → block DB connection
- Expired token → reject operation