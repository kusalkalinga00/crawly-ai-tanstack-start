import { User } from 'better-auth'

export interface NavPrimaryProps {
  items: {
    title: string
    to: string
    activeOptions: {
      exact: boolean
    }
  }[]
}

export interface NavUserProps {
  user: User
}

export type BulkScrapeProgress = {
  completed: number
  total: number
  url: string
  status: 'success' | 'failed'
}
