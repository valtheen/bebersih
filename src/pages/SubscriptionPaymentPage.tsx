import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Card, CardContent } from '../components/ui/card'
import { Button } from '../components/ui/button'
import { CreditCard, Wallet, ArrowLeft, Check, Loader2 } from 'lucide-react'
import Logo from '../components/Logo'
import { useAuth } from '../components/shared/AuthContext'
import { 
  createSubscription, 
  getSubscriptionPrice,
  SUBSCRIPTION_PRICES 
} from '../lib/subscriptionsStorage'
import { formatCurrency } from '../lib/settingsStorage'
import { addNotification } from '../lib/notificationsStorage'
import { addRevenue } from '../lib/revenueStorage'
import { getWallet, initializeWallet, addTransaction } from '../lib/walletStorage'
import { useToast } from '../components/shared/ToastProvider'

const SubscriptionPaymentPage = () => {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { showSuccess, showError } = useToast()
  const [isProcessing, setIsProcessing] = useState(false)

  const tier = (searchParams.get('tier') || 'basic') as 'basic' | 'premium'
  const role = (searchParams.get('role') || 'user') as 'user' | 'cleaner'
  const priceParam = searchParams.get('price')
  const price = priceParam ? parseInt(priceParam) : getSubscriptionPrice(tier, role)

  const [paymentMethod, setPaymentMethod] = useState<'wallet' | 'card' | 'ewallet' | 'transfer'>('wallet')
  const [agreed, setAgreed] = useState(false)

  useEffect(() => {
    if (!user) {
      navigate('/login')
      return
    }

    // Check if user has sufficient balance for wallet payment
    if (paymentMethod === 'wallet') {
      const wallet = getWallet(user.id, user.email) || initializeWallet(user.id, role, 0, user.email)
      if (wallet.balance < price) {
        setPaymentMethod('card')
        showError('Saldo wallet tidak cukup. Silakan gunakan metode pembayaran lain.')
      }
    }
  }, [user, paymentMethod, price, role, navigate, showError])

  const handlePayment = async () => {
    if (!user || !agreed) return

    setIsProcessing(true)

    try {
      // Process payment based on method
      if (paymentMethod === 'wallet') {
        const wallet = getWallet(user.id, user.email)
        if (!wallet || wallet.balance < price) {
          showError('Saldo wallet tidak cukup')
          setIsProcessing(false)
          return
        }

        // Deduct from wallet
        addTransaction(user.id, {
          type: 'debit',
          amount: price,
          description: `Subscription ${tier === 'premium' ? 'Premium' : 'Basic'} - ${role}`,
          status: 'completed',
        }, user.email)
      }

      // Create subscription
      const subscription = createSubscription(
        user.id,
        tier,
        role,
        user.email,
        true, // autoRenew
        paymentMethod,
        `TXN-${Date.now()}`
      )

      // Add revenue entry
      addRevenue(
        'subscription',
        price,
        `Subscription ${tier === 'premium' ? 'Premium' : 'Basic'} - ${role}`,
        user.id,
        undefined,
        subscription.transactionId,
        {
          subscriptionTier: tier,
          userRole: role,
        }
      )

      // Notify admin
      addNotification({
        type: 'system',
        title: 'Subscription Baru',
        message: `${user.name} telah subscribe ${tier === 'premium' ? 'Premium' : 'Basic'} sebagai ${role}`,
        role: 'admin',
      })

      // Notify user
      addNotification({
        type: 'system',
        title: 'Subscription Aktif',
        message: `Subscription ${tier === 'premium' ? 'Premium' : 'Basic'} Anda telah aktif!`,
        role: role,
      })

      showSuccess('Subscription berhasil diaktifkan!')

      // Redirect to appropriate dashboard
      setTimeout(() => {
        if (role === 'cleaner') {
          navigate('/cleaner')
        } else {
          navigate('/user')
        }
      }, 1500)
    } catch (error) {
      console.error('Payment error:', error)
      showError('Terjadi kesalahan saat memproses pembayaran')
      setIsProcessing(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="container mx-auto px-4 py-4">
          <Logo variant="dark" size="md" />
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="mb-6">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900"
          >
            <ArrowLeft className="w-5 h-5" />
            Kembali
          </button>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Payment Form */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardContent className="p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-6">Metode Pembayaran</h2>
                
                {/* Payment Methods */}
                <div className="space-y-3 mb-6">
                  <button
                    onClick={() => setPaymentMethod('wallet')}
                    disabled={paymentMethod === 'wallet' && (getWallet(user?.id || '', user?.email)?.balance || 0) < price}
                    className={`w-full p-4 border-2 rounded-xl transition text-left ${
                      paymentMethod === 'wallet'
                        ? 'border-emerald-500 bg-emerald-50'
                        : 'border-gray-200 hover:border-gray-300'
                    } ${(getWallet(user?.id || '', user?.email)?.balance || 0) < price ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Wallet className="w-6 h-6 text-gray-600" />
                        <div>
                          <span className="font-medium text-gray-900">Wallet</span>
                          <p className="text-xs text-gray-500">
                            Saldo: {formatCurrency(getWallet(user?.id || '', user?.email)?.balance || 0)}
                          </p>
                        </div>
                      </div>
                      {paymentMethod === 'wallet' && (
                        <Check className="w-5 h-5 text-emerald-600" />
                      )}
                    </div>
                  </button>

                  <button
                    onClick={() => setPaymentMethod('card')}
                    className={`w-full p-4 border-2 rounded-xl transition text-left ${
                      paymentMethod === 'card'
                        ? 'border-emerald-500 bg-emerald-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <CreditCard className="w-6 h-6 text-gray-600" />
                        <span className="font-medium text-gray-900">Kartu Kredit/Debit</span>
                      </div>
                      {paymentMethod === 'card' && (
                        <Check className="w-5 h-5 text-emerald-600" />
                      )}
                    </div>
                  </button>

                  <button
                    onClick={() => setPaymentMethod('ewallet')}
                    className={`w-full p-4 border-2 rounded-xl transition text-left ${
                      paymentMethod === 'ewallet'
                        ? 'border-emerald-500 bg-emerald-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Wallet className="w-6 h-6 text-gray-600" />
                        <span className="font-medium text-gray-900">E-Wallet (OVO, GoPay, Dana)</span>
                      </div>
                      {paymentMethod === 'ewallet' && (
                        <Check className="w-5 h-5 text-emerald-600" />
                      )}
                    </div>
                  </button>

                  <button
                    onClick={() => setPaymentMethod('transfer')}
                    className={`w-full p-4 border-2 rounded-xl transition text-left ${
                      paymentMethod === 'transfer'
                        ? 'border-emerald-500 bg-emerald-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <CreditCard className="w-6 h-6 text-gray-600" />
                        <span className="font-medium text-gray-900">Bank Transfer</span>
                      </div>
                      {paymentMethod === 'transfer' && (
                        <Check className="w-5 h-5 text-emerald-600" />
                      )}
                    </div>
                  </button>
                </div>

                {/* Terms */}
                <div className="flex items-start gap-3 mb-6">
                  <input
                    type="checkbox"
                    id="agree"
                    checked={agreed}
                    onChange={(e) => setAgreed(e.target.checked)}
                    className="mt-1 w-4 h-4 text-emerald-600 border-gray-300 rounded focus:ring-emerald-500"
                  />
                  <label htmlFor="agree" className="text-sm text-gray-600">
                    Saya setuju dengan{' '}
                    <a href="#" className="text-emerald-600 hover:underline">
                      Syarat & Ketentuan
                    </a>{' '}
                    dan{' '}
                    <a href="#" className="text-emerald-600 hover:underline">
                      Kebijakan Privasi
                    </a>
                  </label>
                </div>

                <Button
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-3"
                  disabled={!agreed || isProcessing}
                  onClick={handlePayment}
                >
                  {isProcessing ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      Memproses...
                    </>
                  ) : (
                    `Bayar ${formatCurrency(price)}`
                  )}
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <Card className="sticky top-6">
              <CardContent className="p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Ringkasan</h3>
                
                <div className="space-y-3 mb-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Plan</span>
                    <span className="font-medium text-gray-900">
                      {tier === 'premium' ? 'Premium' : 'Basic'} ({role})
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Durasi</span>
                    <span className="font-medium text-gray-900">1 Bulan</span>
                  </div>
                  <div className="border-t border-gray-200 pt-3">
                    <div className="flex justify-between">
                      <span className="font-semibold text-gray-900">Total</span>
                      <span className="text-xl font-bold text-emerald-600">
                        {formatCurrency(price)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4">
                  <p className="text-xs text-emerald-800">
                    <strong>Catatan:</strong> Subscription akan diperpanjang otomatis setiap bulan. 
                    Anda bisa membatalkan kapan saja di Settings.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}

export default SubscriptionPaymentPage
