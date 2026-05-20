import type { Metadata } from 'next'
import { SignupForm } from '@/components/auth/SignupForm'
import { LogoMark } from '@/components/ui/LogoMark'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Sign Up — SecureGate',
}

export default function SignupPage() {
  return (
    <div className="bg-sg-surface border border-sg-border rounded-sg p-8 space-y-6">
      <LogoMark />
      <h1 className="font-display text-xl font-medium text-sg-text">Create your account</h1>
      <p className="text-sm text-sg-text-secondary">
        Password must be at least 8 characters with uppercase, number, and special character.
      </p>
      <SignupForm />
      <p className="text-sm text-sg-text-secondary text-center">
        Already have an account?{' '}
        <Link href="/login" className="text-sg-accent hover:text-sg-accent-hover underline underline-offset-2">
          Sign in
        </Link>
      </p>
    </div>
  )
}
