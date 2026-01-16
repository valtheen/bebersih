import { useState, useCallback } from 'react'
import ConfirmModal, { ConfirmType } from './ConfirmModal'

interface ConfirmOptions {
  title?: string
  message: string
  confirmText?: string
  cancelText?: string
  type?: ConfirmType
}

export const useConfirm = () => {
  const [confirmState, setConfirmState] = useState<{
    isOpen: boolean
    options: ConfirmOptions | null
    onConfirm: (() => void) | null
    onCancel: (() => void) | null
  }>({
    isOpen: false,
    options: null,
    onConfirm: null,
    onCancel: null,
  })

  const confirm = useCallback(
    (options: ConfirmOptions): Promise<boolean> => {
      return new Promise((resolve) => {
        setConfirmState({
          isOpen: true,
          options,
          onConfirm: () => {
            setConfirmState({ isOpen: false, options: null, onConfirm: null, onCancel: null })
            resolve(true)
          },
          onCancel: () => {
            setConfirmState({ isOpen: false, options: null, onConfirm: null, onCancel: null })
            resolve(false)
          },
        })
      })
    },
    []
  )

  const handleClose = useCallback(() => {
    if (confirmState.onCancel) {
      confirmState.onCancel()
    } else {
      setConfirmState({ isOpen: false, options: null, onConfirm: null, onCancel: null })
    }
  }, [confirmState])

  const ConfirmDialog = confirmState.isOpen && confirmState.options ? (
    <ConfirmModal
      isOpen={confirmState.isOpen}
      onClose={handleClose}
      onConfirm={confirmState.onConfirm || (() => {})}
      title={confirmState.options.title || 'Konfirmasi'}
      message={confirmState.options.message}
      confirmText={confirmState.options.confirmText}
      cancelText={confirmState.options.cancelText}
      type={confirmState.options.type}
    />
  ) : null

  return { confirm, ConfirmDialog }
}
