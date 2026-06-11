import { AlertTriangle } from 'lucide-react'
import Modal from './Modal'
import Spinner from './Spinner'

export default function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title = 'Confirmer',
  message,
  confirmLabel = 'Supprimer',
  loading = false,
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      size="sm"
      footer={
        <>
          <button className="btn btn-outline" onClick={onClose} disabled={loading}>
            Annuler
          </button>
          <button className="btn btn-dark" onClick={onConfirm} disabled={loading}>
            {loading ? <Spinner /> : confirmLabel}
          </button>
        </>
      }
    >
      <div className="flex gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-50 text-ram-red">
          <AlertTriangle size={20} />
        </div>
        <p className="text-sm text-gray-600">{message}</p>
      </div>
    </Modal>
  )
}
