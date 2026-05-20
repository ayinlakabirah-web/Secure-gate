import type { Metadata } from 'next'
import { ResetPasswordForm } from '@/components/auth/ResetPasswordForm'
import { LogoMark } from '@/components/ui/LogoMark'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Reset Password — SecureGate',
}

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>
}) {
  const { token } = await searchParams

  if (!token) {
    return (
      <div className="bg-sg-surface border border-sg-border rounded-sg p-8 space-y-6">
        <h1 className="font-display text-xl font-medium text-sg-text">Invalid reset link</h1>
        <p className="text-sm text-sg-text-secondary">
          This reset link is missing or invalid. Please request a new one.
        </p>
        <Link
          href="/forgot-password"
          className="block text-center text-sg-accent hover:text-sg-accent-hover underline underline-offset-2 text-sm"
        >
          Request new reset link
        </Link>
      </div>
    )
  }

  return (
    <div className="bg-sg-surface border border-sg-border rounded-sg p-8 space-y-6">
      <LogoMark />
      <h1 className="font-display text-xl font-medium text-sg-text">Set new password</h1>
      <p className="text-sm text-sg-text-secondary">
        Must be at least 8 characters with uppercase, number, and special character.
      </p>
      <ResetPasswordForm token={token} />
      <p className="text-sm text-sg-text-secondary text-center">
        <Link href="/login" className="text-sg-accent hover:text-sg-accent-hover underline underline-offset-2">
          Back to sign in
        </Link>
      </p>
    </div>
  )
}
