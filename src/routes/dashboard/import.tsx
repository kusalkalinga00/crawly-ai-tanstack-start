import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { createFileRoute } from '@tanstack/react-router'
import { Globe, LinkIcon, Loader2 } from 'lucide-react'
import { useForm } from '@tanstack/react-form'
import { BulkImportSchema, ImportSchema } from '@/schemas/import.schema'
import { useState, useTransition } from 'react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { bulkScrapeURLFn, mapURLFn, scrapeUrlFn } from '@/data/scrape'
import { isFirecrawlCreditsExhaustedError } from '@/lib/firecrawl-credits.shared'
import { notifyFirecrawlCreditsChanged } from '@/lib/firecrawl-credits.events'
import { toast } from 'sonner'
import { type SearchResultWeb } from '@mendable/firecrawl-js'
import { Checkbox } from '@/components/ui/checkbox'
import { BulkScrapeProgress } from '@/types'
import { Progress } from '@/components/ui/progress'

export const Route = createFileRoute('/dashboard/import')({
  component: RouteComponent,
  head: () => ({
    meta: [
      {
        title: 'Import Content - TanStack Crawler App',
      },
      {
        property: 'og:title',
        content: 'Import Content - TanStack Crawler App',
      },
    ],
  }),
})

function RouteComponent() {
  const [isPending, startTransition] = useTransition()
  const [bulkIsPending, startBulkTransition] = useTransition()

  // bulk import state
  const [discoverLinks, setDiscoverLinks] = useState<SearchResultWeb[]>([])

  const [selectedURLs, setSelectedURLs] = useState<Set<string>>(new Set())

  const [bulkProgress, setBulkProgress] = useState<BulkScrapeProgress | null>(
    null,
  )

  const handleSelectAll = () => {
    if (selectedURLs.size === discoverLinks.length) {
      setSelectedURLs(new Set())
    } else {
      setSelectedURLs(new Set(discoverLinks.map((link) => link.url)))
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

          // Each yielded update corresponds to one scrape attempt.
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
      url: '',
    },
    validators: {
      onSubmit: ImportSchema,
    },
    onSubmit: ({ value }) => {
      startTransition(async () => {
        try {
          const item = await scrapeUrlFn({
            data: value,
          })

          if (item.status === 'FAILED') {
            toast.error('Failed to scrape URL. Please try again.')
            return
          }

          toast.success('URL scraped successfully!')
          notifyFirecrawlCreditsChanged()
        } catch (error) {
          if (isFirecrawlCreditsExhaustedError(error)) {
            toast.error(
              'Credit limit reached. You have no Firecrawl credits left.',
            )
            return
          }
          toast.error('Failed to import URL. Please try again.')
        }
      })
    },
  })

  const bulkForm = useForm({
    defaultValues: {
      url: '',
      search: '',
    },
    validators: {
      onSubmit: BulkImportSchema,
    },
    onSubmit: ({ value }) => {
      startTransition(async () => {
        try {
          const result = await mapURLFn({
            data: value,
          })
          setDiscoverLinks(result)
          notifyFirecrawlCreditsChanged()
        } catch (error) {
          if (isFirecrawlCreditsExhaustedError(error)) {
            toast.error(
              'Credit limit reached. You have no Firecrawl credits left.',
            )
            return
          }
          toast.error('Failed to discover links. Please try again.')
        }
      })
    },
  })

  return (
    <div className="flex flex-1 items-center justify-center py-8">
      <div className="w-full max-w-2xl space-y-6 px-4">
        <div className="text-center">
          <h1 className="text-3xl font-bold">Import Content</h1>
          <p className="text-muted-foreground pt-1">
            Save web pages to your later reading
          </p>
        </div>

        <Tabs defaultValue="single">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="single" className="gap-2">
              <LinkIcon className="size-4" />
              Single URL
            </TabsTrigger>
            <TabsTrigger value="bulk" className="gap-2">
              <Globe className="size-4" />
              Bulk Import
            </TabsTrigger>
          </TabsList>

          <TabsContent value="single" className="">
            <Card>
              <CardHeader>
                <CardTitle>Import a Single URL</CardTitle>
                <CardDescription>
                  Scrape and save content from any web!
                </CardDescription>
              </CardHeader>

              <CardContent>
                <form
                  onSubmit={(e) => {
                    e.preventDefault()
                    form.handleSubmit()
                  }}
                >
                  <FieldGroup>
                    <form.Field
                      name="url"
                      children={(field) => {
                        const isInvalid =
                          field.state.meta.isTouched &&
                          !field.state.meta.isValid
                        return (
                          <Field data-invalid={isInvalid}>
                            <FieldLabel htmlFor={field.name}>URL</FieldLabel>
                            <Input
                              id={field.name}
                              name={field.name}
                              value={field.state.value}
                              onBlur={field.handleBlur}
                              onChange={(e) =>
                                field.handleChange(e.target.value)
                              }
                              aria-invalid={isInvalid}
                              placeholder="https://tanstack.com/start/latest"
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
                          <Loader2 className="animate-spin size-4" />{' '}
                          processing...
                        </>
                      ) : (
                        'Import URL'
                      )}
                    </Button>
                  </FieldGroup>
                </form>
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="bulk" className="">
            <Card>
              <CardHeader>
                <CardTitle>Bulk Import</CardTitle>
                <CardDescription>
                  Discover and import multiple URLs from a website at once!
                </CardDescription>
              </CardHeader>

              <CardContent className="space-y-6">
                <form
                  onSubmit={(e) => {
                    e.preventDefault()
                    bulkForm.handleSubmit()
                  }}
                >
                  <FieldGroup>
                    <bulkForm.Field
                      name="url"
                      children={(field) => {
                        const isInvalid =
                          field.state.meta.isTouched &&
                          !field.state.meta.isValid
                        return (
                          <Field data-invalid={isInvalid}>
                            <FieldLabel htmlFor={field.name}>URL</FieldLabel>
                            <Input
                              id={field.name}
                              name={field.name}
                              value={field.state.value}
                              onBlur={field.handleBlur}
                              onChange={(e) =>
                                field.handleChange(e.target.value)
                              }
                              aria-invalid={isInvalid}
                              placeholder="https://tanstack.com/start/latest"
                              autoComplete="off"
                            />
                            {isInvalid && (
                              <FieldError errors={field.state.meta.errors} />
                            )}
                          </Field>
                        )
                      }}
                    />

                    <bulkForm.Field
                      name="search"
                      children={(field) => {
                        const isInvalid =
                          field.state.meta.isTouched &&
                          !field.state.meta.isValid
                        return (
                          <Field data-invalid={isInvalid}>
                            <FieldLabel htmlFor={field.name}>
                              Filter (optional)
                            </FieldLabel>
                            <Input
                              id={field.name}
                              name={field.name}
                              value={field.state.value}
                              onBlur={field.handleBlur}
                              onChange={(e) =>
                                field.handleChange(e.target.value)
                              }
                              aria-invalid={isInvalid}
                              placeholder="e.g. blog, docs, tutorial"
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
                          <Loader2 className="animate-spin size-4" />{' '}
                          processing...
                        </>
                      ) : (
                        'Import URLs'
                      )}
                    </Button>
                  </FieldGroup>
                </form>

                {/* discover URLs list */}

                {discoverLinks.length > 0 && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium">
                        Found {discoverLinks.length} URLs
                      </p>

                      <Button
                        variant={'outline'}
                        size={'sm'}
                        onClick={handleSelectAll}
                      >
                        {selectedURLs.size === discoverLinks.length
                          ? 'Deselect All'
                          : 'Select All'}
                      </Button>
                    </div>

                    <div className="max-h-80 space-y-2 overflow-y-auto rounded-md border p-4">
                      {discoverLinks.map((link, index) => (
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
                              {link.description ??
                                'No description has been found'}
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
                              (bulkProgress.completed / bulkProgress.total) *
                                100,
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
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
