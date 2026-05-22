import { db } from '@/lib/db'
import { rateLimit } from '@/lib/rate-limit'
import { getIp } from '@/lib/ip'

export async function GET(req: Request) {
  try {
    const ip = getIp(req)
    const { allowed } = await rateLimit(`verify-email:${ip}`, 10, 600)
    if (!allowed) {
      return Response.json({ success: false, message: 'Too many requests. Please try again later.' }, { status: 429 })
    }

    const { searchParams } = new URL(req.url)
    const token = searchParams.get('token')

    if (!token) {
      return Response.json({ success: false, message: 'Missing verification token' }, { status: 400 })
    }

    const record = await db.verificationToken.findUnique({ where: { token } })

    if (!record) {
      return Response.json({ success: false, message: 'Invalid or expired verification link' }, { status: 400 })
    }

    if (record.expiresAt < new Date()) {
      await db.verificationToken.delete({ where: { id: record.id } })
      return Response.json({ success: false, message: 'Verification link has expired. Please sign up again.' }, { status: 400 })
    }

    await db.$transaction([
      db.user.update({
        where: { id: record.userId },
        data: { emailVerified: new Date() },
      }),
      db.verificationToken.delete({ where: { id: record.id } }),
    ])

    return Response.redirect(`${process.env.NEXTAUTH_URL}/login?verified=true`)
  } catch (error) {
    console.error('[VERIFY_EMAIL_ERROR]', error)
    return Response.json({ success: false, message: 'Something went wrong' }, { status: 500 })
  }
}
