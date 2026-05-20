import { LogoMark } from '@/components/ui/LogoMark'
import { DashboardSidebar } from './DashboardSidebar'

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-sg-base flex">
      <aside className="w-64 bg-sg-surface border-r border-sg-border p-6 flex flex-col gap-6 hidden md:flex">
        <LogoMark />
        <nav className="flex flex-col gap-2">
          <span className="text-sm text-sg-text-secondary font-medium uppercase tracking-wider px-2">
            Overview
          </span>
          <span className="text-sm text-sg-text px-2 py-1.5 bg-sg-overlay rounded-sg">
            Dashboard
          </span>
        </nav>
        <div className="mt-auto">
          <DashboardSidebar />
        </div>
      </aside>
      <div className="flex-1 flex flex-col min-h-screen">
        <header className="border-b border-sg-border bg-sg-surface md:hidden">
          <div className="px-6 py-4">
            <LogoMark />
          </div>
        </header>
        <main className="flex-1 px-6 py-12 max-w-4xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  )
}
