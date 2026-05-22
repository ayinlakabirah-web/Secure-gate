import crypto from 'crypto'
import { db } from '@/lib/db'
import { VERIFICATION_TOKEN_EXPIRY_MINUTES, RESET_TOKEN_EXPIRY_HOURS } from '@/lib/constants'

export function generateToken(): string {
  return crypto.randomBytes(32).toString('hex')
}

export async function createVerificationToken(userId: string): Promise<string> {
  await db.verificationToken.deleteMany({ where: { userId } })

  const token = generateToken()

  await db.verificationToken.create({
    data: {
      token,
      userId,
      expiresAt: new Date(Date.now() + VERIFICATION_TOKEN_EXPIRY_MINUTES * 60 * 1000),
    },
  })

  return token
}

export async function createPasswordResetToken(userId: string): Promise<string> {
  const token = generateToken()

  await db.passwordResetToken.create({
    data: {
      token,
      userId,
      expiresAt: new Date(Date.now() + RESET_TOKEN_EXPIRY_HOURS * 60 * 60 * 1000),
    },
  })

  return token
}
