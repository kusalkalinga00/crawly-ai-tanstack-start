# Crawly AI - an AI-Powered Web Crawler and Content Scraper

![Crawly AI screenshot](public/crawly_ai_ss.png)

Crawly AI helps you turn web pages into **clean notes**.

Save a link, let Crawly AI pull out the important text, then get a **clear summary** and **helpful tags** so you can find it later.

## What You Can Do

- Save links you want to read later
- Import one link, or import multiple links in one go
- Search the web and import results
- Get an AI summary (it appears as it’s being generated)
- Automatically generate 3–5 tags for quick organization

## How Crawly AI Works (Simple Version)

1. **You paste a URL** (or pick from search results)
2. **Crawly AI extracts the main content** (skipping menus/ads where possible)
3. **AI generates a summary** so you can understand it fast
4. **AI suggests tags** so you can organize and re-find it later

## AI Features (What’s Actually Powered by AI)

- **Streaming summaries**: you see the summary as it’s generated, instead of waiting for the whole thing.
- **Auto-tagging**: Crawly AI reads the summary and suggests 3–5 short tags.
- **Clean extraction before AI**: pages are first converted to readable text so the summary quality is better.

## AI Libraries Used (High Level)

- **Firecrawl** (`@mendable/firecrawl-js`) — extracts main page content into clean markdown.
- **Vercel AI SDK** (`ai`, `@ai-sdk/react`) — handles AI text generation + streaming.
- **OpenRouter** (`@openrouter/ai-sdk-provider`) — lets you choose which AI model to use.

---

<details>
<summary><strong>For Developers (Local Setup)</strong></summary>

### Requirements

- Node.js (see `engines` in `package.json`)
- pnpm
- A Postgres database

### Environment Variables

Create a `.env.local` file (or set these in your hosting provider):

```bash
# Database
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/DB"

# Firecrawl
FIRECRAWL_API_KEY="..."

# OpenRouter (AI SDK provider)
AI_KEY="..."

# Choose the model to use via OpenRouter
AI_MODEL="openai/gpt-4o-mini"  # example

# Better Auth client base URL
BETTER_AUTH_URL="http://localhost:3000"
```

### Run Locally

```bash
pnpm install
pnpm dev
```

App runs at `http://localhost:3000`.

### Database (Prisma)

```bash
pnpm db:generate
pnpm db:push
pnpm db:seed
pnpm db:studio
```

### Useful Commands

```bash
pnpm build
pnpm preview

pnpm test
pnpm lint
pnpm format
```

</details>
