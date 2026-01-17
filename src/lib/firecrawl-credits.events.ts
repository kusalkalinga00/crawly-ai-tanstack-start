export const FIRECRAWL_CREDITS_CHANGED_EVENT = 'firecrawl-credits:changed'

export function notifyFirecrawlCreditsChanged() {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new CustomEvent(FIRECRAWL_CREDITS_CHANGED_EVENT))
}
