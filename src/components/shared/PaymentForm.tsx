import { useState } from 'react'
import { CreditCard, Wallet, Check } from 'lucide-react'

interface PaymentFormProps {
  amount: number
  onSuccess: (paymentData: PaymentData) => void
  onError?: (error: string) => void
}

interface PaymentData {
  method: 'card' | 'ewallet' | 'transfer'
  cardData?: {
    number: string
    expiry: string
    cvv: string
    name: string
  }
}

const PaymentForm = ({ amount, onSuccess, onError }: PaymentFormProps) => {
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'ewallet' | 'transfer'>('card')
  const [cardData, setCardData] = useState({
    number: '',
    expiry: '',
    cvv: '',
    name: '',
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    if (paymentMethod === 'card') {
      if (!cardData.number || !cardData.expiry || !cardData.cvv || !cardData.name) {
        onError?.('Mohon lengkapi data kartu')
        return
      }
    }

    onSuccess({
      method: paymentMethod,
      cardData: paymentMethod === 'card' ? cardData : undefined,
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Payment Methods */}
      <div className="space-y-3">
        <button
          type="button"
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
          type="button"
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
              <span className="font-medium text-gray-900">E-Wallet</span>
            </div>
            {paymentMethod === 'ewallet' && (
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

      {/* E-Wallet Info */}
      {paymentMethod === 'ewallet' && (
        <div className="p-4 bg-blue-50 rounded-xl">
          <p className="text-sm text-gray-700">
            Setelah klik "Bayar", Anda akan diarahkan ke aplikasi E-Wallet untuk menyelesaikan pembayaran.
          </p>
        </div>
      )}
    </form>
  )
}

export default PaymentForm
