import type { ReactNode } from 'react'
import { useLanguage } from '@/lib/i18n'
import { ruDiagnostics } from '@/lib/i18n/locales/ru'

export function ErrorDetails({ children }: { children: ReactNode }) {
  const language = useLanguage()
  if (language !== 'ru' || !children) return null
  return (
    <details className="mt-1 min-w-0 max-w-full text-left text-xs text-default-500">
      <summary className="cursor-pointer">{ruDiagnostics.details}</summary>
      <div className="selectable mt-1 font-mono wrap-anywhere">{children}</div>
    </details>
  )
}
