import type { Metadata } from 'next'
import { LogoMark } from '@/components/ui/LogoMark'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Verify Email — SecureGate',
}

export default async function VerifyEmailPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  const { error } = await searchParams

  return (
    <div className="bg-sg-surface border border-sg-border rounded-sg p-8 space-y-6">
      <LogoMark />

      {error === 'unverified' ? (
        <>
          <h1 className="font-display text-xl font-medium text-sg-text">Email not verified</h1>
          <p className="text-sm text-sg-text-secondary">
            You need to verify your email before accessing the dashboard. Check your inbox for the verification link.
          </p>
          <p className="text-sm text-sg-text-secondary">
            Didn&apos;t receive the email?{' '}
            <Link href="/signup" className="text-sg-accent hover:text-sg-accent-hover underline underline-offset-2">
              Sign up again
            </Link>
          </p>
        </>
      ) : (
        <>
          <h1 className="font-display text-xl font-medium text-sg-text">Check your email</h1>
          <p className="text-sm text-sg-text-secondary">
            We&apos;ve sent a verification link to your email address. Click the link to activate your account.
          </p>
          <p className="text-sm text-sg-text-secondary">
            The link expires in 15 minutes.
          </p>
        </>
      )}

      <p className="text-sm text-sg-text-secondary text-center pt-4">
        <Link href="/login" className="text-sg-accent hover:text-sg-accent-hover underline underline-offset-2">
          Back to sign in
        </Link>
      </p>
    </div>
  )
}
