'use client'

export function DashboardContent({ email }: { email: string }) {
  return (
    <div className="bg-sg-surface border border-sg-border rounded-sg p-8 space-y-4">
      <h1 className="font-display text-2xl font-medium text-sg-text">Dashboard</h1>
      <p className="text-sg-text-secondary">
        Signed in as <span className="text-sg-text">{email}</span>
      </p>
    </div>
  )
}
