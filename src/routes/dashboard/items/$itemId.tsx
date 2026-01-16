import { MessageResponse } from '@/components/ai-elements/message'
import { Badge } from '@/components/ui/badge'
import { Button, buttonVariants } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible'
import { getItemByIdFn, saveSummaryAndGenerateTagsFn } from '@/data/scrape'
import { cn } from '@/lib/utils'
import { createFileRoute, Link, useRouter } from '@tanstack/react-router'
import {
  ArrowLeft,
  Calendar,
  ChevronDown,
  ExternalLink,
  Loader2,
  Snowflake,
} from 'lucide-react'
import { useState } from 'react'
import { useCompletion } from '@ai-sdk/react'
import { toast } from 'sonner'

export const Route = createFileRoute('/dashboard/items/$itemId')({
  component: RouteComponent,
  loader: ({ params }) => getItemByIdFn({ data: { id: params.itemId } }),
  head: ({ loaderData }) => ({
    meta: [
      {
        title: loaderData?.title
          ? `${loaderData.title} - TanStack Crawler App`
          : 'Item Details - TanStack Crawler App',
      },
      {
        property: 'og:title',
        content: loaderData?.title
          ? `${loaderData.title} - TanStack Crawler App`
          : 'Item Details - TanStack Crawler App',
      },
    ],
  }),
})

function RouteComponent() {
  const data = Route.useLoaderData()
  const [contentOpened, setContentOpened] = useState(false)
  const router = useRouter()

  const { completion, complete, isLoading } = useCompletion({
    api: '/api/ai/summary',
    streamProtocol: 'text',
    initialCompletion: data.summary || '',
    body: {
      itemId: data.id,
    },
    onFinish: async (_prompt, completionText) => {
      await saveSummaryAndGenerateTagsFn({
        data: {
          id: data.id,
          summary: completionText,
        },
      })
      toast.success('Summary generated successfully!')
      router.invalidate()
    },
    onError: (error) => {
      toast.error(error.message)
    },
  })

  function handleGenerateSummary() {
    if (!data.content) {
      toast.error('No content available to summarize')
      return
    }

    complete(data.content)
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6 w-full">
      <div className="flex justify-start ">
        <Link
          to="/dashboard/items"
          className={buttonVariants({ variant: 'outline' })}
        >
          <ArrowLeft />
          Go Back
        </Link>
      </div>

      {data.ogImage && (
        <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-muted">
          <img
            src={data.ogImage}
            alt={data.title || 'Item Image'}
            className="h-full w-full object-cover rounded-md transition-transform hover:scale-105 duration-300"
          />
        </div>
      )}

      <div className="space-y-3">
        <h1 className="font-bold text-3xl tracking-tight">
          {data.title || 'Untitled Article'}
        </h1>

        <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
          {data.createdAt && (
            <span className="inline-flex items-center gap-1">
              <Calendar className="size-3.5" />
              saved on{' '}
              {new Date(data.createdAt).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </span>
          )}
        </div>

        <a
          href={data.url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-primary hover:underline text-sm "
        >
          Visit Source
          <ExternalLink className="inline-block size-3.5 ml-1" />
        </a>

        {data.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-2">
            {data.tags.map((tag, index) => (
              <Badge variant={"secondary"} key={index}>{tag}</Badge>
            ))}
          </div>
        )}

        {/* summary */}
        <Card className="border-primary/20 bg-primary/5 mt-3">
          <CardContent>
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 ">
                <h2 className="text-sm font-semibold uppercase tracking-wider text-primary mb-3">
                  Summary
                </h2>

                {completion || data.summary ? (
                  <MessageResponse>{completion}</MessageResponse>
                ) : (
                  <p className="text-muted-foreground italic">
                    {data.content
                      ? 'No summary generated yet. Generate with AI.'
                      : 'No content available to summarize'}
                  </p>
                )}
              </div>

              {data.content && !data.summary && (
                <Button
                  onClick={handleGenerateSummary}
                  disabled={isLoading}
                  variant="outline"
                  size={'sm'}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="animate-spin size-4 mr-2" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Snowflake className="size-4 mr-1" />
                      Generate
                    </>
                  )}
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {/* content section */}
        {data.content && (
          <Collapsible
            className=""
            open={contentOpened}
            onOpenChange={setContentOpened}
          >
            <CollapsibleTrigger asChild>
              <Button variant={'outline'} className="w-full justify-between">
                <span className="font-medium">Full Content</span>
                <ChevronDown
                  className={cn(contentOpened && 'rotate-180', 'size-4')}
                />
              </Button>
            </CollapsibleTrigger>

            <CollapsibleContent>
              <Card className="mt-2">
                <CardContent>
                  <MessageResponse>{data.content}</MessageResponse>
                </CardContent>
              </Card>
            </CollapsibleContent>
          </Collapsible>
        )}
      </div>
    </div>
  )
}
