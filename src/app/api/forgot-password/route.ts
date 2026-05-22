import { z } from 'zod'
import { db } from '@/lib/db'
import { createPasswordResetToken } from '@/lib/tokens'
import { sendPasswordResetEmail } from '@/lib/email'
import { rateLimit } from '@/lib/rate-limit'
import { validateOrigin } from '@/lib/csrf'
import { getIp } from '@/lib/ip'
import { MAX_BODY_BYTES } from '@/lib/constants'

const forgotPasswordSchema = z.object({
  email: z.string().email({ message: 'Invalid email address' }),
})

export async function POST(req: Request) {
  try {
    if (!validateOrigin(req)) {
      return Response.json({ success: false, message: 'Invalid request origin' }, { status: 403 })
    }

    const ip = getIp(req)
    const { allowed } = await rateLimit(`forgot-password:${ip}`, 3, 600)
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

    const parsed = forgotPasswordSchema.safeParse(body)

    if (!parsed.success) {
      return Response.json(
        { success: false, message: 'Invalid input', errors: parsed.error.flatten().fieldErrors },
        { status: 400 },
      )
    }

    const { email } = parsed.data

    const genericMessage = 'If that email is registered, a reset link has been sent.'

    const user = await db.user.findUnique({ where: { email } })

    if (!user) {
      return Response.json({ success: true, message: genericMessage }, { status: 200 })
    }

    const token = await createPasswordResetToken(user.id)

    let emailSent = false
    try {
      await sendPasswordResetEmail(email, token)
      emailSent = true
    } catch (emailError) {
      console.error('[FORGOT_PASSWORD_EMAIL_ERROR]', emailError)
    }

    if (!emailSent) {
      console.error('[FORGOT_PASSWORD] Failed to send reset email to', email)
    }

    return Response.json({ success: true, message: genericMessage }, { status: 200 })
  } catch (error) {
    console.error('[FORGOT_PASSWORD_ERROR]', error)
    return Response.json({ success: false, message: 'Something went wrong' }, { status: 500 })
  }
}
