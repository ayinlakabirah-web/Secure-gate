---
trigger: always_on
---

# Design System Rules — SecureGate

> Agent rule file. Read this before building any UI component, page, or layout.

---

## Aesthetic Direction

SecureGate is a **security-first product**. The UI must communicate trust, precision, and control.

**Tone:** Refined dark-mode utility — think terminal meets fintech. Not playful. Not corporate. Sharp, deliberate, and minimal with surgical use of colour.

**One thing to remember:** Every screen should feel like access is being *earned*, not given.

---

## Theme

SecureGate uses a **dark theme by default**. No light mode toggle is required.

### Design Tokens (Tailwind CSS Variables)

Define these in `tailwind.config.ts` and reference them throughout:

```ts
// tailwind.config.ts
theme: {
  extend: {
    colors: {
      // Backgrounds
      'sg-base':    '#0a0a0f',   // Page background — near black with a blue undertone
      'sg-surface': '#111118',   // Card / panel background
      'sg-overlay': '#1a1a24',   // Input fields, subtle surface lift

      // Borders
      'sg-border':  '#2a2a38',   // Default border
      'sg-border-focus': '#4a4a6a', // Focused input border

      // Brand accent — electric indigo, used sparingly
      'sg-accent':  '#6366f1',   // Primary action, active state
      'sg-accent-hover': '#4f46e5',

      // Semantic
      'sg-success': '#22c55e',
      'sg-error':   '#ef4444',
      'sg-warning': '#f59e0b',
      'sg-muted':   '#6b7280',   // Placeholder text, secondary labels

      // Text
      'sg-text':    '#f1f5f9',   // Primary text
      'sg-text-secondary': '#94a3b8',
    },
    fontFamily: {
      // Display: geometric, cold, precise
      display: ['"DM Mono"', 'monospace'],
      // Body: clean, readable, slightly technical
      body: ['"IBM Plex Sans"', 'sans-serif'],
    },
    borderRadius: {
      'sg': '6px', // Consistent, slightly tight — not rounded, not sharp
    },
  }
}
```

---

## Typography

| Use | Font | Weight | Size |
|---|---|---|---|
| Page headings | DM Mono | 600 | `text-2xl` / `text-3xl` |
| Card headings | DM Mono | 500 | `text-xl` |
| Body text | IBM Plex Sans | 400 | `text-sm` / `text-base` |
| Labels | IBM Plex Sans | 500 | `text-xs` / `text-sm` |
| Error / hint text | IBM Plex Sans | 400 | `text-xs` |
| Buttons | IBM Plex Sans | 600 | `text-sm` |
| Code / tokens | DM Mono | 400 | `text-xs` |

Load fonts via `next/font/google` — never a CDN link.

---

## Layout

### Auth Pages (`/login`, `/signup`, etc.)

- Full viewport height: `min-h-screen`
- Centred vertically and horizontally: `flex items-center justify-center`
- Background: `bg-sg-base`
- Subtle background texture: a very faint grid or noise overlay (CSS `background-image`)

```tsx
// Auth page wrapper
<main className="min-h-screen bg-sg-base flex items-center justify-center px-4">
  <div className="w-full max-w-md">
    {/* Card */}
  </div>
</main>
```

### Auth Card

```tsx
<div className="bg-sg-surface border border-sg-border rounded-sg p-8 space-y-6">
  {/* Logo mark */}
  {/* Heading */}
  {/* Subtext */}
  {/* Form */}
  {/* Footer link */}
</div>
```

### Dashboard Page

- Full layout: sidebar (collapsed on mobile) + main content area
- Sidebar: `bg-sg-surface border-r border-sg-border`
- Content: `bg-sg-base`

---

## Components

### Button

Three variants only:

```tsx
// Primary — for main CTA (Sign In, Sign Up, Reset Password)
<button className="w-full bg-sg-accent hover:bg-sg-accent-hover text-white font-semibold text-sm
  py-2.5 px-4 rounded-sg transition-colors duration-150 disabled:opacity-50 disabled:cursor-not-allowed">

// Ghost — for secondary actions (Back to login)
<button className="text-sg-text-secondary hover:text-sg-text text-sm underline-offset-2
  hover:underline transition-colors duration-150">

// Destructive — for Logout
<button className="text-sg-error hover:text-red-400 text-sm transition-colors duration-150">
```

### Input Field

```tsx
<div className="space-y-1.5">
  <label className="block text-xs font-medium text-sg-text-secondary uppercase tracking-wider">
    Email
  </label>
  <input
    className="w-full bg-sg-overlay border border-sg-border focus:border-sg-border-focus
    rounded-sg px-3.5 py-2.5 text-sm text-sg-text placeholder:text-sg-muted
    outline-none transition-colors duration-150"
  />
  {/* Error state: border-sg-error */}
</div>
```

### Error Message

```tsx
<p className="text-sg-error text-xs mt-1 flex items-center gap-1">
  <span>⚠</span> {message}
</p>
```

### Success Message

```tsx
<p className="text-sg-success text-xs mt-1 flex items-center gap-1">
  <span>✓</span> {message}
</p>
```

### Logo Mark

A simple text-based mark — no image dependency:

```tsx
<div className="flex items-center gap-2 mb-8">
  <span className="font-display text-sg-accent text-lg font-bold tracking-tight">SG</span>
  <span className="font-display text-sg-text text-lg font-medium tracking-tight">SecureGate</span>
</div>
```

---

## Loading States

- Buttons show a spinner + "Loading..." text during async operations
- Inputs are disabled during submission
- Never leave the user without feedback

```tsx
<button disabled={isLoading}>
  {isLoading ? (
    <span className="flex items-center justify-center gap-2">
      <svg className="animate-spin h-4 w-4" .../>
      Loading...
    </span>
  ) : 'Sign In'}
</button>
```

---

## Spacing System

Use Tailwind's default spacing scale. Preferred values:

| Use | Value |
|---|---|
| Between form fields | `space-y-4` |
| Inside card | `p-8` |
| Between card sections | `space-y-6` |
| Label to input gap | `space-y-1.5` |
| Page horizontal padding | `px-4` |

---

## Forbidden UI Patterns

| Pattern | Reason |
|---|---|
| Purple gradient on white background | Generic AI aesthetic |
| Rounded-full pill buttons | Doesn't match tone |
| Emoji in headings | Unprofessional for security context |
| Light mode background (`bg-white`) | Dark theme only |
| Skeleton loaders | Overkill for auth forms |
| Toast notifications | Use inline error/success states instead |
| Modal dialogs | Keep flows on separate pages |
| `Inter` or `Roboto` fonts | Too generic |

---

## Accessibility

- All inputs must have associated `<label>` elements
- Error messages must be linked via `aria-describedby`
- Focus rings must be visible — never `outline-none` without a replacement
- Colour contrast must meet WCAG AA (use accent on dark surface only)
- Buttons must have descriptive text — no icon-only buttons