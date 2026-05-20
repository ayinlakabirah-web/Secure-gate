import { hash } from 'bcryptjs'
import { z } from 'zod'
import { db } from '@/lib/db'
import { SALT_ROUNDS } from '@/lib/constants'
import { passwordSchema } from '@/lib/validations/password'

const resetPasswordSchema = z.object({
  token: z.string().min(1),
  password: passwordSchema,
})

export async function POST(req: Request) {
  try {
    const body = await req.json()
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

    await db.user.update({
      where: { id: record.userId },
      data: { password: hashedPassword },
    })

    await db.passwordResetToken.update({
      where: { id: record.id },
      data: { used: true },
    })

    return Response.json({ success: true, message: 'Password has been reset. You can now sign in.' }, { status: 200 })
  } catch (error) {
    console.error('[RESET_PASSWORD_ERROR]', error)
    return Response.json({ success: false, message: 'Something went wrong' }, { status: 500 })
  }
}
