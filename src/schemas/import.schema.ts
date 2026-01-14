import z from 'zod'

export const ImportSchema = z.object({
  url: z.url(),
})

export const BulkImportSchema = z.object({
  url: z.url(),
  search: z.string(),
})
