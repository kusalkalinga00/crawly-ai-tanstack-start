import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Progress } from '@/components/ui/progress'
import { bulkScrapeURLFn, searchWebFn } from '@/data/scrape'
import { isFirecrawlCreditsExhaustedError } from '@/lib/firecrawl-credits.shared'
import { notifyFirecrawlCreditsChanged } from '@/lib/firecrawl-credits.events'
import { SearchSchema } from '@/schemas/import.schema'
import { BulkScrapeProgress } from '@/types'
import { SearchResultWeb } from '@mendable/firecrawl-js'
import { createFileRoute } from '@tanstack/react-router'
import { Loader2, Search, Sparkles } from 'lucide-react'
import { useForm } from 'node_modules/@tanstack/react-form/dist/esm/useForm'
import { useState, useTransition } from 'react'
import { toast } from 'sonner'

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
  const [isPending, startTransition] = useTransition()
  const [bulkIsPending, startBulkTransition] = useTransition()
  const [searchResults, setSearchResults] = useState<Array<SearchResultWeb>>([])

  const [selectedURLs, setSelectedURLs] = useState<Set<string>>(new Set())
  const [bulkProgress, setBulkProgress] = useState<BulkScrapeProgress | null>(
    null,
  )

  const handleSelectAll = () => {
    if (selectedURLs.size === searchResults.length) {
      setSelectedURLs(new Set())
    } else {
      setSelectedURLs(new Set(searchResults.map((link) => link.url)))
    }
  }

  const handleToggleURL = (url: string) => {
    const newSelectedURLs = new Set(selectedURLs)
    if (newSelectedURLs.has(url)) {
      newSelectedURLs.delete(url)
    } else {
      newSelectedURLs.add(url)
    }

    setSelectedURLs(newSelectedURLs)
  }

  const handleBulkImport = () => {
    startBulkTransition(async () => {
      if (selectedURLs.size === 0) {
        toast.error('Please select at least one URL to import.')
        return
      }

      setBulkProgress({
        completed: 0,
        total: selectedURLs.size,
        url: '',
        status: 'success',
      })

      let successCount = 0
      let failedCount = 0

      try {
        for await (const update of await bulkScrapeURLFn({
          data: {
            urls: Array.from(selectedURLs),
          },
        })) {
          setBulkProgress(update)

          notifyFirecrawlCreditsChanged()

          if (update.status === 'success') {
            successCount++
          } else {
            failedCount++
          }
        }
      } catch (error) {
        setBulkProgress(null)
        if (isFirecrawlCreditsExhaustedError(error)) {
          toast.error(
            'Credit limit reached. You have no Firecrawl credits left.',
          )
          return
        }
        toast.error('Bulk import failed. Please try again.')
        return
      }

      setBulkProgress(null)

      if (failedCount > 0) {
        toast.success(
          `Imported ${successCount} URLs with ${failedCount} failures.`,
        )
      } else {
        toast.success(`Successfully imported all ${successCount} URLs!`)
      }
    })
  }

  const form = useForm({
    defaultValues: {
      query: '',
    },
    validators: {
      onSubmit: SearchSchema,
    },
    onSubmit: ({ value }) => {
      startTransition(async () => {
        try {
          const results = await searchWebFn({
            data: {
              query: value.query,
            },
          })
          setSearchResults(results)
          notifyFirecrawlCreditsChanged()
        } catch (error) {
          if (isFirecrawlCreditsExhaustedError(error)) {
            toast.error(
              'Credit limit reached. You have no Firecrawl credits left.',
            )
            return
          }
          toast.error('Search failed. Please try again.')
        }
      })
    },
  })

  return (
    <div className="flex flex-1 items-center justify-center py-8">
      <div className="w-full max-w-2xl space-y-6 px-4">
        <div className="text-center">
          <h1 className="text-3xl font-bold ">Discover</h1>
          <p className="text-muted-foreground pt-2">
            Search the web for the article on any topic
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="size-5 text-primary" />
              Search
            </CardTitle>
            <CardDescription>
              Search the web for articles on any topic using our powerful search
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-6 ">
            <form
              onSubmit={(e) => {
                e.preventDefault()
                form.handleSubmit()
              }}
            >
              <FieldGroup>
                <form.Field
                  name="query"
                  children={(field) => {
                    const isInvalid =
                      field.state.meta.isTouched && !field.state.meta.isValid
                    return (
                      <Field data-invalid={isInvalid}>
                        <FieldLabel htmlFor={field.name}>Query</FieldLabel>
                        <Input
                          id={field.name}
                          name={field.name}
                          value={field.state.value}
                          onBlur={field.handleBlur}
                          onChange={(e) => field.handleChange(e.target.value)}
                          aria-invalid={isInvalid}
                          placeholder="e.g. React Query tutorials"
                          autoComplete="off"
                        />
                        {isInvalid && (
                          <FieldError errors={field.state.meta.errors} />
                        )}
                      </Field>
                    )
                  }}
                />

                <Button type="submit" disabled={isPending}>
                  {isPending ? (
                    <>
                      <Loader2 className="size-5 animate-spin mr-2" />
                      Searching...
                    </>
                  ) : (
                    <>
                      <Search className="size-5 mr-2" />
                      Search
                    </>
                  )}
                </Button>
              </FieldGroup>
            </form>

            {searchResults.length > 0 && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium">
                    Found {searchResults.length} URLs
                  </p>

                  <Button
                    variant={'outline'}
                    size={'sm'}
                    onClick={handleSelectAll}
                  >
                    {selectedURLs.size === searchResults.length
                      ? 'Deselect All'
                      : 'Select All'}
                  </Button>
                </div>

                <div className="max-h-80 space-y-2 overflow-y-auto rounded-md border p-4">
                  {searchResults.map((link, index) => (
                    <label
                      key={index}
                      className="hover:bg-muted/50 flex cursor-pointer items-start gap-3 rounded-md p-2"
                    >
                      <Checkbox
                        checked={selectedURLs.has(link.url)}
                        onCheckedChange={() => handleToggleURL(link.url)}
                        className="mt-0.5 "
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate">
                          {link.title ?? 'Title has not been found'}
                        </p>
                        <p className="text-muted-foreground truncate text-xs">
                          {link.description ?? 'No description has been found'}
                        </p>
                        <p className="text-xs text-muted-foreground truncate">
                          {link.url}
                        </p>
                      </div>
                    </label>
                  ))}
                </div>

                {bulkProgress && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">
                        Importing: {bulkProgress.completed} /{' '}
                        {bulkProgress.total}
                      </span>
                      <span className="font-medium">
                        {Math.round(
                          (bulkProgress.completed / bulkProgress.total) * 100,
                        )}
                        %
                      </span>
                    </div>
                    <Progress
                      value={
                        (bulkProgress.completed / bulkProgress.total) * 100
                      }
                    />
                  </div>
                )}

                <Button
                  className="w-full"
                  onClick={handleBulkImport}
                  disabled={bulkIsPending}
                >
                  {bulkIsPending ? (
                    <>
                      <Loader2 className="animate-spin size-4" />
                      {bulkProgress
                        ? `Importing (${bulkProgress.completed}/${bulkProgress.total})...`
                        : 'Importing...'}
                    </>
                  ) : (
                    `Import Selected URLs (${selectedURLs.size})`
                  )}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
