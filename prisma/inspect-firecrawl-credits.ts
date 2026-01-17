import { PrismaClient } from '../src/generated/prisma/client.js'
import { PrismaPg } from '@prisma/adapter-pg'

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
})

const prisma = new PrismaClient({ adapter })

async function main() {
  const total = await prisma.user.count()

  const nullCount = await prisma.user.count({
    where: {
      // Prisma type doesn't allow null checks on required fields, so use raw.
      // We'll compute null count via SQL.
    } as any,
  })

  const sqlNullCount = await prisma.$queryRaw<Array<{ count: bigint }>>`
    SELECT COUNT(*)::bigint as count
    FROM "user"
    WHERE "firecrawlCredits" IS NULL
  `

  const minMax = await prisma.$queryRaw<
    Array<{ min: number | null; max: number | null }>
  >`
    SELECT MIN("firecrawlCredits") as min, MAX("firecrawlCredits") as max
    FROM "user"
  `

  const sample = await prisma.user.findFirst({
    select: {
      id: true,
      email: true,
      firecrawlCredits: true,
      createdAt: true,
    },
    orderBy: {
      createdAt: 'desc',
    },
  })

  console.log('Users total:', total)
  console.log(
    'Users with NULL firecrawlCredits:',
    Number(sqlNullCount[0]?.count ?? 0n),
  )
  console.log('Min/Max firecrawlCredits:', minMax[0])
  console.log('Newest user sample:', sample)

  // Avoid unused var lint warnings if tooling checks this file.
  void nullCount
}

main()
  .catch((e) => {
    console.error('❌ Inspect failed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
