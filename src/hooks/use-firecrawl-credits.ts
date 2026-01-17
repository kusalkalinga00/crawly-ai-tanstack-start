import { useCallback, useEffect, useRef, useState } from 'react'
import { getMyFirecrawlCreditsFn } from '@/data/credits'
import { FIRECRAWL_INITIAL_CREDITS } from '@/lib/firecrawl-credits.shared'
import { FIRECRAWL_CREDITS_CHANGED_EVENT } from '@/lib/firecrawl-credits.events'

function clamp(numberValue: number, min: number, max: number) {
  return Math.min(max, Math.max(min, numberValue))
}

export function useFirecrawlCredits() {
  const total = FIRECRAWL_INITIAL_CREDITS
  const [remaining, setRemaining] = useState<number | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const refreshTimeoutRef = useRef<number | null>(null)

  const refresh = useCallback(async () => {
    setIsLoading(true)
    try {
      const result = await getMyFirecrawlCreditsFn()
      setRemaining(typeof result?.remaining === 'number' ? result.remaining : 0)
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  useEffect(() => {
    if (typeof window === 'undefined') return

    const onCreditsChanged = () => {
      // Debounce bursts (bulk import) into a single fetch.
      if (refreshTimeoutRef.current) {
        window.clearTimeout(refreshTimeoutRef.current)
      }
      refreshTimeoutRef.current = window.setTimeout(() => {
        refresh()
      }, 250)
    }

    window.addEventListener(FIRECRAWL_CREDITS_CHANGED_EVENT, onCreditsChanged)
    return () => {
      window.removeEventListener(
        FIRECRAWL_CREDITS_CHANGED_EVENT,
        onCreditsChanged,
      )
      if (refreshTimeoutRef.current) {
        window.clearTimeout(refreshTimeoutRef.current)
        refreshTimeoutRef.current = null
      }
    }
  }, [refresh])

  const safeRemaining = clamp(remaining ?? total, 0, total)
  const spent = clamp(total - safeRemaining, 0, total)
  const percentSpent = Math.round((spent / total) * 100)

  return {
    total,
    remaining: safeRemaining,
    spent,
    percentSpent,
    isLoading,
    refresh,
  }
}
