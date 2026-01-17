import { createAuthClient } from 'better-auth/react'

const BASE_URL = process.env.BETTER_AUTH_URL as string

export const authClient = createAuthClient({
  /** The base URL of the server (optional if you're using the same domain) */
  baseURL: BASE_URL,
})
