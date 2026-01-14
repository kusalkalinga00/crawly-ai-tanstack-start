import { firecrawl } from '@/lib/firecrawl'
import { ImportSchema } from '@/schemas/import.schema'
import { createServerFn } from '@tanstack/react-start'

export const scrapeUrlFn = createServerFn({ method: 'POST' })
  .inputValidator(ImportSchema)
  .handler(async ({ data }) => {
    const result = await firecrawl.scrape(data.url, {
      formats: ['markdown'],
      onlyMainContent: true,
    })

    console.log('Scrape result:', result)
  })
