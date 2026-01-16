import { useState } from 'react'
import { X, AlertTriangle } from 'lucide-react'
import { Button } from '../ui/button'

interface CancelBookingModalProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void
  orderId?: string
  title?: string
}

const CancelBookingModal = ({ 
  isOpen, 
  onClose, 
  onConfirm, 
  orderId,
  title = 'Batalkan Booking'
}: CancelBookingModalProps) => {
  const [confirmText, setConfirmText] = useState('')
  const [step, setStep] = useState(1) // 1: first confirmation, 2: second confirmation

  if (!isOpen) return null

  const handleFirstConfirm = () => {
    if (step === 1) {
      setStep(2)
    }
  }

  const handleFinalConfirm = () => {
    if (confirmText.toLowerCase() === 'batal' || confirmText.toLowerCase() === 'cancel') {
      onConfirm()
      handleClose()
    }
  }

  const handleClose = () => {
    setStep(1)
    setConfirmText('')
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={handleClose}
      />

      {/* Modal */}
      <div className="relative bg-white rounded-2xl shadow-2xl max-w-md w-full mx-4 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
              <AlertTriangle className="w-5 h-5 text-red-600" />
            </div>
            <h2 className="text-xl font-bold text-gray-900">{title}</h2>
          </div>
          <button
            onClick={handleClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {step === 1 ? (
            <>
              <div className="mb-6">
                <p className="text-gray-700 mb-4">
                  Apakah Anda yakin ingin membatalkan booking ini?
                </p>
                {orderId && (
                  <p className="text-sm text-gray-600 mb-2">
                    <span className="font-medium">Order ID:</span> {orderId}
                  </p>
                )}
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                  <p className="text-sm text-amber-800">
                    <strong>Perhatian:</strong> Tindakan ini tidak dapat dibatalkan. 
                    Jika Anda membatalkan booking, Anda perlu membuat booking baru untuk menggunakan layanan.
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <Button
                  variant="outline"
                  onClick={handleClose}
                  className="flex-1"
                >
                  Tidak, Kembali
                </Button>
                <Button
                  onClick={handleFirstConfirm}
                  className="flex-1 bg-red-600 hover:bg-red-700 text-white"
                >
                  Ya, Lanjutkan
                </Button>
              </div>
            </>
          ) : (
            <>
              <div className="mb-6">
                <p className="text-gray-700 mb-4 font-medium">
                  Konfirmasi Pembatalan
                </p>
                <p className="text-sm text-gray-600 mb-4">
                  Untuk memastikan, ketik <strong>"BATAL"</strong> atau <strong>"CANCEL"</strong> di bawah ini:
                </p>
                <input
                  type="text"
                  value={confirmText}
                  onChange={(e) => setConfirmText(e.target.value)}
                  placeholder="Ketik BATAL atau CANCEL"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                  autoFocus
                />
                {confirmText && 
                 confirmText.toLowerCase() !== 'batal' && 
                 confirmText.toLowerCase() !== 'cancel' && (
                  <p className="text-sm text-red-600 mt-2">
                    Teks tidak sesuai. Ketik "BATAL" atau "CANCEL"
                  </p>
                )}
              </div>

              <div className="flex gap-3">
                <Button
                  variant="outline"
                  onClick={() => setStep(1)}
                  className="flex-1"
                >
                  Kembali
                </Button>
                <Button
                  onClick={handleFinalConfirm}
                  disabled={confirmText.toLowerCase() !== 'batal' && confirmText.toLowerCase() !== 'cancel'}
                  className="flex-1 bg-red-600 hover:bg-red-700 text-white disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Konfirmasi Pembatalan
                </Button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default CancelBookingModal
