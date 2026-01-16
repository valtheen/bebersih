import { useState, useEffect } from 'react'
import { X, TrendingUp, Check } from 'lucide-react'
import { useAuth } from '../shared/AuthContext'
import { Button } from '../ui/button'
import { Card, CardContent } from '../ui/card'
import { 
  createBoost, 
  getBoostPrice,
  getActiveBoosts 
} from '../../lib/boostsStorage'
import { 
  getSubscription, 
  isPremium 
} from '../../lib/subscriptionsStorage'
import { formatCurrency } from '../../lib/settingsStorage'
import { addRevenue } from '../../lib/revenueStorage'
import { getWallet, initializeWallet, addTransaction } from '../../lib/walletStorage'
import { addNotification } from '../../lib/notificationsStorage'
import { useToast } from '../shared/ToastProvider'

interface BoostModalProps {
  onClose: () => void
  onSuccess: () => void
}

const BoostModal = ({ onClose, onSuccess }: BoostModalProps) => {
  const { user } = useAuth()
  const { showSuccess, showError } = useToast()
  const [duration, setDuration] = useState<3 | 7>(7)
  const [isProcessing, setIsProcessing] = useState(false)

  const subscription = user ? getSubscription(user.id, 'cleaner', user.email) : null
  const isCleanerPremium = user ? isPremium(user.id, 'cleaner', user.email) : false
  const subscriptionTier = isCleanerPremium ? 'premium' : 'basic'
  const price = getBoostPrice(duration, subscriptionTier)

  const handleBoost = async () => {
    if (!user) return

    setIsProcessing(true)

    try {
      // Check wallet balance
      const wallet = getWallet(user.id, user.email) || initializeWallet(user.id, 'cleaner', 0, user.email)
      if (wallet.balance < price) {
        showError('Saldo wallet tidak cukup. Silakan top-up terlebih dahulu.')
        setIsProcessing(false)
        return
      }

      // Deduct from wallet
      addTransaction(user.id, {
        type: 'debit',
        amount: price,
        description: `Boost Profile ${duration} hari`,
        status: 'completed',
      }, user.email)

      // Create boost
      const boost = createBoost(
        user.id,
        duration,
        subscriptionTier,
        user.email,
        `TXN-${Date.now()}`
      )

      // Add revenue
      addRevenue(
        'boost',
        price,
        `Boost Profile ${duration} hari - Cleaner`,
        user.id,
        undefined,
        boost.transactionId,
        {
          subscriptionTier,
          userRole: 'cleaner',
        }
      )

      // Notify admin
      addNotification({
        type: 'system',
        title: 'Profile Boost Baru',
        message: `${user.name} telah boost profile mereka selama ${duration} hari`,
        role: 'admin',
      })

      // Notify cleaner
      addNotification({
        type: 'system',
        title: 'Boost Aktif',
        message: `Profile boost Anda aktif selama ${duration} hari!`,
        role: 'cleaner',
      })

      showSuccess('Profile boost berhasil diaktifkan!')
      onSuccess()
    } catch (error) {
      console.error('Boost error:', error)
      showError('Terjadi kesalahan saat memproses boost')
      setIsProcessing(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <Card className="w-full max-w-md">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-purple-500 rounded-xl flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-white" />
              </div>
              <h2 className="text-xl font-bold text-gray-900">Boost Profile</h2>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition"
            >
              <X className="w-5 h-5 text-gray-600" />
            </button>
          </div>

          <p className="text-gray-600 mb-6">
            Boost profile Anda untuk muncul di posisi teratas dan mendapatkan lebih banyak request.
          </p>

          {/* Duration Selection */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Pilih Durasi
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setDuration(3)}
                className={`p-4 border-2 rounded-xl transition text-left ${
                  duration === 3
                    ? 'border-purple-500 bg-purple-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium text-gray-900">3 Hari</span>
                  {duration === 3 && (
                    <Check className="w-5 h-5 text-purple-600" />
                  )}
                </div>
                <p className="text-sm text-gray-600">
                  {formatCurrency(getBoostPrice(3, subscriptionTier))}
                </p>
              </button>

              <button
                onClick={() => setDuration(7)}
                className={`p-4 border-2 rounded-xl transition text-left ${
                  duration === 7
                    ? 'border-purple-500 bg-purple-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium text-gray-900">7 Hari</span>
                  {duration === 7 && (
                    <Check className="w-5 h-5 text-purple-600" />
                  )}
                </div>
                <p className="text-sm text-gray-600">
                  {formatCurrency(getBoostPrice(7, subscriptionTier))}
                </p>
                <span className="text-xs text-emerald-600 font-medium">Paling Populer</span>
              </button>
            </div>
          </div>

          {/* Price Info */}
          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-600">Total</span>
              <span className="text-lg font-bold text-gray-900">
                {formatCurrency(price)}
              </span>
            </div>
            {isCleanerPremium && (
              <p className="text-xs text-emerald-600">
                Anda mendapat diskon 50% sebagai member Premium!
              </p>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <Button
              variant="outline"
              className="flex-1"
              onClick={onClose}
              disabled={isProcessing}
            >
              Batal
            </Button>
            <Button
              className="flex-1 bg-purple-600 hover:bg-purple-700 text-white"
              onClick={handleBoost}
              disabled={isProcessing}
            >
              {isProcessing ? 'Memproses...' : 'Boost Sekarang'}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default BoostModal
