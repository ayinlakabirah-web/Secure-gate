'use client'

import { InputHTMLAttributes, forwardRef, useId } from 'react'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  error?: string
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, className = '', id: externalId, ...props }, ref) => {
    const generatedId = useId()
    const inputId = externalId || generatedId
    const errorId = error ? `${inputId}-error` : undefined

    return (
      <div className="space-y-1.5">
        <label
          htmlFor={inputId}
          className="block text-xs font-medium text-sg-text-secondary uppercase tracking-wider"
        >
          {label}
        </label>
        <input
          ref={ref}
          id={inputId}
          aria-describedby={errorId}
          className={`w-full bg-sg-overlay border rounded-sg px-3.5 py-2.5 text-sm text-sg-text placeholder:text-sg-muted outline-none transition-colors duration-150 ${
            error
              ? 'border-sg-error'
              : 'border-sg-border focus:border-sg-border-focus'
          } ${className}`}
          {...props}
        />
        {error && (
          <p id={errorId} className="text-sg-error text-xs mt-1 flex items-center gap-1">
            {error}
          </p>
        )}
      </div>
    )
  },
)

Input.displayName = 'Input'
