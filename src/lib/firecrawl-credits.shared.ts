export const FIRECRAWL_INITIAL_CREDITS: number = 5
export const FIRECRAWL_CREDITS_EXHAUSTED_CODE = 'CREDITS_EXHAUSTED'

export function isFirecrawlCreditsExhaustedError(error: unknown): boolean {
  if (!error) return false
  if (typeof error === 'string') {
    return error.includes(FIRECRAWL_CREDITS_EXHAUSTED_CODE)
  }
  if (error instanceof Error) {
    return (error.message || '').includes(FIRECRAWL_CREDITS_EXHAUSTED_CODE)
  }
  if (typeof error === 'object' && 'message' in error) {
    const message = (error as any).message
    if (typeof message === 'string') {
      return message.includes(FIRECRAWL_CREDITS_EXHAUSTED_CODE)
    }
  }
  return false
}
