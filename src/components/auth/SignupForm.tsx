'use client'

import { FormEvent, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'

interface FieldErrors {
  email?: string[]
  password?: string[]
}

export function SignupForm() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [generalError, setGeneralError] = useState('')
  const [success, setSuccess] = useState('')

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setFieldErrors({})
    setGeneralError('')
    setSuccess('')
    setIsLoading(true)

    const form = new FormData(e.currentTarget)
    const email = form.get('email') as string
    const password = form.get('password') as string

    const res = await fetch('/api/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    })

    const data = await res.json()
    setIsLoading(false)

    if (!res.ok) {
      if (data.errors) {
        setFieldErrors(data.errors)
      } else {
        setGeneralError(data.message || 'Something went wrong')
      }
      return
    }

    setSuccess(data.message)
    setTimeout(() => router.push('/login'), 3000)
  }

  const passwordErrors = fieldErrors.password?.join(', ')

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        label="Email"
        name="email"
        type="email"
        placeholder="Enter your email"
        autoComplete="email"
        required
        error={fieldErrors.email?.[0]}
      />
      <Input
        label="Password"
        name="password"
        type="password"
        placeholder="Create a password"
        autoComplete="new-password"
        required
        error={passwordErrors}
      />
      {generalError && <p className="text-sg-error text-xs">{generalError}</p>}
      {success && <p className="text-sg-success text-xs">{success}</p>}
      {success && (
        <p className="text-sg-text-secondary text-xs">Redirecting to sign in page...</p>
      )}
      <Button type="submit" isLoading={isLoading} className="w-full">
        Create Account
      </Button>
    </form>
  )
}
