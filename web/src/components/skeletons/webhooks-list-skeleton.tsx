import { WebhooksListSkeletonItem } from './webhooks-list-skeleton-item'

export function WebhooksListSkeleton() {
  return (
    <div className='flex-1 overflow-y-auto'>
      <div className='space-y-1 p-2'>
        {['sk-1', 'sk-2', 'sk-3', 'sk-4', 'sk-5', 'sk-6'].map((id) => (
          <WebhooksListSkeletonItem key={id} />
        ))}
      </div>
    </div>
  )
}
