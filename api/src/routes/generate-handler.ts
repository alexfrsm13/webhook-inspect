import { google } from '@ai-sdk/google'
import { generateText } from 'ai'
import { inArray } from 'drizzle-orm'
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import { z } from 'zod'
import { db } from '@/db'
import { webhooks } from '@/db/schema'

export const generateHandler: FastifyPluginAsyncZod = async (app) => {
  app.post(
    '/api/generate',
    {
      schema: {
        summary: 'Generate a TypeScript handler',
        tags: ['Webhooks'],
        body: z.object({
          webhookIds: z.array(z.string()),
        }),
        response: {
          201: z.object({
            code: z.string(),
          }),
          500: z.object({
            message: z.string(),
            details: z.any().optional(),
          }),
        },
      },
    },
    async (request, reply) => {
      const { webhookIds } = request.body

      const result = await db
        .select({
          body: webhooks.body,
        })
        .from(webhooks)
        .where(inArray(webhooks.id, webhookIds))

      const webhooksBodies = result.map((webhook) => webhook.body).join('\n\n')

      try {
        const { text } = await generateText({
          model: google('gemini-2.5-pro'),
          system: 'You are a TypeScript code generator.',
          prompt: `
            Analyze the following JSON payloads received from various webhooks:

            """
            ${webhooksBodies}
            """

            Based on these payloads, generate a complete TypeScript file containing:
            1. Zod schemas (using 'z' from 'zod') for validating each distinct type of webhook event present in the payloads.
            2. Inferred TypeScript types from the Zod schemas using z.infer.
            3. A main handler function (e.g., 'handleWebhook(payload: unknown)') that accepts the incoming webhook data.
            4. Logic inside the handler to safely determine the event type and validate the payload against the correct Zod schema.
            5. A switch-case or unified structure to process each specific event type, with comments indicating where to implement specific business logic.

            Important: Output strictly the raw TypeScript code. Do not include markdown code blocks (e.g., do not wrap in \`\`\`typescript), explanations, or introductions.
          `.trim(),
        })

        return reply.status(201).send({ code: text })
      } catch (error) {
        console.error('Falha ao gerar o handler com o Gemini:', error)

        return reply.status(500).send({
          message:
            'Erro ao se comunicar com o Gemini (Possável limite de cota atingido).',
          details: error instanceof Error ? error.message : String(error),
        })
      }
    },
  )
}
