import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import CleanerLayout from '../../components/cleaner/CleanerLayout'
import { Card, CardContent } from '../../components/ui/card'
import { Button } from '../../components/ui/button'
import { DollarSign, TrendingUp, Wallet, ArrowRight, Building2, CreditCard } from 'lucide-react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { formatCurrency, getWithdrawalFee } from '../../lib/settingsStorage'
import { useAuth } from '../../components/shared/AuthContext'
import { getWallet, initializeWallet, Transaction, addTransaction } from '../../lib/walletStorage'
import { getRequestsByCleanerId } from '../../lib/requestsStorage'
import { useToast } from '../../components/shared/ToastProvider'
import { useConfirm } from '../../components/shared/useConfirm'
import { createWithdrawalRequest, getWithdrawalsByUserId, WithdrawalRequest } from '../../lib/withdrawalsStorage'
import { addNotification } from '../../lib/notificationsStorage'
import { isPremium } from '../../lib/subscriptionsStorage'
import { addRevenue } from '../../lib/revenueStorage'

const EarningsPage = () => {
  const { user } = useAuth()
  const navigate = useNavigate()
  const { showSuccess, showError } = useToast()
  const { confirm, ConfirmDialog } = useConfirm()
  const [selectedPeriod, setSelectedPeriod] = useState('month')
  const [withdrawalAmount, setWithdrawalAmount] = useState('')
  const [withdrawalMethod, setWithdrawalMethod] = useState<'bank' | 'ewallet'>('bank')
  const [withdrawalMethodName, setWithdrawalMethodName] = useState('')
  const [accountNumber, setAccountNumber] = useState('')
  const [accountName, setAccountName] = useState('')
  const [showWithdrawalForm, setShowWithdrawalForm] = useState(false)
  const [wallet, setWallet] = useState<any>(null)
  const [earningsData, setEarningsData] = useState<any[]>([])
  const [totalEarnings, setTotalEarnings] = useState({
    today: 0,
    week: 0,
    month: 0,
    allTime: 0,
  })
  const [transactions, setTransactions] = useState<any[]>([])
  const withdrawalInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!user) return

    const loadEarningsData = () => {
      const userWallet = getWallet(user.id, user.email) || initializeWallet(user.id, 'cleaner', 0, user.email)
      setWallet(userWallet)

      const now = new Date()
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
      const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000)
      const monthAgo = new Date(now.getFullYear(), now.getMonth(), 1)
      const yearAgo = new Date(now.getFullYear(), 0, 1)

      // Filter credit transactions (earnings)
      const creditTransactions = userWallet.transactions.filter(
        (txn: Transaction) => txn.type === 'credit' && txn.status === 'completed'
      )

      // Calculate earnings by period
      const todayEarnings = creditTransactions
        .filter((txn: Transaction) => new Date(txn.timestamp) >= today)
        .reduce((sum: number, txn: Transaction) => sum + txn.amount, 0)

      const weekEarnings = creditTransactions
        .filter((txn: Transaction) => new Date(txn.timestamp) >= weekAgo)
        .reduce((sum: number, txn: Transaction) => sum + txn.amount, 0)

      const monthEarnings = creditTransactions
        .filter((txn: Transaction) => new Date(txn.timestamp) >= monthAgo)
        .reduce((sum: number, txn: Transaction) => sum + txn.amount, 0)

      const allTimeEarnings = creditTransactions
        .reduce((sum: number, txn: Transaction) => sum + txn.amount, 0)

      setTotalEarnings({
        today: todayEarnings,
        week: weekEarnings,
        month: monthEarnings,
        allTime: allTimeEarnings,
      })

      // Get completed jobs for transaction history
      const cleanerJobs = getRequestsByCleanerId(user.id, user.email)
      const completedJobs = cleanerJobs.filter(job => job.status === 'completed')

      // Get withdrawal requests for this user
      const userWithdrawals = getWithdrawalsByUserId(user.id, user.email)
      
      // Map transactions to include job details and withdrawal status
      const enrichedTransactions = creditTransactions
        .filter((txn: Transaction) => txn.requestId)
        .map((txn: Transaction) => {
          const job = completedJobs.find(j => j.id === txn.requestId)
          // Find withdrawal request for this transaction (if any)
          const withdrawal = userWithdrawals.find(w => 
            w.amount === txn.amount && 
            new Date(w.createdAt) >= new Date(txn.timestamp)
          )
          return {
            id: txn.id,
            orderId: txn.requestId || txn.orderId || 'N/A',
            customer: job?.userName || 'Customer',
            service: job?.serviceType || 'Service',
            amount: txn.amount,
            date: new Date(txn.timestamp).toISOString().split('T')[0],
            status: txn.status,
            withdrawal: withdrawal ? withdrawal.status : 'available', // available, pending, completed
            withdrawalId: withdrawal?.id,
          }
        })
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())

      setTransactions(enrichedTransactions)

      // Generate chart data (last 6 months)
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
      const chartData = []
      for (let i = 5; i >= 0; i--) {
        const monthDate = new Date(now.getFullYear(), now.getMonth() - i, 1)
        const monthEnd = new Date(now.getFullYear(), now.getMonth() - i + 1, 0)
        const monthEarnings = creditTransactions
          .filter((txn: Transaction) => {
            const txnDate = new Date(txn.timestamp)
            return txnDate >= monthDate && txnDate <= monthEnd
          })
          .reduce((sum: number, txn: Transaction) => sum + txn.amount, 0)
        chartData.push({
          period: months[monthDate.getMonth()],
          earnings: monthEarnings,
        })
      }
      setEarningsData(chartData)
    }

    loadEarningsData()

    // Listen for updates
    const handleUpdate = () => {
      loadEarningsData()
    }
    window.addEventListener('walletUpdated', handleUpdate)
    window.addEventListener('requestsUpdated', handleUpdate)
    window.addEventListener('storage', handleUpdate)

    return () => {
      window.removeEventListener('walletUpdated', handleUpdate)
      window.removeEventListener('requestsUpdated', handleUpdate)
      window.removeEventListener('storage', handleUpdate)
    }
  }, [user])

  const handleWithdrawal = async () => {
    if (!user || !wallet) return

    const amount = parseInt(withdrawalAmount.replace(/\D/g, ''))
    if (amount < 100000) {
      showError('Minimum withdrawal adalah Rp 100.000')
      return
    }

    if (amount > wallet.balance) {
      showError('Saldo tidak cukup')
      return
    }

    if (!withdrawalMethodName) {
      showError('Pilih metode withdrawal terlebih dahulu')
      return
    }

    if (!accountNumber.trim()) {
      showError('Masukkan nomor rekening/akun e-wallet')
      return
    }

    if (!accountName.trim()) {
      showError('Masukkan nama pemilik rekening/akun')
      return
    }

    // Validate account number format
    if (withdrawalMethod === 'bank') {
      if (accountNumber.length < 8 || accountNumber.length > 16) {
        showError('Nomor rekening harus 8-16 digit')
        return
      }
    } else {
      // E-wallet validation (phone number format)
      const phoneRegex = /^(\+62|62|0)[0-9]{9,12}$/
      if (!phoneRegex.test(accountNumber.replace(/\s/g, ''))) {
        showError('Format nomor e-wallet tidak valid. Gunakan format: 081234567890')
        return
      }
    }

    const confirmed = await confirm({
      title: 'Request Withdrawal',
      message: `Anda akan melakukan withdrawal sebesar ${formatCurrency(amount)} via ${withdrawalMethodName} ke ${accountNumber} (${accountName}). Lanjutkan?`,
      confirmText: 'Ya, Request',
      cancelText: 'Batal',
      type: 'info',
    })

    if (confirmed) {
      try {
        // Create withdrawal request
        const withdrawal = createWithdrawalRequest(
          user.id,
          amount,
          withdrawalMethod,
          withdrawalMethodName,
          accountNumber,
          accountName,
          user.email
        )

        // Calculate withdrawal fee
        const fee = getWithdrawalFee(isCleanerPremium)
        const totalWithdrawal = amount + fee // User pays the fee

        // Deduct from wallet balance (pending status) - includes fee
        addTransaction(user.id, {
          type: 'debit',
          amount: totalWithdrawal,
          description: `Withdrawal request via ${withdrawalMethodName} - ${withdrawal.id} (Fee: ${formatCurrency(fee)})`,
          status: 'pending',
        }, user.email)

        // Track revenue from withdrawal fee
        addRevenue(
          'withdrawal_fee',
          fee,
          `Withdrawal fee for ${withdrawal.id}`,
          user.id,
          undefined,
          undefined,
          {
            subscriptionTier: isCleanerPremium ? 'premium' : 'basic',
            userRole: 'cleaner',
          }
        )

        // Add notification
        addNotification({
          type: 'payment',
          title: 'Withdrawal Request Dikirim',
          message: `Withdrawal sebesar ${formatCurrency(amount)} via ${withdrawalMethodName} telah dikirim. Akan diproses dalam 1-2 hari kerja.`,
          link: `/cleaner/earnings`,
          role: 'cleaner',
        })

        addNotification({
          type: 'payment',
          title: 'Withdrawal Request Baru',
          message: `Cleaner ${user.name} mengajukan withdrawal sebesar ${formatCurrency(amount)} via ${withdrawalMethodName}.`,
          link: `/admin/withdrawals`,
          role: 'admin',
        })

        showSuccess(`Withdrawal request sebesar ${formatCurrency(amount)} telah dikirim. Akan diproses dalam 1-2 hari kerja.`)
        
        // Reset form
        setWithdrawalAmount('')
        setAccountNumber('')
        setAccountName('')
        setShowWithdrawalForm(false)
        
        // Reload data
        const updatedWallet = getWallet(user.id, user.email)
        if (updatedWallet) {
          setWallet(updatedWallet)
        }
      } catch (error: any) {
        showError(error.message || 'Gagal membuat withdrawal request')
      }
    }
  }

  // Indonesian banks
  const indonesianBanks = [
    { value: 'BCA', label: 'Bank Central Asia (BCA)' },
    { value: 'Mandiri', label: 'Bank Mandiri' },
    { value: 'BNI', label: 'Bank Negara Indonesia (BNI)' },
    { value: 'BRI', label: 'Bank Rakyat Indonesia (BRI)' },
    { value: 'CIMB', label: 'CIMB Niaga' },
    { value: 'Permata', label: 'Bank Permata' },
    { value: 'Maybank', label: 'Maybank Indonesia' },
    { value: 'Danamon', label: 'Bank Danamon' },
    { value: 'OCBC', label: 'OCBC NISP' },
    { value: 'Panin', label: 'Bank Panin' },
    { value: 'UOB', label: 'UOB Indonesia' },
    { value: 'HSBC', label: 'HSBC Indonesia' },
  ]

  // Indonesian e-wallets
  const indonesianEWallets = [
    { value: 'GoPay', label: 'GoPay' },
    { value: 'OVO', label: 'OVO' },
    { value: 'DANA', label: 'DANA' },
    { value: 'LinkAja', label: 'LinkAja' },
    { value: 'ShopeePay', label: 'ShopeePay' },
    { value: 'Flip', label: 'Flip' },
  ]

  const availableBalance = wallet?.balance || 0
  const isCleanerPremium = user ? isPremium(user.id, 'cleaner', user.email) : false
  const withdrawalFee = withdrawalAmount ? getWithdrawalFee(isCleanerPremium) : 0
  const withdrawalAmountNum = parseInt(withdrawalAmount) || 0
  const totalReceived = withdrawalAmountNum - withdrawalFee

  return (
    <CleanerLayout>
      {ConfirmDialog}
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Earnings</h1>
          <p className="text-gray-600">Kelola pendapatan dan withdrawal Anda</p>
        </div>

        {/* Earnings Summary */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Hari Ini</p>
                  <p className="text-2xl font-bold text-gray-900">{formatCurrency(totalEarnings.today)}</p>
                </div>
                <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center">
                  <DollarSign className="w-6 h-6 text-emerald-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Minggu Ini</p>
                  <p className="text-2xl font-bold text-gray-900">{formatCurrency(totalEarnings.week)}</p>
                </div>
                <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Bulan Ini</p>
                  <p className="text-2xl font-bold text-gray-900">{formatCurrency(totalEarnings.month)}</p>
                </div>
                <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                  <DollarSign className="w-6 h-6 text-purple-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Total</p>
                  <p className="text-2xl font-bold text-gray-900">{formatCurrency(totalEarnings.allTime)}</p>
                </div>
                <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center">
                  <Wallet className="w-6 h-6 text-amber-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Earnings Chart */}
          <div className="lg:col-span-2">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-lg font-bold text-gray-900">Earnings Trend</h2>
                  <select
                    value={selectedPeriod}
                    onChange={(e) => setSelectedPeriod(e.target.value)}
                    className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="week">Minggu</option>
                    <option value="month">Bulan</option>
                    <option value="year">Tahun</option>
                  </select>
                </div>
                {earningsData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={earningsData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                      <XAxis dataKey="period" stroke="#6b7280" />
                      <YAxis stroke="#6b7280" />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#fff',
                          border: '1px solid #e5e7eb',
                          borderRadius: '8px',
                        }}
                        formatter={(value: number) => formatCurrency(value)}
                      />
                      <Line
                        type="monotone"
                        dataKey="earnings"
                        stroke="#10b981"
                        strokeWidth={2}
                        dot={{ fill: '#10b981', r: 4 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-[300px] flex items-center justify-center text-gray-500">
                    <p>Belum ada data earnings</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Withdrawal Section */}
          <div>
            <Card>
              <CardContent className="p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Withdrawal</h3>
                <div className="space-y-4">
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Available Balance</p>
                    <p className="text-2xl font-bold text-emerald-600">
                      {formatCurrency(availableBalance)}
                    </p>
                  </div>
                  
                  {!showWithdrawalForm ? (
                    <Button 
                      className="w-full bg-emerald-600 hover:bg-emerald-700 text-white"
                      onClick={() => setShowWithdrawalForm(true)}
                    >
                      Request Withdrawal
                    </Button>
                  ) : (
                    <div className="space-y-4">
                      {/* Method Selection */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Metode Withdrawal
                        </label>
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setWithdrawalMethod('bank')
                              setWithdrawalMethodName('')
                            }}
                            className={`p-3 border-2 rounded-lg flex items-center gap-2 transition ${
                              withdrawalMethod === 'bank'
                                ? 'border-emerald-600 bg-emerald-50'
                                : 'border-gray-300 hover:border-gray-400'
                            }`}
                          >
                            <Building2 className={`w-5 h-5 ${withdrawalMethod === 'bank' ? 'text-emerald-600' : 'text-gray-400'}`} />
                            <span className="text-sm font-medium">Bank</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setWithdrawalMethod('ewallet')
                              setWithdrawalMethodName('')
                            }}
                            className={`p-3 border-2 rounded-lg flex items-center gap-2 transition ${
                              withdrawalMethod === 'ewallet'
                                ? 'border-emerald-600 bg-emerald-50'
                                : 'border-gray-300 hover:border-gray-400'
                            }`}
                          >
                            <CreditCard className={`w-5 h-5 ${withdrawalMethod === 'ewallet' ? 'text-emerald-600' : 'text-gray-400'}`} />
                            <span className="text-sm font-medium">E-Wallet</span>
                          </button>
                        </div>
                      </div>

                      {/* Bank/E-Wallet Selection */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          {withdrawalMethod === 'bank' ? 'Pilih Bank' : 'Pilih E-Wallet'}
                        </label>
                        <select 
                          value={withdrawalMethodName}
                          onChange={(e) => setWithdrawalMethodName(e.target.value)}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        >
                          <option value="">Pilih {withdrawalMethod === 'bank' ? 'Bank' : 'E-Wallet'}</option>
                          {withdrawalMethod === 'bank' 
                            ? indonesianBanks.map(bank => (
                                <option key={bank.value} value={bank.value}>{bank.label}</option>
                              ))
                            : indonesianEWallets.map(ewallet => (
                                <option key={ewallet.value} value={ewallet.value}>{ewallet.label}</option>
                              ))
                          }
                        </select>
                      </div>

                      {/* Account Number */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          {withdrawalMethod === 'bank' ? 'Nomor Rekening' : 'Nomor E-Wallet'}
                        </label>
                        <input
                          type="text"
                          value={accountNumber}
                          onChange={(e) => {
                            const value = e.target.value
                            if (withdrawalMethod === 'bank') {
                              // Only numbers for bank account
                              setAccountNumber(value.replace(/\D/g, ''))
                            } else {
                              // Allow numbers, spaces, +, and - for phone numbers
                              setAccountNumber(value.replace(/[^\d\s+\-]/g, ''))
                            }
                          }}
                          placeholder={withdrawalMethod === 'bank' ? '1234567890' : '081234567890'}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                        <p className="text-xs text-gray-500 mt-1">
                          {withdrawalMethod === 'bank' 
                            ? 'Masukkan nomor rekening (8-16 digit)'
                            : 'Masukkan nomor telepon terdaftar di e-wallet'
                          }
                        </p>
                      </div>

                      {/* Account Name */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Nama Pemilik {withdrawalMethod === 'bank' ? 'Rekening' : 'Akun'}
                        </label>
                        <input
                          type="text"
                          value={accountName}
                          onChange={(e) => setAccountName(e.target.value)}
                          placeholder="Nama lengkap"
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                      </div>

                      {/* Amount */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Jumlah Withdrawal
                        </label>
                        <div className="relative">
                          <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-600">
                            Rp
                          </span>
                          <input
                            type="text"
                            value={withdrawalAmount}
                            onChange={(e) => {
                              // Only allow numbers, remove all non-digit characters
                              const numericValue = e.target.value.replace(/\D/g, '')
                              setWithdrawalAmount(numericValue)
                            }}
                            placeholder="0"
                            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                          />
                        </div>
                        {withdrawalAmount && withdrawalAmountNum > 0 && (
                          <div className="mt-2 space-y-1">
                            <p className="text-sm text-gray-600">
                              Preview: {formatCurrency(withdrawalAmountNum)}
                            </p>
                            <div className="bg-gray-50 rounded-lg p-3 space-y-1 text-sm">
                              <div className="flex justify-between">
                                <span className="text-gray-600">Withdrawal Amount</span>
                                <span className="font-medium">{formatCurrency(withdrawalAmountNum)}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-gray-600">Withdrawal Fee</span>
                                <span className="font-medium text-amber-600">
                                  - {formatCurrency(withdrawalFee)}
                                </span>
                              </div>
                              {isCleanerPremium && (
                                <p className="text-xs text-emerald-600">
                                  ✓ Premium: Fee lebih rendah
                                </p>
                              )}
                              <div className="border-t border-gray-200 pt-1 mt-1 flex justify-between">
                                <span className="font-semibold text-gray-900">Total Diterima</span>
                                <span className="font-bold text-emerald-600">
                                  {formatCurrency(totalReceived)}
                                </span>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Action Buttons */}
                      <div className="flex gap-2">
                        <Button 
                          variant="outline"
                          className="flex-1"
                          onClick={() => {
                            setShowWithdrawalForm(false)
                            setWithdrawalAmount('')
                            setAccountNumber('')
                            setAccountName('')
                            setWithdrawalMethodName('')
                          }}
                        >
                          Batal
                        </Button>
                        <Button 
                          className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white"
                          onClick={handleWithdrawal}
                        >
                          Request Withdrawal
                        </Button>
                      </div>
                    </div>
                  )}
                  
                  <p className="text-xs text-gray-500 text-center">
                    Minimum withdrawal: {formatCurrency(100000)}
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Transaction History */}
        <Card>
          <CardContent className="p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Transaction History</h2>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Date</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Order ID</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Customer</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Service</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Amount</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Withdrawal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {transactions.length > 0 ? (
                    transactions.map((txn) => (
                      <tr key={txn.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 text-sm text-gray-900">{txn.date}</td>
                        <td className="px-6 py-4 text-sm text-gray-600">{txn.orderId}</td>
                        <td className="px-6 py-4 text-sm text-gray-600">{txn.customer}</td>
                        <td className="px-6 py-4 text-sm text-gray-600">{txn.service}</td>
                        <td className="px-6 py-4 text-sm font-medium text-gray-900">
                          {formatCurrency(txn.amount)}
                        </td>
                        <td className="px-6 py-4">
                          <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                            txn.withdrawal === 'completed'
                              ? 'bg-green-100 text-green-800'
                              : txn.withdrawal === 'pending' || txn.withdrawal === 'processing'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-gray-100 text-gray-800'
                          }`}>
                            {txn.withdrawal === 'completed' 
                              ? 'Completed' 
                              : txn.withdrawal === 'pending' || txn.withdrawal === 'processing'
                              ? 'Pending'
                              : 'Available'
                            }
                          </span>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={6} className="px-6 py-8 text-center text-gray-500">
                        Belum ada transaksi
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </CleanerLayout>
  )
}

export default EarningsPage
