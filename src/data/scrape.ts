import { prisma } from '@/db'
import { firecrawl } from '@/lib/firecrawl'
import { BulkImportSchema, ImportSchema } from '@/schemas/import.schema'
import { createServerFn } from '@tanstack/react-start'
import { authMiddlewareFn } from '@/middlewares/auth.middleware'

export const scrapeUrlFn = createServerFn({ method: 'POST' })
  .middleware([authMiddlewareFn])
  .inputValidator(ImportSchema)
  .handler(async ({ data, context }) => {
    const item = await prisma.savedItem.create({
      data: {
        url: data.url,
        userId: context.session.user.id, // Replace with actual user ID from session
        status: 'PROCESSING',
      },
    })

    try {
      const result = await firecrawl.scrape(data.url, {
        formats: ['markdown'],
        onlyMainContent: true,
      })

      const updatedItem = await prisma.savedItem.update({
        where: { id: item.id },
        data: {
          title: result.metadata?.title || null,
          content: result.markdown || null,
          ogImage: result.metadata?.ogImage || null,
          author: null,
          publishedAt: null,
          status: 'COMPLETED',
        },
      })

      return updatedItem
    } catch (error) {
      const failedItem = await prisma.savedItem.update({
        where: { id: item.id },
        data: {
          status: 'FAILED',
        },
      })
      return failedItem
    }
  })

export const mapURLFn = createServerFn({ method: 'POST' })
  .middleware([authMiddlewareFn])
  .inputValidator(BulkImportSchema)
  .handler(async ({ data }) => {
    const result = await firecrawl.map(data.url, {
      limit: 5,
      search: data.search,
      location: {
        country: 'US',
        languages: ['en'],
      },
    })
    return result.links
  })
