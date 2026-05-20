export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="min-h-screen bg-sg-base flex items-center justify-center px-4">
      <div className="w-full max-w-md">{children}</div>
    </main>
  )
}
