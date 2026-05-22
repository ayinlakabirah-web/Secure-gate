import { hash } from 'bcryptjs'
import { db } from '@/lib/db'
import { SALT_ROUNDS, MAX_BODY_BYTES } from '@/lib/constants'
import { signupSchema } from '@/lib/validations/auth'
import { createVerificationToken } from '@/lib/tokens'
import { sendVerificationEmail } from '@/lib/email'
import { rateLimit } from '@/lib/rate-limit'
import { validateOrigin } from '@/lib/csrf'
import { getIp } from '@/lib/ip'

export async function POST(req: Request) {
  try {
    if (!validateOrigin(req)) {
      return Response.json({ success: false, message: 'Invalid request origin' }, { status: 403 })
    }

    const ip = getIp(req)
    const { allowed } = await rateLimit(`register:${ip}`, 3, 600)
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

    const parsed = signupSchema.safeParse(body)

    if (!parsed.success) {
      return Response.json(
        { success: false, message: 'Invalid input', errors: parsed.error.flatten().fieldErrors },
        { status: 400 },
      )
    }

    const { email, password } = parsed.data

    const existing = await db.user.findUnique({ where: { email } })
    if (existing) {
      return Response.json(
        { success: false, message: 'An account with this email already exists' },
        { status: 409 },
      )
    }

    const hashedPassword = await hash(password, SALT_ROUNDS)

    const user = await db.user.create({
      data: {
        email,
        password: hashedPassword,
      },
    })

    const token = await createVerificationToken(user.id)

    let emailSent = false
    try {
      await sendVerificationEmail(email, token)
      emailSent = true
    } catch (emailError) {
      console.error('[REGISTER_EMAIL_ERROR]', emailError)
    }

    return Response.json(
      {
        success: true,
        message: emailSent
          ? 'Account created. Please check your email to verify your account.'
          : 'Account created but we could not send the verification email. Please contact support.',
      },
      { status: 201 },
    )
  } catch (error) {
    console.error('[REGISTER_ERROR]', error)
    return Response.json({ success: false, message: 'Something went wrong' }, { status: 500 })
  }
}
