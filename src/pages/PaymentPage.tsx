import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams, Link } from 'react-router-dom'
import { Card, CardContent } from '../components/ui/card'
import { Button } from '../components/ui/button'
import { CreditCard, Wallet, ArrowLeft, Check, Shield, Lock } from 'lucide-react'
import Logo from '../components/Logo'
import { validatePromoCode, calculateDiscount, incrementPromoUsage } from '../lib/promotionsStorage'
import { 
  getServiceFee, 
  formatCurrency, 
  getRushOrderFee, 
  getInsuranceFee 
} from '../lib/settingsStorage'
import { addNotification } from '../lib/notificationsStorage'
import { useAuth } from '../components/shared/AuthContext'
import { isPremium } from '../lib/subscriptionsStorage'
import { addRevenue } from '../lib/revenueStorage'

const PaymentPage = () => {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'ewallet' | 'transfer'>('card')
  const [promoCode, setPromoCode] = useState('')
  const [appliedPromo, setAppliedPromo] = useState<any>(null)
  const [promoError, setPromoError] = useState('')
  const [cardData, setCardData] = useState({
    number: '',
    expiry: '',
    cvv: '',
    name: '',
  })
  const [agreed, setAgreed] = useState(false)
  const [insurance, setInsurance] = useState(false)

  const serviceType = searchParams.get('type') || 'Regular'
  const date = searchParams.get('date') || ''
  const time = searchParams.get('time') || ''
  const address = searchParams.get('address') || ''
  const cleanerId = searchParams.get('cleaner') || ''
  const rushOrder = searchParams.get('rushOrder') === 'true'

  const basePrice = parseInt(searchParams.get('price') || '280000')
  
  // Check subscription status
  const isUserPremium = user ? isPremium(user.id, 'user', user.email) : false
  
  // Calculate fees
  const serviceFee = isUserPremium ? 0 : getServiceFee(basePrice) // Free for premium
  const rushOrderFee = rushOrder ? getRushOrderFee(isUserPremium) : 0
  const insuranceFee = insurance ? getInsuranceFee(basePrice, isUserPremium) : 0
  
  // Calculate subscription discount (5% basic, 10% premium)
  const subscriptionDiscount = isUserPremium 
    ? Math.round(basePrice * 0.1) 
    : (user ? Math.round(basePrice * 0.05) : 0)
  
  const handleApplyPromo = () => {
    if (!promoCode.trim()) {
      setPromoError('Masukkan kode promo')
      return
    }
    
    const promo = validatePromoCode(promoCode.trim())
    if (promo) {
      setAppliedPromo(promo)
      setPromoError('')
    } else {
      setAppliedPromo(null)
      setPromoError('Kode promo tidak valid atau sudah expired')
    }
  }
  
  const promoDiscount = appliedPromo ? calculateDiscount(appliedPromo, basePrice) : 0
  const total = basePrice + serviceFee + rushOrderFee + insuranceFee - subscriptionDiscount - promoDiscount

  const handlePayment = () => {
    if (!agreed || !user) return
    
    // Increment promo usage if applied
    if (appliedPromo) {
      incrementPromoUsage(appliedPromo.id)
    }
    
    // Generate order ID
    const orderId = `ORD-${Date.now()}`
    
    // Track revenue
    if (serviceFee > 0) {
      addRevenue('service_fee', serviceFee, `Service fee for order ${orderId}`, user.id, orderId)
    }
    if (rushOrderFee > 0) {
      addRevenue('rush_order', rushOrderFee, `Rush order fee for order ${orderId}`, user.id, orderId, undefined, {
        subscriptionTier: isUserPremium ? 'premium' : 'basic',
      })
    }
    if (insuranceFee > 0) {
      addRevenue('insurance', insuranceFee, `Insurance fee for order ${orderId}`, user.id, orderId, undefined, {
        subscriptionTier: isUserPremium ? 'premium' : 'basic',
      })
    }
    
    // Create notification for admin - new payment
    addNotification({
      type: 'payment',
      title: 'Payment Received',
      message: `Payment of ${formatCurrency(total)} received for Order ${orderId}`,
      link: `/admin/orders/${orderId}`,
      role: 'admin',
    })
    
    // Create notification for admin - new order
    addNotification({
      type: 'order',
      title: 'New Order Received',
      message: `Order ${orderId} has been placed for ${serviceType}`,
      link: `/admin/orders/${orderId}`,
      role: 'admin',
    })
    
    // Create notification for user - order confirmed
    addNotification({
      type: 'order',
      title: 'Order Confirmed',
      message: `Your order ${orderId} has been confirmed and payment received`,
      link: `/user/requests`,
      role: 'user',
    })
    
    // Navigate to confirmation
    navigate(`/order-confirmation?orderId=${orderId}&service=${serviceType}&date=${date}&time=${time}&address=${encodeURIComponent(address)}&cleaner=${cleanerId}&total=${total}`)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="container mx-auto px-4 py-4">
          <Link to="/user" className="inline-block">
            <Logo variant="dark" size="md" />
          </Link>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <div className="mb-6">
          <Link to="/user/booking/select-cleaner" className="flex items-center gap-2 text-gray-600 hover:text-gray-900">
            <ArrowLeft className="w-5 h-5" />
            Kembali
          </Link>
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
                        <span className="font-medium text-gray-900">E-Wallet (OVO, GoPay, DANA)</span>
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

                {/* Card Form */}
                {paymentMethod === 'card' && (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Nomor Kartu</label>
                      <input
                        type="text"
                        value={cardData.number}
                        onChange={(e) => setCardData({ ...cardData, number: e.target.value })}
                        placeholder="1234 5678 9012 3456"
                        maxLength={19}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Nama di Kartu</label>
                      <input
                        type="text"
                        value={cardData.name}
                        onChange={(e) => setCardData({ ...cardData, name: e.target.value })}
                        placeholder="Nama lengkap"
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">MM/YY</label>
                        <input
                          type="text"
                          value={cardData.expiry}
                          onChange={(e) => setCardData({ ...cardData, expiry: e.target.value })}
                          placeholder="12/24"
                          maxLength={5}
                          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">CVV</label>
                        <input
                          type="text"
                          value={cardData.cvv}
                          onChange={(e) => setCardData({ ...cardData, cvv: e.target.value })}
                          placeholder="123"
                          maxLength={3}
                          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Insurance Option */}
                <div className="mt-6 pt-6 border-t border-gray-200">
                  <div className="flex items-start gap-3 p-4 bg-blue-50 border border-blue-200 rounded-xl">
                    <input
                      type="checkbox"
                      id="insurance"
                      checked={insurance}
                      onChange={(e) => setInsurance(e.target.checked)}
                      className="mt-1 w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                    <div className="flex-1">
                      <label htmlFor="insurance" className="flex items-center justify-between cursor-pointer">
                        <div>
                          <h3 className="font-semibold text-gray-900 mb-1 flex items-center gap-2">
                            <Shield className="w-5 h-5 text-blue-600" />
                            Insurance/Protection
                          </h3>
                          <p className="text-sm text-gray-600">
                            Proteksi untuk kehilangan barang atau kerusakan selama pembersihan
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-blue-600">
                            {formatCurrency(insuranceFee)}
                          </p>
                          {isUserPremium && (
                            <p className="text-xs text-emerald-600">Diskon 50% (Premium)</p>
                          )}
                        </div>
                      </label>
                    </div>
                  </div>
                </div>

                {/* Subscription Benefits Info */}
                {isUserPremium && (
                  <div className="mt-4 p-4 bg-emerald-50 border border-emerald-200 rounded-xl">
                    <p className="text-sm text-emerald-800">
                      <strong>✓ Premium Member:</strong> Anda mendapat gratis service fee, diskon 10%, dan diskon 50% untuk rush order & insurance!
                    </p>
                  </div>
                )}

                {/* Promo Code */}
                <div className="mt-6 pt-6 border-t border-gray-200">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Kode Promo (Opsional)</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={promoCode}
                      onChange={(e) => {
                        setPromoCode(e.target.value.toUpperCase())
                        setPromoError('')
                        setAppliedPromo(null)
                      }}
                      placeholder="Masukkan kode promo"
                      className={`flex-1 px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 ${
                        promoError ? 'border-red-500' : 'border-gray-300'
                      }`}
                    />
                    <Button 
                      type="button"
                      variant="outline"
                      onClick={handleApplyPromo}
                    >
                      Terapkan
                    </Button>
                  </div>
                  {appliedPromo && (
                    <p className="mt-2 text-sm text-emerald-600">
                      ✓ Kode promo {appliedPromo.code} berhasil diterapkan! Diskon: {appliedPromo.discountType === 'percentage' ? `${appliedPromo.discountValue}%` : formatCurrency(appliedPromo.discountValue)}
                    </p>
                  )}
                  {promoError && (
                    <p className="mt-2 text-sm text-red-600">{promoError}</p>
                  )}
                </div>

                {/* Terms */}
                <div className="mt-6 pt-6 border-t border-gray-200">
                  <label className="flex items-start gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={agreed}
                      onChange={(e) => setAgreed(e.target.checked)}
                      className="mt-1 w-4 h-4 text-emerald-600 border-gray-300 rounded focus:ring-emerald-500"
                    />
                    <span className="text-sm text-gray-600">
                      Saya setuju dengan{' '}
                      <a href="#" className="text-emerald-600 hover:underline">Syarat & Ketentuan</a>{' '}
                      dan{' '}
                      <a href="#" className="text-emerald-600 hover:underline">Kebijakan Privasi</a>
                    </span>
                  </label>
                </div>
              </CardContent>
            </Card>

            {/* Security Badges */}
            <div className="flex items-center justify-center gap-6 text-sm text-gray-600">
              <div className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-emerald-600" />
                <span>100% Aman</span>
              </div>
              <div className="flex items-center gap-2">
                <Lock className="w-5 h-5 text-emerald-600" />
                <span>Data Terlindungi</span>
              </div>
            </div>
          </div>

          {/* Order Summary */}
          <div>
            <Card className="sticky top-6">
              <CardContent className="p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Ringkasan Pesanan</h3>
                <div className="space-y-3 mb-4 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Paket</span>
                    <span className="font-medium">{serviceType}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Tanggal</span>
                    <span className="font-medium">{date}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Waktu</span>
                    <span className="font-medium">{time}</span>
                  </div>
                  <div className="border-t pt-3 space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Subtotal</span>
                      <span className="font-medium">{formatCurrency(basePrice)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Biaya Layanan</span>
                      <span className="font-medium">{formatCurrency(serviceFee)}</span>
                    </div>
                    {subscriptionDiscount > 0 && (
                      <div className="flex justify-between text-emerald-600">
                        <span>Diskon Subscription</span>
                        <span>- {formatCurrency(subscriptionDiscount)}</span>
                      </div>
                    )}
                    {promoDiscount > 0 && (
                      <div className="flex justify-between text-emerald-600">
                        <span>Diskon Promo</span>
                        <span>- {formatCurrency(promoDiscount)}</span>
                      </div>
                    )}
                    {rushOrderFee > 0 && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Rush Order</span>
                        <span className="font-medium">{formatCurrency(rushOrderFee)}</span>
                      </div>
                    )}
                    {insuranceFee > 0 && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Insurance</span>
                        <span className="font-medium">{formatCurrency(insuranceFee)}</span>
                      </div>
                    )}
                    <div className="border-t pt-3 flex justify-between">
                      <span className="font-bold text-gray-900">Total</span>
                      <span className="text-lg font-bold text-emerald-600">
                        {formatCurrency(total)}
                      </span>
                    </div>
                  </div>
                </div>
                <Button
                  onClick={handlePayment}
                  disabled={!agreed || (paymentMethod === 'card' && (!cardData.number || !cardData.expiry || !cardData.cvv))}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-3"
                >
                  Bayar Sekarang
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}

export default PaymentPage
