import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle } from '@/components/ui/card'
import { getItemsFn } from '@/data/scrape'
import { copyToClipboard } from '@/lib/utils'
import { createFileRoute, Link } from '@tanstack/react-router'
import { Copy } from 'lucide-react'

export const Route = createFileRoute('/dashboard/items/')({
  component: RouteComponent,
  loader: () => getItemsFn(),
})

function RouteComponent() {
  const data = Route.useLoaderData()
  return (
    <div className="grid gap-6 md:grid-cols-2">
      {data.map((item) => (
        <Card
          key={item.id}
          className="group overflow-hidden transition-all  hover:shadow-lg pt-0"
        >
          <Link to="/dashboard" className="block">
            {item.ogImage && (
              <div>
                <img
                  src={item.ogImage}
                  alt={item.title ?? 'Article image'}
                  className="h-full w-full object-cover transition-transform group-hover:scale-105"
                />
              </div>
            )}

            <CardHeader className="space-y-3 pt-4">
              <div className="flex items-center justify-between gap-2">
                <Badge
                  variant={
                    item.status === 'COMPLETED' ? 'default' : 'secondary'
                  }
                >
                  {item.status.toLocaleLowerCase()}
                </Badge>
                <Button
                  variant={'outline'}
                  size={'icon'}
                  className="size-8"
                  onClick={async (e) => {
                    e.preventDefault()
                    await copyToClipboard(item.url)
                  }}
                >
                  <Copy className="size-4" />
                </Button>
              </div>

              <CardTitle className="line-clamp-1 text-xl leading-snug group-hover:text-primary transition-colors">
                {item.title || 'Untitled Article'}
              </CardTitle>
            </CardHeader>
          </Link>
        </Card>
      ))}
    </div>
  )
}
