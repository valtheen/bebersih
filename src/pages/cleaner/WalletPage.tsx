import { useState, useEffect } from 'react'
import CleanerLayout from '../../components/cleaner/CleanerLayout'
import { Card, CardContent } from '../../components/ui/card'
import { Badge } from '../../components/ui/badge'
import { Wallet, ArrowDown, History } from 'lucide-react'
import { useAuth } from '../../components/shared/AuthContext'
import { getWallet, initializeWallet, Transaction } from '../../lib/walletStorage'
import { formatCurrency } from '../../lib/settingsStorage'

const WalletPage = () => {
  const { user } = useAuth()
  const [wallet, setWallet] = useState<any>(null)

  useEffect(() => {
    if (user) {
      const userWallet = getWallet(user.id, user.email) || initializeWallet(user.id, 'cleaner', 0, user.email)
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

  const getTransactionIcon = (type: Transaction['type']) => {
    switch (type) {
      case 'credit':
        return <ArrowDown className="w-5 h-5 text-green-600" />
      case 'debit':
        return <ArrowDown className="w-5 h-5 text-red-600" />
      default:
        return <History className="w-5 h-5 text-gray-600" />
    }
  }

  const getTransactionColor = (type: Transaction['type']) => {
    switch (type) {
      case 'credit':
        return 'text-green-600'
      case 'debit':
        return 'text-red-600'
      default:
        return 'text-gray-600'
    }
  }

  if (!wallet) {
    return (
      <CleanerLayout>
        <div className="text-center py-12">
          <p className="text-gray-500">Memuat wallet...</p>
        </div>
      </CleanerLayout>
    )
  }

  return (
    <CleanerLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Wallet Saya</h1>
          <p className="text-gray-600">Saldo dan pendapatan Anda</p>
        </div>

        {/* Balance Card */}
        <Card className="bg-gradient-to-br from-emerald-500 to-emerald-600 text-white">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-emerald-100 text-sm mb-1">Total Pendapatan</p>
                <p className="text-4xl font-bold">{formatCurrency(wallet.balance)}</p>
              </div>
              <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
                <Wallet className="w-8 h-8" />
              </div>
            </div>
          </CardContent>
        </Card>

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
                        {txn.type === 'credit' ? '+' : '-'}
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
    </CleanerLayout>
  )
}

export default WalletPage
