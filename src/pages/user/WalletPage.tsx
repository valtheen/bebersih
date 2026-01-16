import { useState, useEffect } from 'react'
import UserLayout from '../../components/user/UserLayout'
import { Card, CardContent } from '../../components/ui/card'
import { Button } from '../../components/ui/button'
import { Badge } from '../../components/ui/badge'
import { Wallet, ArrowDown, ArrowUp, History, Plus } from 'lucide-react'
import { useAuth } from '../../components/shared/AuthContext'
import { getWallet, topUpWallet, initializeWallet, Transaction } from '../../lib/walletStorage'
import { formatCurrency } from '../../lib/settingsStorage'
import { addNotification } from '../../lib/notificationsStorage'
import { useToast } from '../../components/shared/ToastProvider'

const WalletPage = () => {
  const { user } = useAuth()
  const { showSuccess, showError } = useToast()
  const [wallet, setWallet] = useState<any>(null)
  const [showTopUp, setShowTopUp] = useState(false)
  const [topUpAmount, setTopUpAmount] = useState('')
  const [topUpMethod, setTopUpMethod] = useState('Bank Transfer')

  useEffect(() => {
    if (user) {
      const userWallet = getWallet(user.id, user.email) || initializeWallet(user.id, 'user', 0, user.email)
      setWallet(userWallet)
    }
  }, [user])

  // Listen for wallet updates
  useEffect(() => {
    if (!user) return

    const handleUpdate = () => {
      const userWallet = getWallet(user.id, user.email)
      if (userWallet) {
        setWallet(userWallet)
      }
    }

    window.addEventListener(`walletUpdated_${user.id}`, handleUpdate)
    window.addEventListener('walletUpdated', handleUpdate)

    return () => {
      window.removeEventListener(`walletUpdated_${user.id}`, handleUpdate)
      window.removeEventListener('walletUpdated', handleUpdate)
    }
  }, [user])

  const handleTopUp = () => {
    const amount = parseInt(topUpAmount.replace(/\D/g, ''))
    if (amount < 10000) {
      showError('Minimum top up adalah Rp 10.000')
      return
    }

    if (user) {
      topUpWallet(user.id, amount, topUpMethod, user.email)
      
      // Add notification
      addNotification({
        type: 'payment',
        title: 'Top Up Berhasil',
        message: `Top up sebesar ${formatCurrency(amount)} via ${topUpMethod} berhasil ditambahkan ke wallet Anda.`,
        role: 'user',
      })
      
      showSuccess(`Top up sebesar ${formatCurrency(amount)} berhasil!`)
      setShowTopUp(false)
      setTopUpAmount('')
      
      // Refresh wallet
      const updatedWallet = getWallet(user.id, user.email)
      if (updatedWallet) {
        setWallet(updatedWallet)
      }
    }
  }

  const getTransactionIcon = (type: Transaction['type']) => {
    switch (type) {
      case 'credit':
      case 'refund':
        return <ArrowDown className="w-5 h-5 text-green-600" />
      case 'debit':
      case 'payment':
        return <ArrowUp className="w-5 h-5 text-red-600" />
      default:
        return <History className="w-5 h-5 text-gray-600" />
    }
  }

  const getTransactionColor = (type: Transaction['type']) => {
    switch (type) {
      case 'credit':
      case 'refund':
        return 'text-green-600'
      case 'debit':
      case 'payment':
        return 'text-red-600'
      default:
        return 'text-gray-600'
    }
  }

  if (!wallet) {
    return (
      <UserLayout>
        <div className="text-center py-12">
          <p className="text-gray-500">Memuat wallet...</p>
        </div>
      </UserLayout>
    )
  }

  return (
    <UserLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Wallet Saya</h1>
          <p className="text-gray-600">Kelola saldo dan transaksi Anda</p>
        </div>

        {/* Balance Card */}
        <Card className="bg-gradient-to-br from-emerald-500 to-emerald-600 text-white">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-emerald-100 text-sm mb-1">Saldo Tersedia</p>
                <p className="text-4xl font-bold">{formatCurrency(wallet.balance)}</p>
              </div>
              <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
                <Wallet className="w-8 h-8" />
              </div>
            </div>
            <Button
              onClick={() => setShowTopUp(true)}
              className="w-full bg-white text-emerald-600 hover:bg-emerald-50"
            >
              <Plus className="w-5 h-5 mr-2" />
              Top Up Wallet
            </Button>
          </CardContent>
        </Card>

        {/* Top Up Modal */}
        {showTopUp && (
          <Card>
            <CardContent className="p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Top Up Wallet</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Jumlah</label>
                  <input
                    type="text"
                    value={topUpAmount}
                    onChange={(e) => {
                      const value = e.target.value.replace(/\D/g, '')
                      setTopUpAmount(value)
                    }}
                    placeholder="Masukkan jumlah (min. Rp 10.000)"
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                  {topUpAmount && (
                    <p className="text-sm text-gray-600 mt-2">
                      {formatCurrency(parseInt(topUpAmount) || 0)}
                    </p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Metode Pembayaran</label>
                  <select
                    value={topUpMethod}
                    onChange={(e) => setTopUpMethod(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="Bank Transfer">Bank Transfer</option>
                    <option value="E-Wallet">E-Wallet (OVO/GoPay/DANA)</option>
                    <option value="Credit Card">Credit Card</option>
                  </select>
                </div>
                <div className="flex gap-3">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setShowTopUp(false)
                      setTopUpAmount('')
                    }}
                    className="flex-1"
                  >
                    Batal
                  </Button>
                  <Button
                    onClick={handleTopUp}
                    className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white"
                  >
                    Top Up
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Transactions */}
        <Card>
          <CardContent className="p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Riwayat Transaksi</h3>
            {wallet.transactions.length === 0 ? (
              <div className="text-center py-8">
                <History className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">Belum ada transaksi</p>
              </div>
            ) : (
              <div className="space-y-3">
                {wallet.transactions.map((txn: Transaction) => (
                  <div
                    key={txn.id}
                    className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
                        {getTransactionIcon(txn.type)}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{txn.description}</p>
                        <p className="text-xs text-gray-500">
                          {new Date(txn.timestamp).toLocaleString('id-ID', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={`font-bold ${getTransactionColor(txn.type)}`}>
                        {(txn.type === 'credit' || txn.type === 'refund') ? '+' : '-'}
                        {formatCurrency(txn.amount)}
                      </p>
                      <Badge className={
                        txn.status === 'completed' ? 'bg-green-100 text-green-800' :
                        txn.status === 'pending' ? 'bg-amber-100 text-amber-800' :
                        'bg-gray-100 text-gray-800'
                      }>
                        {txn.status === 'completed' ? 'Selesai' :
                         txn.status === 'pending' ? 'Pending' :
                         'Dibatalkan'}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </UserLayout>
  )
}

export default WalletPage
