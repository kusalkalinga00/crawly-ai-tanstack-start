import { prisma } from '@/db'
import {
  FIRECRAWL_CREDITS_EXHAUSTED_CODE,
  FIRECRAWL_INITIAL_CREDITS,
} from '@/lib/firecrawl-credits.shared'

export async function reserveFirecrawlCredit(userId: string) {
  // Backfill for existing users created before this column existed.
  // (Prisma defaults only apply to new rows; older rows may have NULL.)
  await prisma.$executeRaw`
    UPDATE "user"
    SET "firecrawlCredits" = ${FIRECRAWL_INITIAL_CREDITS}
    WHERE "id" = ${userId}
      AND "firecrawlCredits" IS NULL
  `

  const result = await prisma.user.updateMany({
    where: {
      id: userId,
      firecrawlCredits: {
        gt: 0,
      },
    },
    data: {
      firecrawlCredits: {
        decrement: 1,
      },
    },
  })

  if (result.count !== 1) {
    throw new Error(FIRECRAWL_CREDITS_EXHAUSTED_CODE)
  }
}

export async function refundFirecrawlCredit(userId: string) {
  // If credits are NULL for any reason, set them back to the initial amount.
  await prisma.$executeRaw`
    UPDATE "user"
    SET "firecrawlCredits" = ${FIRECRAWL_INITIAL_CREDITS}
    WHERE "id" = ${userId}
      AND "firecrawlCredits" IS NULL
  `

  // Guard against accidentally exceeding the initial cap.
  await prisma.user.updateMany({
    where: {
      id: userId,
      firecrawlCredits: {
        lt: FIRECRAWL_INITIAL_CREDITS,
      },
    },
    data: {
      firecrawlCredits: {
        increment: 1,
      },
    },
  })
}
