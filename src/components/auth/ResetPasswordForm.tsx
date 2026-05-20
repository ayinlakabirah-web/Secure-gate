'use client'

import { FormEvent, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'

interface ResetPasswordFormProps {
  token: string
}

export function ResetPasswordForm({ token }: ResetPasswordFormProps) {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')
    setSuccess('')
    setIsLoading(true)

    const form = new FormData(e.currentTarget)
    const password = form.get('password') as string

    const res = await fetch('/api/reset-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token, password }),
    })

    const data = await res.json()
    setIsLoading(false)

    if (!res.ok) {
      setError(data.message || 'Something went wrong')
      return
    }

    setSuccess(data.message)
    setTimeout(() => router.push('/login'), 2000)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        label="New Password"
        name="password"
        type="password"
        placeholder="Enter new password"
        autoComplete="new-password"
        required
      />
      {error && <p className="text-sg-error text-xs">{error}</p>}
      {success && <p className="text-sg-success text-xs">{success}</p>}
      <Button type="submit" isLoading={isLoading} className="w-full">
        Reset Password
      </Button>
    </form>
  )
}
