import { prisma } from '@/db'
import { authMiddlewareFn } from '@/middlewares/auth.middleware'
import { FIRECRAWL_INITIAL_CREDITS } from '@/lib/firecrawl-credits.shared'
import { createServerFn } from '@tanstack/react-start'

export const getMyFirecrawlCreditsFn = createServerFn({ method: 'GET' })
  .middleware([authMiddlewareFn])
  .handler(async ({ context }) => {
    const userId = context.session.user.id

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { firecrawlCredits: true },
    })

    if (!user) {
      throw new Error('USER_NOT_FOUND')
    }

    if (user.firecrawlCredits == null) {
      await prisma.user.update({
        where: { id: userId },
        data: { firecrawlCredits: FIRECRAWL_INITIAL_CREDITS },
      })

      return {
        remaining: FIRECRAWL_INITIAL_CREDITS,
      }
    }

    return {
      remaining: user.firecrawlCredits,
    }
  })
