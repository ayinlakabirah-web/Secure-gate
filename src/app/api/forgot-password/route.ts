import { z } from 'zod'
import { db } from '@/lib/db'
import { createPasswordResetToken } from '@/lib/tokens'
import { sendPasswordResetEmail } from '@/lib/email'
import { rateLimit, getIp } from '@/lib/rate-limit'

const forgotPasswordSchema = z.object({
  email: z.string().email({ message: 'Invalid email address' }),
})

export async function POST(req: Request) {
  try {
    const ip = getIp(req)
    const { allowed } = await rateLimit(`forgot-password:${ip}`, 3, 600)
    if (!allowed) {
      return Response.json({ success: false, message: 'Too many requests. Please try again later.' }, { status: 429 })
    }

    const body = await req.json()
    const parsed = forgotPasswordSchema.safeParse(body)

    if (!parsed.success) {
      return Response.json(
        { success: false, message: 'Invalid input', errors: parsed.error.flatten().fieldErrors },
        { status: 400 },
      )
    }

    const { email } = parsed.data

    // Always return the same response to prevent email enumeration
    const genericMessage = 'If that email is registered, a reset link has been sent.'

    const user = await db.user.findUnique({ where: { email } })

    if (!user) {
      return Response.json({ success: true, message: genericMessage }, { status: 200 })
    }

    const token = await createPasswordResetToken(user.id)

    try {
      await sendPasswordResetEmail(email, token)
    } catch (emailError) {
      console.error('[FORGOT_PASSWORD_EMAIL_ERROR]', emailError)
    }

    return Response.json({ success: true, message: genericMessage }, { status: 200 })
  } catch (error) {
    console.error('[FORGOT_PASSWORD_ERROR]', error)
    return Response.json({ success: false, message: 'Something went wrong' }, { status: 500 })
  }
}
