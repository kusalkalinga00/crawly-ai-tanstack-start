import { Badge } from '@/components/ui/badge'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { buttonVariants } from '@/components/ui/button'
import { authClient } from '@/lib/auth-client'
import { Link } from '@tanstack/react-router'
import {
  ArrowRight,
  Globe,
  Layers3,
  ShieldCheck,
  Sparkles,
  Wand2,
} from 'lucide-react'

export function HomeView() {
  const { data: session, isPending } = authClient.useSession()

  return (
    <main>
      <section className="relative overflow-hidden border-b">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -top-28 left-1/2 h-72 w-3xl -translate-x-1/2 rounded-full bg-linear-to-r from-primary/15 via-transparent to-primary/10 blur-3xl" />
        </div>

        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 md:grid-cols-2 md:items-center">
          <div className="relative">
            <Badge variant="outline" className="mb-4">
              <Sparkles className="size-3" />
              AI-powered web crawling
            </Badge>

            <h2 className="text-balance text-3xl font-semibold tracking-tight md:text-4xl">
              Crawl pages. Extract the signal. Save it as knowledge.
            </h2>
            <p className="mt-3 text-pretty text-sm text-muted-foreground">
              Crawly AI maps a site, scrapes the main content, and stores clean
              markdown so you can organize and revisit what matters.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              {isPending ? null : session ? (
                <>
                  <Link to="/dashboard" className={buttonVariants()}>
                    Go to Dashboard <ArrowRight className="ml-1 size-3.5" />
                  </Link>
                  <Link
                    to="/dashboard/import"
                    className={buttonVariants({ variant: 'secondary' })}
                  >
                    Import a URL
                  </Link>
                </>
              ) : (
                <>
                  <Link to="/signup" className={buttonVariants()}>
                    Get Started <ArrowRight className="ml-1 size-3.5" />
                  </Link>
                  <Link
                    to="/login"
                    className={buttonVariants({ variant: 'secondary' })}
                  >
                    Login
                  </Link>
                </>
              )}
            </div>

            <div className="mt-6 flex flex-wrap gap-2 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1">
                <ShieldCheck className="size-3.5" />
                Auth-protected workspace
              </span>
              <span className="inline-flex items-center gap-1">
                <Globe className="size-3.5" />
                Main-content extraction
              </span>
              <span className="inline-flex items-center gap-1">
                <Layers3 className="size-3.5" />
                Bulk discovery + import
              </span>
            </div>
          </div>

          <div className="relative">
            <Card className="bg-background/60">
              <CardHeader>
                <CardTitle>Powered by</CardTitle>
                <CardDescription>
                  Crawly uses the Firecrawl + OpenRouter SDKs to crawl pages and
                  process them with AI.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4">
                  <div className="flex items-center justify-between">
                    <Badge variant="secondary" className="text-primary">
                      <Wand2 className="size-3" />
                      AI endpoints + SDKs
                    </Badge>
                  </div>

                  <div className="grid gap-4 xl:grid-cols-2 md:items-center">
                    <div className="rounded-xl border bg-background p-4">
                      <div className="relative mx-auto aspect-square w-full max-w-[18rem]">
                        <div className="absolute left-1/2 top-[5%] -translate-x-1/2">
                          <div className="grid justify-items-center gap-2">
                            <div className="rounded-2xl border bg-background p-2 shadow-sm">
                              <img
                                src="/crawly-logo.png"
                                alt="Crawly"
                                className="h-10 w-10 rounded-full bg-accent-foreground dark:bg-[#0a0a0a]"
                              />
                            </div>
                            <div className="text-xs font-medium">Crawly</div>
                          </div>
                        </div>

                        <div className="absolute left-[5%] top-[55%]">
                          <div className="grid justify-items-center gap-2">
                            <div className="rounded-2xl border bg-background p-2 shadow-sm">
                              <img
                                src="/firecrawl-logo.png"
                                alt="Firecrawl"
                                className="h-10 w-10 rounded-md bg-background object-contain"
                              />
                            </div>
                            <div className="text-xs font-medium">Firecrawl</div>
                          </div>
                        </div>

                        <div className="absolute right-[5%] top-[55%]">
                          <div className="grid justify-items-center gap-2">
                            <div className="rounded-2xl border bg-background p-2 shadow-sm">
                              <img
                                src="/openrouter.svg"
                                alt="OpenRouter"
                                className="h-10 w-10 rounded-md  object-contain p-1 dark:invert"
                              />
                            </div>
                            <div className="text-xs font-medium">
                              OpenRouter
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-3 text-sm">
                      <div className="rounded-lg border bg-background p-3">
                        <div className="text-xs font-medium">
                          Crawl + extract
                        </div>
                        <div className="mt-1 text-xs text-muted-foreground">
                          Firecrawl handles mapping and main-content scraping.
                        </div>
                      </div>
                      <div className="rounded-lg border bg-background p-3">
                        <div className="text-xs font-medium">
                          Analyze with LLMs
                        </div>
                        <div className="mt-1 text-xs text-muted-foreground">
                          OpenRouter routes requests to the right model.
                        </div>
                      </div>
                      <div className="rounded-lg border bg-background p-3">
                        <div className="text-xs font-medium">
                          Save to your library
                        </div>
                        <div className="mt-1 text-xs text-muted-foreground">
                          Crawly stores the cleaned markdown and metadata.
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12">
        <div className="mb-6">
          <h3 className="text-base font-medium">
            Minimal workflow, powerful output
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Everything is designed to be fast, readable, and easy to organize.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Globe className="size-4 text-primary" />
                Map a site
              </CardTitle>
              <CardDescription>
                Discover relevant links before scraping.
              </CardDescription>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              Use search + limits to keep crawls targeted.
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="size-4 text-primary" />
                Clean content
              </CardTitle>
              <CardDescription>
                Extract main content as markdown.
              </CardDescription>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              Great for notes, summaries, and internal knowledge bases.
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Layers3 className="size-4 text-primary" />
                Organize items
              </CardTitle>
              <CardDescription>
                Keep everything in one dashboard.
              </CardDescription>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              Track statuses like processing, completed, and failed.
            </CardContent>
          </Card>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-16">
        <Card>
          <CardHeader>
            <CardTitle>How it works</CardTitle>
            <CardDescription>
              A simple loop: discover → scrape → save → revisit.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-3">
              <div className="rounded-lg border bg-background p-4">
                <div className="text-xs font-medium text-primary">1. Pick a source</div>
                <div className="mt-1 text-sm text-muted-foreground">
                  Paste a URL or map a domain to find pages.
                </div>
              </div>
              <div className="rounded-lg border bg-background p-4">
                <div className="text-xs font-medium text-primary">
                  2. Scrape main content
                </div>
                <div className="mt-1 text-sm text-muted-foreground">
                  We extract the readable content and metadata.
                </div>
              </div>
              <div className="rounded-lg border bg-background p-4">
                <div className="text-xs font-medium text-primary">
                  3. Use it in your flow
                </div>
                <div className="mt-1 text-sm text-muted-foreground">
                  Save items, review later, and build a knowledge library.
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs text-muted-foreground">
                Tip: Start small—scrape a single page, then scale to bulk.
              </div>
              <Link
                to={session ? '/dashboard/import' : '/signup'}
                className={buttonVariants({ variant: 'outline' })}
              >
                {session ? 'Start an Import' : 'Create an Account'}
                <ArrowRight className="ml-1 size-3.5" />
              </Link>
            </div>
          </CardContent>
        </Card>
      </section>
    </main>
  )
}
