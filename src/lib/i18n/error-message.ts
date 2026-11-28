import { t, useI18nStore } from './index'
import { ruDiagnostics } from './locales/ru'

/** Display machine errors in Russian while retaining the original diagnostic for support. */
export function errorMessage({ code, message }: { code?: string | null; message: string }): string {
  if (useI18nStore.getState().language !== 'ru') return message
  if (code === 'diskFull') return t('errors.diskFull')
  return (code && Object.hasOwn(ruDiagnostics.byCode, code) ? ruDiagnostics.byCode[code] : undefined) ?? ruDiagnostics.unavailable
}
