import type { Metadata } from 'next'
import { LoginForm } from '@/components/auth/LoginForm'
import { LogoMark } from '@/components/ui/LogoMark'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Sign In — SecureGate',
}

export default function LoginPage() {
  return (
    <div className="bg-sg-surface border border-sg-border rounded-sg p-8 space-y-6">
      <LogoMark />
      <h1 className="font-display text-xl font-medium text-sg-text">Sign in to your account</h1>
      <p className="text-sm text-sg-text-secondary">
        Enter your credentials to access the dashboard.
      </p>
      <LoginForm />
      <p className="text-sm text-sg-text-secondary text-center">
        Don&apos;t have an account?{' '}
        <Link href="/signup" className="text-sg-accent hover:text-sg-accent-hover underline underline-offset-2">
          Sign up
        </Link>
      </p>
    </div>
  )
}
