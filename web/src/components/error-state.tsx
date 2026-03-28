import { AlertTriangleIcon, SearchXIcon, ServerCrashIcon } from 'lucide-react'

interface ErrorStateProps {
  status?: number
  title?: string
  description?: string
}

function getErrorInfo(status?: number) {
  if (status === 404) {
    return {
      icon: <SearchXIcon className='size-10 text-zinc-500' strokeWidth={1.5} />,
      title: 'Webhook não encontrado',
      description:
        'O webhook que você tentou acessar não existe ou já foi excluído.',
    }
  }

  if (status && status >= 400 && status < 500) {
    return {
      icon: (
        <AlertTriangleIcon
          className='size-10 text-zinc-500'
          strokeWidth={1.5}
        />
      ),
      title: 'Requisição inválida',
      description: 'Não foi possível processar a sua requisição.',
    }
  }

  return {
    icon: (
      <ServerCrashIcon className='size-10 text-zinc-500' strokeWidth={1.5} />
    ),
    title: 'Erro no servidor',
    description:
      'Algo deu errado ao buscar os dados. Tente novamente mais tarde.',
  }
}

export function ErrorState({ status, title, description }: ErrorStateProps) {
  const info = getErrorInfo(status)

  return (
    <div className='flex h-full items-center justify-center'>
      <div className='flex flex-col items-center justify-center gap-3 p-8 text-center'>
        <div className='flex items-center justify-center rounded-xl border border-zinc-800 bg-zinc-800/30 p-4'>
          {info.icon}
        </div>

        <div className='mt-1 space-y-1.5'>
          <h3 className='text-lg font-semibold text-zinc-200'>
            {title ?? info.title}
          </h3>

          <p className='text-sm text-zinc-400 max-w-sm'>
            {description ?? info.description}
          </p>
        </div>

        {status && (
          <span className='mt-2 rounded-md bg-zinc-800/50 px-2.5 py-1 font-mono text-xs text-zinc-500'>
            HTTP {status}
          </span>
        )}
      </div>
    </div>
  )
}
