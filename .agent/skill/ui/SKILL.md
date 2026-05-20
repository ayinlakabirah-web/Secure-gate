# ui.skill.md

# UI Skill

## Purpose
Build clean, accessible, and production-ready authentication interfaces.

## Responsibilities
- Form UI
- Validation feedback
- Loading states
- Password strength indicators
- Accessible labels
- Error messaging

## Stack
- Tailwind CSS
- Next.js App Router

## Required Pages
- Signup
- Login
- Dashboard
- Forgot Password
- Reset Password
- Verify Email

## UI Rules
- Every form must have labels
- Every form must have loading states
- Error messages must be clear
- Password strength indicator required
- UI must remain clean and consistent

## Password Strength Rules

### Weak
- Short password
- Limited character variety

### Fair
- Moderate complexity

### Strong
- Long password
- Mixed characters

## Failure Handling
- Empty form → validation errors
- Invalid credentials → generic auth error
- Expired token → recovery option