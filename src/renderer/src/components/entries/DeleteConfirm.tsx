import { useState } from 'react'
import { Trash2 } from 'lucide-react'
import type { MonthEntry } from '@shared/types'
import { monthLabel } from '@shared/months'
import { Modal } from '@renderer/components/ui/Modal'
import { Button } from '@renderer/components/ui/Button'

interface DeleteConfirmProps {
  entry: MonthEntry | null
  onClose: () => void
  onConfirm: (entry: MonthEntry) => Promise<void>
}

export function DeleteConfirm({
  entry,
  onClose,
  onConfirm
}: DeleteConfirmProps): React.JSX.Element {
  const [submitting, setSubmitting] = useState(false)

  async function handleConfirm(): Promise<void> {
    if (!entry) return
    setSubmitting(true)
    try {
      await onConfirm(entry)
      onClose()
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Modal
      open={Boolean(entry)}
      title="Excluir lançamento"
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            Cancelar
          </Button>
          <Button
            variant="danger"
            icon={<Trash2 className="h-4 w-4" />}
            onClick={handleConfirm}
            disabled={submitting}
          >
            {submitting ? 'Excluindo...' : 'Excluir'}
          </Button>
        </>
      }
    >
      <p className="text-sm text-white/60">
        Tem certeza que deseja excluir o lançamento de{' '}
        <strong className="font-semibold text-white">
          {entry ? `${monthLabel(entry.month)} de ${entry.year}` : ''}
        </strong>
        ? Essa ação não pode ser desfeita.
      </p>
    </Modal>
  )
}
