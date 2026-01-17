import { prisma } from '@/db'
import { firecrawl } from '@/lib/firecrawl'
import {
  refundFirecrawlCredit,
  reserveFirecrawlCredit,
} from '@/lib/firecrawl-credits'
import {
  BulkImportSchema,
  ImportSchema,
  SearchSchema,
} from '@/schemas/import.schema'
import { createServerFn } from '@tanstack/react-start'
import { authMiddlewareFn } from '@/middlewares/auth.middleware'
import z from 'zod'
import { notFound } from 'node_modules/@tanstack/router-core/dist/esm/not-found'
import { generateText } from 'ai'
import { openrouter } from '@/lib/open-router'
import { SearchResultWeb } from '@mendable/firecrawl-js'
import { BulkScrapeProgress } from '@/types'

const AI_MODEL = process.env.AI_MODEL!

export const scrapeUrlFn = createServerFn({ method: 'POST' })
  .middleware([authMiddlewareFn])
  .inputValidator(ImportSchema)
  .handler(async ({ data, context }) => {
    const userId = context.session.user.id

    await reserveFirecrawlCredit(userId)

    const item = await prisma.savedItem
      .create({
        data: {
          url: data.url,
          userId,
          status: 'PROCESSING',
        },
      })
      .catch(async (error) => {
        await refundFirecrawlCredit(userId)
        throw error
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
      await refundFirecrawlCredit(userId)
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
  .handler(async ({ data, context }) => {
    const userId = context.session.user.id
    await reserveFirecrawlCredit(userId)

    try {
      const result = await firecrawl.map(data.url, {
        limit: 5,
        search: data.search,
        location: {
          country: 'US',
          languages: ['en'],
        },
      })
      return result.links
    } catch (error) {
      await refundFirecrawlCredit(userId)
      throw error
    }
  })

export const bulkScrapeURLFn = createServerFn({ method: 'POST' })
  .middleware([authMiddlewareFn])
  .inputValidator(
    z.object({
      urls: z.array(z.url()),
    }),
  )
  .handler(async function* ({ data, context }) {
    const userId = context.session.user.id
    const total = data.urls.length

    for (let i = 0; i < data.urls.length; i++) {
      const url = data.urls[i]
      await reserveFirecrawlCredit(userId)

      const item = await prisma.savedItem
        .create({
          data: {
            url: url,
            userId,
            status: 'PROCESSING',
          },
        })
        .catch(async (error) => {
          await refundFirecrawlCredit(userId)
          throw error
        })

      let status: BulkScrapeProgress['status'] = 'success'

      try {
        const result = await firecrawl.scrape(url, {
          formats: ['markdown'],
          onlyMainContent: true,
        })

        await prisma.savedItem.update({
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
      } catch (error) {
        status = 'failed'
        await refundFirecrawlCredit(userId)
        await prisma.savedItem.update({
          where: { id: item.id },
          data: {
            status: 'FAILED',
          },
        })
      }

      const progress: BulkScrapeProgress = {
        completed: i + 1,
        total,
        url,
        status,
      }

      yield progress
    }
  })

export const getItemsFn = createServerFn({ method: 'GET' })
  .middleware([authMiddlewareFn])
  .handler(async ({ context }) => {
    const items = await prisma.savedItem.findMany({
      where: {
        userId: context.session.user.id,
      },
      orderBy: {
        createdAt: 'desc',
      },
    })

    return items
  })

export const getItemByIdFn = createServerFn({ method: 'GET' })
  .middleware([authMiddlewareFn])
  .inputValidator(z.object({ id: z.string() }))
  .handler(async ({ data, context }) => {
    const item = await prisma.savedItem.findFirst({
      where: {
        id: data.id,
        userId: context.session.user.id,
      },
    })

    if (!item) {
      throw notFound()
    }

    return item
  })

export const saveSummaryAndGenerateTagsFn = createServerFn({ method: 'POST' })
  .middleware([authMiddlewareFn])
  .inputValidator(
    z.object({
      id: z.string(),
      summary: z.string(),
    }),
  )
  .handler(async ({ context, data }) => {
    const existing = await prisma.savedItem.findUnique({
      where: {
        id: data.id,
        userId: context.session.user.id,
      },
    })

    if (!existing) {
      throw notFound()
    }

    const { text } = await generateText({
      model: openrouter.chat(AI_MODEL),
      system: `you are a helpful assistance that extract relevant tags from content summaries. Extract 3-5 short , relevant tags that categorize the content. Return ONLY a comma-separated list of tags , nothing else. example : technology, programming, web development, javascript`,
      prompt: `Extract tags from the following summary:\n\n${data.summary}`,
    })

    const tags = text
      .split(',')
      .map((tag) => tag.trim().toLowerCase())
      .filter((tag) => tag.length > 0)
      .slice(0, 5)

    const item = await prisma.savedItem.update({
      where: {
        id: data.id,
        userId: context.session.user.id,
      },

      data: {
        summary: data.summary,
        tags: tags,
      },
    })

    return item
  })

export const searchWebFn = createServerFn({ method: 'POST' })
  .middleware([authMiddlewareFn])
  .inputValidator(SearchSchema)
  .handler(async ({ data, context }) => {
    const userId = context.session.user.id
    await reserveFirecrawlCredit(userId)

    try {
      const result = await firecrawl.search(data.query, {
        limit: 5,
        scrapeOptions: {
          formats: ['markdown'],
          onlyMainContent: true,
        },
        tbs: 'qdr:y', // past year
      })

      return result.web?.map((item) => ({
        title: (item as SearchResultWeb).title,
        url: (item as SearchResultWeb).url,
        description: (item as SearchResultWeb).description,
      })) as SearchResultWeb[]
    } catch (error) {
      await refundFirecrawlCredit(userId)
      throw error
    }
  })
