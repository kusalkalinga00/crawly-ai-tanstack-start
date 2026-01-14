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
