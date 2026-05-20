import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        'sg-base': '#0a0a0f',
        'sg-surface': '#111118',
        'sg-overlay': '#1a1a24',
        'sg-border': '#2a2a38',
        'sg-border-focus': '#4a4a6a',
        'sg-accent': '#6366f1',
        'sg-accent-hover': '#4f46e5',
        'sg-success': '#22c55e',
        'sg-error': '#ef4444',
        'sg-warning': '#f59e0b',
        'sg-muted': '#6b7280',
        'sg-text': '#f1f5f9',
        'sg-text-secondary': '#94a3b8',
      },
      fontFamily: {
        display: ['"DM Mono"', 'monospace'],
        body: ['"IBM Plex Sans"', 'sans-serif'],
      },
      borderRadius: {
        sg: '6px',
      },
    },
  },
  plugins: [],
}

export default config
