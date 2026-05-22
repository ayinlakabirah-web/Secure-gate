import { hash } from 'bcryptjs'
import { z } from 'zod'
import { db } from '@/lib/db'
import { SALT_ROUNDS, MAX_BODY_BYTES } from '@/lib/constants'
import { passwordSchema } from '@/lib/validations/password'
import { rateLimit } from '@/lib/rate-limit'
import { validateOrigin } from '@/lib/csrf'
import { getIp } from '@/lib/ip'

const resetPasswordSchema = z.object({
  token: z.string().min(1),
  password: passwordSchema,
})

export async function POST(req: Request) {
  try {
    if (!validateOrigin(req)) {
      return Response.json({ success: false, message: 'Invalid request origin' }, { status: 403 })
    }

    const ip = getIp(req)
    const { allowed } = await rateLimit(`reset-password:${ip}`, 5, 600)
    if (!allowed) {
      return Response.json({ success: false, message: 'Too many requests. Please try again later.' }, { status: 429 })
    }

    const contentLength = parseInt(req.headers.get('content-length') || '0', 10)
    if (contentLength > MAX_BODY_BYTES) {
      return Response.json({ success: false, message: 'Request body too large' }, { status: 413 })
    }

    let body: unknown
    try {
      body = await req.json()
    } catch {
      return Response.json({ success: false, message: 'Invalid JSON in request body' }, { status: 400 })
    }

    const parsed = resetPasswordSchema.safeParse(body)

    if (!parsed.success) {
      return Response.json(
        { success: false, message: 'Invalid input', errors: parsed.error.flatten().fieldErrors },
        { status: 400 },
      )
    }

    const { token, password } = parsed.data

    const record = await db.passwordResetToken.findUnique({ where: { token } })

    if (!record) {
      return Response.json({ success: false, message: 'Invalid or expired reset link' }, { status: 400 })
    }

    if (record.used) {
      return Response.json({ success: false, message: 'This reset link has already been used' }, { status: 400 })
    }

    if (record.expiresAt < new Date()) {
      return Response.json({ success: false, message: 'Reset link has expired' }, { status: 400 })
    }

    const hashedPassword = await hash(password, SALT_ROUNDS)

    await db.$transaction([
      db.user.update({
        where: { id: record.userId },
        data: { password: hashedPassword },
      }),
      db.passwordResetToken.update({
        where: { id: record.id },
        data: { used: true },
      }),
    ])

    return Response.json({ success: true, message: 'Password has been reset. You can now sign in.' }, { status: 200 })
  } catch (error) {
    console.error('[RESET_PASSWORD_ERROR]', error)
    return Response.json({ success: false, message: 'Something went wrong' }, { status: 500 })
  }
}
