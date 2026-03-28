import { useMutation } from '@tanstack/react-query'
import { Loader2, Wand2 } from 'lucide-react'
import { api } from '../http/client'
import { generateHandlerResponseSchema } from '../http/schemas/webhooks'

interface GenerateHandlerButtonProps {
  webhookIds: string[]
  onCodeGenerated: (code: string) => void
}

export function GenerateHandlerButton({
  webhookIds,
  onCodeGenerated,
}: GenerateHandlerButtonProps) {
  const { mutate, isPending, isError } = useMutation({
    mutationFn: async (ids: string[]) => {
      const response = await api.post('/generate', {
        webhookIds: ids,
      })

      return generateHandlerResponseSchema.parse(response.data)
    },

    onSuccess: (data) => {
      onCodeGenerated(data.code)
    },
  })

  const isDisabled = webhookIds.length === 0 || isPending

  return (
    <div className='w-full'>
      <button
        type='button'
        disabled={isDisabled}
        className='bg-brand-500 hover:bg-brand-400 text-white w-full rounded-lg flex items-center justify-center gap-3 font-medium text-sm py-2.5 disabled:opacity-50 transition-all duration-150'
        onClick={() => mutate(webhookIds)}
      >
        {isPending ? (
          <Loader2 className='size-4 animate-spin' />
        ) : (
          <Wand2 className='size-4' />
        )}
        {isPending ? 'Gerando...' : 'Gerar Handler'}
      </button>

      {isError && (
        <span className='block text-red-400 text-xs font-medium text-center mt-2'>
          Não foi possível gerar o handler. Tente novamente.
        </span>
      )}
    </div>
  )
}
