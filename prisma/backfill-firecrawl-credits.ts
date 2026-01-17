import { PrismaClient } from '../src/generated/prisma/client.js'
import { PrismaPg } from '@prisma/adapter-pg'

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
})

const prisma = new PrismaClient({ adapter })

async function main() {
  const initial = 5

  const result = await prisma.$executeRaw`
    UPDATE "user"
    SET "firecrawlCredits" = ${initial}
    WHERE "firecrawlCredits" IS NULL
  `

  console.log('✅ Backfilled firecrawl credits for existing users')
  console.log('Rows updated:', result)
}

main()
  .catch((e) => {
    console.error('❌ Backfill failed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
