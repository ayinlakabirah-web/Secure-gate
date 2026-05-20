import type { Metadata } from 'next'
import { ForgotPasswordForm } from '@/components/auth/ForgotPasswordForm'
import { LogoMark } from '@/components/ui/LogoMark'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Forgot Password — SecureGate',
}

export default function ForgotPasswordPage() {
  return (
    <div className="bg-sg-surface border border-sg-border rounded-sg p-8 space-y-6">
      <LogoMark />
      <h1 className="font-display text-xl font-medium text-sg-text">Reset your password</h1>
      <p className="text-sm text-sg-text-secondary">
        Enter your email and we&apos;ll send you a reset link.
      </p>
      <ForgotPasswordForm />
      <p className="text-sm text-sg-text-secondary text-center">
        <Link href="/login" className="text-sg-accent hover:text-sg-accent-hover underline underline-offset-2">
          Back to sign in
        </Link>
      </p>
    </div>
  )
}
