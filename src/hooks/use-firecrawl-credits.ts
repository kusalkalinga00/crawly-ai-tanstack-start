import { useCallback, useEffect, useState } from 'react'
import { getMyFirecrawlCreditsFn } from '@/data/credits'
import { FIRECRAWL_INITIAL_CREDITS } from '@/lib/firecrawl-credits.shared'

function clamp(numberValue: number, min: number, max: number) {
  return Math.min(max, Math.max(min, numberValue))
}

export function useFirecrawlCredits() {
  const total = FIRECRAWL_INITIAL_CREDITS
  const [remaining, setRemaining] = useState<number | null>(null)
  const [isLoading, setIsLoading] = useState(true)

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

  const safeRemaining = clamp(remaining ?? total, 0, total)
  const spent = clamp(total - safeRemaining, 0, total)
  const percentSpent = total === 0 ? 0 : Math.round((spent / total) * 100)

  return {
    total,
    remaining: safeRemaining,
    spent,
    percentSpent,
    isLoading,
    refresh,
  }
}
