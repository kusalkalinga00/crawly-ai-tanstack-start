import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function getInitials(name?: string | null, maxChars = 2) {
  const cleaned = (name ?? '').trim()
  if (!cleaned) return '?'

  const parts = cleaned.split(/\s+/).filter(Boolean)

  const first = Array.from(parts[0] ?? '')
  const last = Array.from(parts[parts.length - 1] ?? '')

  const initials =
    parts.length === 1
      ? first.slice(0, maxChars).join('')
      : `${first[0] ?? ''}${last[0] ?? ''}`

  return initials.toUpperCase() || '?'
}
