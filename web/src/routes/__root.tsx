import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { createRootRoute, Outlet } from '@tanstack/react-router'
import { AxiosError } from 'axios'
import { Group, Panel, Separator } from 'react-resizable-panels'
import { ErrorState } from '../components/error-state'
import { Sidebar } from '../components/sidebar'

const queryClient = new QueryClient()

const RootLayout = () => (
  <QueryClientProvider client={queryClient}>
    <div className='h-screen bg-zinc-900'>
      <Group orientation='horizontal'>
        <Panel defaultSize={'20%'} minSize={'15%'} maxSize={'40%'}>
          <Sidebar />
        </Panel>

        <Separator className='w-px bg-zinc-800/60 hover:bg-zinc-600 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-0' />

        <Panel defaultSize={'80%'} minSize={'60%'}>
          <Outlet />
        </Panel>
      </Group>
    </div>
  </QueryClientProvider>
)

function NotFoundComponent() {
  return (
    <ErrorState
      status={404}
      title='Página não encontrada'
      description='A página que você tentou acessar não existe.'
    />
  )
}

function RootErrorComponent({ error }: { error: Error }) {
  const status =
    error instanceof AxiosError ? error.response?.status : undefined

  return <ErrorState status={status} />
}

export const Route = createRootRoute({
  component: RootLayout,
  notFoundComponent: NotFoundComponent,
  errorComponent: RootErrorComponent,
})
