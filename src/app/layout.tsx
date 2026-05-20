import type { Metadata } from 'next'
import { DM_Mono, IBM_Plex_Sans } from 'next/font/google'
import './globals.css'

const dmMono = DM_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-display',
})

const ibmPlexSans = IBM_Plex_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-body',
})

export const metadata: Metadata = {
  title: 'SecureGate',
  description: 'Authentication & Security Application',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${dmMono.variable} ${ibmPlexSans.variable}`}>
      <body>{children}</body>
    </html>
  )
}
