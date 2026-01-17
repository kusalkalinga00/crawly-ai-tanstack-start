import { prisma } from '@/db'
import { openrouter } from '@/lib/open-router'
import { createFileRoute } from '@tanstack/react-router'
import { streamText } from 'ai'

const AI_MODEL = process.env.AI_MODEL!

export const Route = createFileRoute('/api/ai/summary')({
  server: {
    handlers: {
      POST: async ({ request, context }) => {
        const { itemId, prompt } = await request.json()

        if (!itemId || !prompt) {
          return new Response('Missing itemId or prompt', { status: 400 })
        }

        const item = await prisma.savedItem.findUnique({
          where: { id: itemId, userId: context?.session.user.id },
        })

        if (!item) {
          return new Response('Item not found', { status: 404 })
        }

        //  stream summary from AI service
        const result = streamText({
          model: openrouter.chat(AI_MODEL),
          system: `You are a helpful assistant that create concise, informative summaries of web content.Your summary should 
        - be 2-3 paragraph long
        - capture the main points and key takeways
        - written in clear professional tone
        - not include any markdown formatting`,
          prompt: `Please summarize following content:\n\n${prompt}`,
          timeout: 2 * 60 * 1000, // 2 minutes
          onError: (err) => {
            console.error('Error generating summary:', err)
            throw err
          },
        })

        // return the stream
        return result.toTextStreamResponse()
      },
    },
  },
})
