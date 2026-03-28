import * as RadixCheckbox from '@radix-ui/react-checkbox'
import { CheckIcon } from 'lucide-react'
import { twMerge } from 'tailwind-merge'

interface CheckboxProps extends RadixCheckbox.CheckboxProps {}

export function Checkbox(props: CheckboxProps) {
  return (
    <RadixCheckbox.Root
      className={twMerge(
        'flex size-4 shrink-0 items-center justify-center rounded',
        'border border-zinc-600 bg-zinc-800 transition-colors hover:border-zinc-500',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400/50 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-900',
        'data-[state=checked]:border-brand-400 data-[state=checked]:bg-brand-400',
      )}
      {...props}
    >
      <RadixCheckbox.Indicator className='flex items-center justify-center text-zinc-900'>
        <CheckIcon className='size-3' strokeWidth={3} />
      </RadixCheckbox.Indicator>
    </RadixCheckbox.Root>
  )
}
