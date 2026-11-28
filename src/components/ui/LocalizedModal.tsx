import { Modal, type ModalProps } from '@heroui/react'
import { X } from 'lucide-react'
import type { ComponentProps } from 'react'
import { useT } from '@/lib/i18n'

function CloseButton(props: ComponentProps<'button'>) {
  const t = useT()
  return <button {...props} aria-label={t('common.close')}><X className="size-4" aria-hidden /></button>
}

export function LocalizedModal(props: ModalProps) {
  return <Modal {...props} closeButton={props.closeButton ?? <CloseButton />} />
}
