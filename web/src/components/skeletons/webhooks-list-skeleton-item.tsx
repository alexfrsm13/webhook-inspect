import { Skeleton } from '../ui/skeleton'

export function WebhooksListSkeletonItem() {
  return (
    <div className='rounded-lg px-4 py-2.5'>
      <div className='flex items-start gap-3'>
        <Skeleton className='size-4' />

        <div className='flex flex-1 min-w-0 items-start gap-3'>
          <Skeleton className='w-12 h-4' />

          <div className='flex-1 min-w-0 space-y-2'>
            <Skeleton className='h-3.5 w-3/4' />
            <Skeleton className='h-3 w-1/3 opacity-60' />
          </div>
        </div>
      </div>
    </div>
  )
}

