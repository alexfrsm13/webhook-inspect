import DOMPurify from 'dompurify'
import { type ComponentProps, useEffect, useState } from 'react'
import { codeToHtml } from 'shiki'
import { twMerge } from 'tailwind-merge'

interface CodeBlockProps extends ComponentProps<'div'> {
  code: string
  language?: string
}

export function CodeBlock({
  className,
  code,
  language = 'json',
  ...props
}: CodeBlockProps) {
  const [parsedCode, setParsedCode] = useState('')

  const parsedCodePurify = DOMPurify.sanitize(parsedCode)

  useEffect(() => {
    if (code) {
      codeToHtml(code, {
        lang: language,
        theme: 'vesper',
      }).then((parsed) => setParsedCode(parsed))
    }
  }, [code, language])

  return (
    <div
      className={twMerge(
        'relative rounded-lg border border-zinc-800/60 overflow-x-auto',
        className,
      )}
      {...props}
    >
      <div
        dangerouslySetInnerHTML={{ __html: parsedCodePurify }}
        className='[&_pre]:p-4 [&_pre]:text-sm [&_pre]:font-mono [&_pre]:leading-relaxed'
      />
    </div>
  )
}
