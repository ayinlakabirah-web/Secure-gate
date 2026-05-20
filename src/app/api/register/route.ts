import { hash } from 'bcryptjs'
import { db } from '@/lib/db'
import { SALT_ROUNDS } from '@/lib/constants'
import { signupSchema } from '@/lib/validations/auth'
import { createVerificationToken } from '@/lib/tokens'
import { sendVerificationEmail } from '@/lib/email'
import { rateLimit, getIp } from '@/lib/rate-limit'

export async function POST(req: Request) {
  try {
    const ip = getIp(req)
    const { allowed } = await rateLimit(`register:${ip}`, 3, 600)
    if (!allowed) {
      return Response.json({ success: false, message: 'Too many requests. Please try again later.' }, { status: 429 })
    }

    const body = await req.json()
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

    try {
      await sendVerificationEmail(email, token)
    } catch (emailError) {
      console.error('[REGISTER_EMAIL_ERROR]', emailError)
    }

    return Response.json(
      { success: true, message: 'Account created. Please check your email to verify your account.' },
      { status: 201 },
    )
  } catch (error) {
    console.error('[REGISTER_ERROR]', error)
    return Response.json({ success: false, message: 'Something went wrong' }, { status: 500 })
  }
}
