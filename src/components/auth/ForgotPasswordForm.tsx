'use client'

import { FormEvent, useState } from 'react'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'

export function ForgotPasswordForm() {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')
    setSuccess('')
    setIsLoading(true)

    const form = new FormData(e.currentTarget)
    const email = form.get('email') as string

    const res = await fetch('/api/forgot-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    })

    const data = await res.json()
    setIsLoading(false)

    if (!res.ok) {
      setError(data.message || 'Something went wrong')
      return
    }

    setSuccess(data.message)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        label="Email"
        name="email"
        type="email"
        placeholder="Enter your email"
        autoComplete="email"
        required
      />
      {error && <p className="text-sg-error text-xs">{error}</p>}
      {success && <p className="text-sg-success text-xs">{success}</p>}
      <Button type="submit" isLoading={isLoading} className="w-full">
        Send Reset Link
      </Button>
    </form>
  )
}
