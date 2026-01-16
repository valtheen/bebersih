import { useState, useEffect } from 'react'
import UserLayout from '../../components/user/UserLayout'
import OrderCard from '../../components/user/OrderCard'
import { Search } from 'lucide-react'
import { useAuth } from '../../components/shared/AuthContext'
import { getRequestsByUserId, updateRequestStatus } from '../../lib/requestsStorage'
import { formatCurrency } from '../../lib/settingsStorage'
import { useToast } from '../../components/shared/ToastProvider'
import { useConfirm } from '../../components/shared/useConfirm'
import { addNotification } from '../../lib/notificationsStorage'

const MyOrders = () => {
  const { user } = useAuth()
  const { showSuccess, showError } = useToast()
  const { confirm, ConfirmDialog } = useConfirm()
  const [activeTab, setActiveTab] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [orders, setOrders] = useState<any[]>([])

  useEffect(() => {
    if (!user) return

    const loadOrders = () => {
      const requests = getRequestsByUserId(user.id, user.email)
      // Filter hanya request yang sudah accepted atau lebih (bukan pending)
      const acceptedRequests = requests.filter(req => 
        req.status === 'accepted' || 
        req.status === 'in-progress' || 
        req.status === 'completed' || 
        req.status === 'cancelled'
      )

      // Map ke format OrderCard
      const mappedOrders = acceptedRequests.map(req => {
        // Map status: accepted → "Pending", in-progress → "In Progress", completed → "Completed", cancelled → "Cancelled"
        let status: 'Pending' | 'In Progress' | 'Completed' | 'Cancelled' = 'Pending'
        if (req.status === 'in-progress') status = 'In Progress'
        else if (req.status === 'completed') status = 'Completed'
        else if (req.status === 'cancelled') status = 'Cancelled'

        return {
          id: req.id,
          service: req.serviceType,
          cleaner: req.acceptedCleanerName || 'Belum ditugaskan',
          date: req.date,
          time: req.time,
          status,
          amount: formatCurrency(parseInt(req.budget) || 0),
        }
      })

      setOrders(mappedOrders)
    }

    loadOrders()

    // Listen for updates
    const handleUpdate = () => {
      loadOrders()
    }
    window.addEventListener('requestsUpdated', handleUpdate)
    window.addEventListener('storage', handleUpdate)

    return () => {
      window.removeEventListener('requestsUpdated', handleUpdate)
      window.removeEventListener('storage', handleUpdate)
    }
  }, [user])

  const getFilteredOrders = () => {
    let filtered = orders
    if (activeTab !== 'all') {
      // Normalize tab id to match status
      const tabStatusMap: Record<string, string> = {
        'pending': 'Pending',
        'in progress': 'In Progress',
        'completed': 'Completed',
        'cancelled': 'Cancelled',
      }
      const targetStatus = tabStatusMap[activeTab] || activeTab
      filtered = filtered.filter(o => o.status === targetStatus)
    }
    if (searchQuery) {
      filtered = filtered.filter(o => 
        o.service.toLowerCase().includes(searchQuery.toLowerCase()) ||
        o.id.toLowerCase().includes(searchQuery.toLowerCase())
      )
    }
    return filtered
  }

  const handleCancelOrder = async (orderId: string) => {
    const confirmed = await confirm({
      title: 'Batalkan Pesanan',
      message: 'Apakah Anda yakin ingin membatalkan pesanan ini?',
      confirmText: 'Ya, Batalkan',
      cancelText: 'Batal',
      type: 'warning',
    })

    if (confirmed) {
      try {
        updateRequestStatus(orderId, 'cancelled')
        
        // Add notification
        addNotification({
          type: 'order',
          title: 'Pesanan Dibatalkan',
          message: `Pesanan ${orderId} telah berhasil dibatalkan.`,
          link: `/user/orders/${orderId}`,
          role: 'user',
        })

        showSuccess('Pesanan berhasil dibatalkan')
      } catch (error: any) {
        showError(`Error: ${error.message || 'Gagal membatalkan pesanan'}`)
      }
    }
  }

  const handleRateOrder = (orderId: string) => {
    // TODO: Implement rating functionality
    showSuccess('Fitur rating akan segera hadir!')
  }

  return (
    <UserLayout>
      {ConfirmDialog}
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Pesanan Saya</h1>
          <p className="text-gray-600">Kelola semua pesanan Anda</p>
        </div>

        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Cari pesanan..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        {/* Tabs */}
        <div className="flex gap-2 border-b border-gray-200">
          {[
            { id: 'all', label: 'Semua' },
            { id: 'pending', label: 'Pending' },
            { id: 'in progress', label: 'In Progress' },
            { id: 'completed', label: 'Completed' },
            { id: 'cancelled', label: 'Cancelled' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-6 py-3 font-medium transition ${
                activeTab === tab.id
                  ? 'text-emerald-600 border-b-2 border-emerald-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Orders List */}
        <div className="space-y-4">
          {getFilteredOrders().map((order) => (
            <OrderCard
              key={order.id}
              {...order}
              onCancel={() => handleCancelOrder(order.id)}
              onRate={() => handleRateOrder(order.id)}
            />
          ))}
        </div>

        {getFilteredOrders().length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500">Tidak ada pesanan ditemukan</p>
          </div>
        )}
      </div>
    </UserLayout>
  )
}

export default MyOrders
