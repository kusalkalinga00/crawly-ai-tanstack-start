import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/dashboard/discover')({
  component: RouteComponent,
  head: () => ({
    meta: [
      {
        title: 'Discover Content - TanStack Crawler App',
      },
      {
        property: 'og:title',
        content: 'Discover Content - TanStack Crawler App',
      },
    ],
  }),
})

function RouteComponent() {
  return <div>Hello "/dashboard/discover"!</div>
}
