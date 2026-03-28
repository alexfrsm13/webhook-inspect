import { Skeleton } from '../ui/skeleton'

interface WebhookDetailsSkeletonProps {
  /** Linhas de tabela a exibir em cada seção (default: 4) */
  rows?: number
}

function SectionSkeleton({ rows = 4 }: { rows: number }) {
  return (
    <div className='space-y-4'>
      {/* SectionTitle */}
      <Skeleton className='h-5 w-40' />

      {/* SectionDataTable */}
      <div className='overflow-hidden rounded-lg border border-zinc-800'>
        <table className='w-full'>
          <tbody>
            {Array.from({ length: rows }).map((_, i) => (
              <tr
                // biome-ignore lint/suspicious/noArrayIndexKey: skeleton estático
                key={i}
                className='border-b border-zinc-800 last:border-0'
              >
                <td className='w-1/3 bg-zinc-800/50 border-r border-zinc-800 p-3'>
                  <Skeleton className='h-4 w-24' />
                </td>
                <td className='p-3'>
                  <Skeleton className='h-4 w-3/4' />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function CodeBlockSkeleton() {
  return (
    <div className='space-y-4'>
      {/* SectionTitle */}
      <Skeleton className='h-5 w-32' />

      {/* CodeBlock */}
      <div className='rounded-lg border border-zinc-800 p-4 space-y-2'>
        <Skeleton className='h-4 w-1/2' />
        <Skeleton className='h-4 w-3/4' />
        <Skeleton className='h-4 w-2/3' />
        <Skeleton className='h-4 w-1/3' />
        <Skeleton className='h-4 w-5/6' />
        <Skeleton className='h-4 w-1/2' />
      </div>
    </div>
  )
}

export function WebhookDetailsSkeleton({
  rows = 4,
}: WebhookDetailsSkeletonProps) {
  return (
    <div className='flex h-full flex-col'>
      {/* WebhookDetailHeader skeleton */}
      <div className='space-y-4 border-b border-zinc-800 p-6'>
        <div className='flex items-center gap-3'>
          <Skeleton className='h-7 w-16 rounded-lg' />
          <Skeleton className='h-6 w-48' />
        </div>

        <div className='flex items-center gap-2'>
          <Skeleton className='h-4 w-28' />
          <span className='w-px h-4 bg-zinc-800' />
          <Skeleton className='h-4 w-36' />
        </div>
      </div>

      {/* Corpo */}
      <div className='flex-1 overflow-y-auto'>
        <div className='space-y-6 p-6'>
          <SectionSkeleton rows={rows} />
          <SectionSkeleton rows={rows} />
          <SectionSkeleton rows={rows} />
          <CodeBlockSkeleton />
        </div>
      </div>
    </div>
  )
}
