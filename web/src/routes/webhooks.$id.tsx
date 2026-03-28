import { createFileRoute } from '@tanstack/react-router'
import { AxiosError } from 'axios'
import { Suspense } from 'react'
import { ErrorState } from '../components/error-state'
import { WebhookDetailsSkeleton } from '../components/skeletons/webhook-details-skeleton'
import { WebhookDetails } from '../components/webhook-details'

export const Route = createFileRoute('/webhooks/$id')({
  component: RouteComponent,
  errorComponent: RouteErrorComponent,
})

function RouteComponent() {
  const { id } = Route.useParams()

  return (
    <Suspense fallback={<WebhookDetailsSkeleton />}>
      <WebhookDetails id={id} />
    </Suspense>
  )
}

function RouteErrorComponent({ error }: { error: Error }) {
  const status = error instanceof AxiosError ? error.response?.status : undefined

  return <ErrorState status={status} />
}
