import nodemailer from 'nodemailer'

const port = Number(process.env.SMTP_PORT)

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port,
  secure: port === 465,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
})

export async function sendVerificationEmail(email: string, token: string): Promise<void> {
  const url = `${process.env.NEXTAUTH_URL}/api/verify-email?token=${token}`

  await transporter.sendMail({
    from: `"SecureGate" <${process.env.SMTP_USER}>`,
    to: email,
    subject: 'Verify your email address',
    html: `<p>Click <a href="${url}">here</a> to verify your email address.</p><p>This link expires in 15 minutes.</p>`,
  })
}

export async function sendPasswordResetEmail(email: string, token: string): Promise<void> {
  const url = `${process.env.NEXTAUTH_URL}/reset-password?token=${token}`

  await transporter.sendMail({
    from: `"SecureGate" <${process.env.SMTP_USER}>`,
    to: email,
    subject: 'Reset your password',
    html: `<p>Click <a href="${url}">here</a> to reset your password.</p><p>This link expires in 1 hour.</p>`,
  })
}
