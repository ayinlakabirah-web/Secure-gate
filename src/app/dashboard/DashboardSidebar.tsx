'use client'

import { signOut } from 'next-auth/react'

export function DashboardSidebar() {
  return (
    <button
      onClick={() => signOut({ callbackUrl: '/login' })}
      className="text-sg-error hover:text-red-400 text-sm transition-colors duration-150 w-full text-left"
    >
      Sign Out
    </button>
  )
}
