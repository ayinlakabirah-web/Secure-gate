# SecureGate — Reflection & Engineering Laws

This document reflects on the technical decisions and engineering principles applied during the development of SecureGate.

---

### 01 Murphy's Law
**"Anything that can go wrong will go wrong."**

In SecureGate, I added protection in these two key areas:
1.  **Rate Limiting on Login**: I assumed that if a login form exists, someone will eventually try to "brute force" it with a script. Without a limit, they'd eventually guess a password. I added a strict limit (5 attempts per 10 minutes) so that even if an attacker tries, they get locked out quickly.
2.  **Email Verification Check**: Murphy's Law suggests someone might try to log in immediately after signing up without clicking the link, or worse, use someone else's email to create an account. I forced the system to check the `emailVerified` field before allowing a session to start, ensuring only "proven" owners can get in.

---

### 02 The Law of Leaky Abstractions
**"All non-trivial abstractions, to some degree, are leaky."**

**NextAuth.js** is a powerful abstraction for handling sessions, but it "leaked" when I needed the Dashboard to know more than just the user's email. I had to go "under the hood" to understand how NextAuth handles JSON Web Tokens (JWTs). I couldn't just trust the abstraction to "work"; I had to manually write logic in the `jwt` and `session` callbacks to pass the `emailVerified` status from the database into the browser's cookie.

---

### 03 YAGNI (You Aren't Gonna Need It)
**"Don't build features until they are actually necessary."**

SecureGate focuses on the core "Secure Auth" flow. Adding social logins (Google/GitHub) or Multi-Factor Authentication (MFA) right now would be a distraction. While they sound impressive, they aren't required for this assessment. If I added them now, I'd be adding dozens of files and potential security holes before the basic "Email/Password" foundation is even fully tested.

---

### 04 Kerckhoffs's Principle & Hashing
**"A cryptosystem should be secure even if everything about the system, except the key, is public knowledge."**

My hashing implementation uses **bcrypt** with a **salt**. 
-   **What is a salt?** It's a random string added to the password before hashing. Even if two users have the same password, their hashes will look totally different.
-   **Bcrypt's advantage**: It handles the salt automatically and is intentionally "slow." 
-   **SHA-256 vs Bcrypt**: If I used SHA-256 (which is super fast), an attacker could guess millions of passwords per second. Because bcrypt is slow, it makes "guessing" too expensive and slow for hackers to succeed.

---

### 05 Postel's Law + Security by Design
**"Be conservative in what you send, and liberal in what you accept."**

The "Forgot Password" endpoint returns the same success message regardless of whether the email exists in our database. This is a privacy decision. If we told the user "Email not found," an attacker could use our form to scrape a list of our registered users (email enumeration). By being "conservative" with the info we send back, we protect our users' identity.

---

### 06 The Boy Scout Rule
**"Leave the code better than you found it."**

While building the API routes, I noticed that "Magic Numbers" (like how many minutes a token lasts or the max size of a request) were being typed over and over. I stopped my main task to create `src/lib/constants.ts`. I moved all these values there so that the code is cleaner, more readable, and easier to maintain for the next developer.

---

### 07 Gall's Law
**"A complex system that works is invariably found to have evolved from a simple system that worked."**

I didn't try to build the whole "SecureGate" in one go. I started with a simple Signup. Once that worked, I added Login. Then I added Email Verification. Following this "phase-by-phase" approach ensured that the foundation was solid. If I had tried to build all 10 features at once, a single bug in the database would have broken everything, making it impossible to debug.

---

### 08 Leaky ORMs (Prisma)
**"The Law of Leaky Abstractions applied to database tools."**

One place where Prisma and the database differ is **Cascade Deletes**. In the Prisma schema, I can tell it to "Delete all tokens when a user is deleted." While this is easy to write in Prisma, underneath, the actual MySQL database needs to support these foreign key constraints. If they don't match perfectly, you might end up with "orphan" data in the database that Prisma thinks is gone.

---

### 09 Zawinski's Law
**"Every program attempts to expand until it can read mail."**

Rate limiting isn't built into Next.js by default. I had to add it as a standalone utility. This follows the principle of keepings tools focused. Zawinski's Law warns that if we aren't disciplined, our "Auth App" will eventually try to handle everything from payments to project management. By keeping rate limiting in its own `lib/rate-limit.ts` file, I keep the system modular and prevent "feature creep."

---

### 10 The Principle of Least Surprise
**"Software should behave in the way users expect."**

When a user fails to log in, I show the message: `"Invalid credentials"`. While it's tempting to say "Wrong Password" (to be helpful), users expect a security app to be... well, secure. They expect the app to protect them from hackers, and hackers *love* specific error messages. The "least surprising" thing for a security-conscious user is an app that remains tight-lipped about why a login failed.

---

### 11 Dashboard Protection & Middleware
**"Murphy's Law + Defensive Programming."**

My `middleware.ts` is the first line of defense. 
1.  When you go to `/dashboard`, the middleware checks for a "Session Token" in your cookies.
2.  If you manually delete your cookie, the `token` becomes `null`.
3.  The middleware immediately sees this and sends you to `/login` before the dashboard even tries to load.
It assumes the user might be trying to bypass the lock, so it checks the "badge" (cookie) at the very entrance.

---

### 12 Leaked Secret Recovery
**"Security debt has compounding interest."**

If `NEXTAUTH_SECRET` was leaked to GitHub:
-   **The Danger**: An attacker could use that secret to sign "fake" cookies and log in as anyone, including admins. 
-   **Step 1**: Immediately change the secret in `.env.local`.
-   **Step 2**: All existing users will be automatically logged out because their old cookies won't match the new secret.
-   **Step 3**: Use a tool like BFG Repo-Cleaner to wipe the secret from the Git history so it can't be found in old commits.

---

### 13 Conway's Law
**"Systems mirror the communication structure of the people who build them."**

The folder structure (`/app` for routes, `/lib` for logic, `/components` for UI) reflects how I organize my thoughts as a developer. Since I am building both the "brain" (backend) and the "body" (frontend), the code is split into these distinct categories so I can "communicate" between different parts of the app without getting confused.

---

### 14 Technical Debt
**"Shortcuts taken now that slow you down later."**

**Debt Identified**: The current rate limiter (`lib/rate-limit.ts`) uses an "In-Memory Map." 
-   **The Problem**: If the server restarts, all rate limits are wiped. An attacker could just wait for a server reboot to start their attack again.
-   **The Fix**: In a production app, I would swap the "Map" for a **Redis** database so that limits persist even if the server reboots.

```ts
// Refactored version (Concept)
import { Redis } from '@upstash/redis'
const redis = new Redis({ ... })

export async function rateLimit(key: string) {
  const count = await redis.incr(key)
  if (count === 1) await redis.expire(key, 600)
  return count <= 5
}
```

---

### 15 Synthesis: Payments (Flutterwave)
If adding payments, every principle becomes critical:
1.  **Defensive Programming**: Never trust the "Success" message from the browser. Always verify the payment on the server with Flutterwave's API.
2.  **Murphy's Law**: What if the payment succeeds but the user's internet dies before we can update our database? You need a "Webhook" to handle the update later.
3.  **Least Privilege**: Only give the user "Premium Access" for the exact time they paid for.
4.  **Security by Design**: Never store credit card numbers on your own server—that's a debt you never want to owe.
