import { fastifyCors } from '@fastify/cors'
import { fastifySwagger } from '@fastify/swagger'
import ScalarApiReference from '@scalar/fastify-api-reference'
import { fastify } from 'fastify'
import {
  jsonSchemaTransform,
  serializerCompiler,
  validatorCompiler,
  type ZodTypeProvider,
} from 'fastify-type-provider-zod'
import { env } from '@/env'
import { captureWebhook } from './routes/capture-webhook'
import { deleteWebhook } from './routes/delete-webhook'
import { generateHandler } from './routes/generate-handler'
import { getWebhook } from './routes/get-webhook'
import { listWebhooks } from './routes/list-webhooks'

const PORT = env.PORT

const app = fastify().withTypeProvider<ZodTypeProvider>()

app.setValidatorCompiler(validatorCompiler)
app.setSerializerCompiler(serializerCompiler)

app.register(fastifyCors, {
  origin: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
})

app.register(fastifySwagger, {
  openapi: {
    info: {
      title: 'Webhook Inspect API',
      description: 'API for capturing and inspecting webhook requests.',
      version: '1.0.0',
    },
  },
  transform: jsonSchemaTransform,
})

app.register(ScalarApiReference, {
  routePrefix: '/docs',
  configuration: {
    darkMode: true,
    theme: 'elysiajs',
  },
})

app.register(listWebhooks)
app.register(getWebhook)
app.register(deleteWebhook)
app.register(captureWebhook)
app.register(generateHandler)

app.listen({ port: PORT, host: '0.0.0.0' }).then(() => {
  console.log(`🚀 HTTP Server Running on http://localhost:${PORT}`)
  console.log(`📕 Docs available at http://localhost:${PORT}/docs`)
})
