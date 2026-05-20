import { db } from '@/lib/db'

export async function GET(req: Request) {
  try {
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

    await db.user.update({
      where: { id: record.userId },
      data: { emailVerified: new Date() },
    })

    await db.verificationToken.delete({ where: { id: record.id } })

    return Response.redirect(`${process.env.NEXTAUTH_URL}/login?verified=true`)
  } catch (error) {
    console.error('[VERIFY_EMAIL_ERROR]', error)
    return Response.json({ success: false, message: 'Something went wrong' }, { status: 500 })
  }
}
