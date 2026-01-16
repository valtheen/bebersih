import AdminLayout from '../../components/admin/AdminLayout'
import { Search, Eye, Trash2, Calendar } from 'lucide-react'
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { getOrders, updateOrderStatus, setOrders } from '../../lib/ordersStorage'
import { formatCurrency } from '../../lib/settingsStorage'
import { useConfirm } from '../../components/shared/useConfirm'
import { useToast } from '../../components/shared/ToastProvider'

const OrdersManagement = () => {
  const navigate = useNavigate()
  const { confirm, ConfirmDialog } = useConfirm()
  const { showSuccess } = useToast()
  const [activeTab, setActiveTab] = useState('all')
  const [orders, setOrdersState] = useState(getOrders())

  // Listen for storage changes (when order is updated in OrderDetail)
  useEffect(() => {
    const handleStorageChange = () => {
      setOrdersState(getOrders())
    }

    // Listen to storage events (cross-tab)
    window.addEventListener('storage', handleStorageChange)
    
    // Also listen to custom events (same-tab)
    window.addEventListener('ordersUpdated', handleStorageChange)

    // Load orders on mount
    setOrdersState(getOrders())

    return () => {
      window.removeEventListener('storage', handleStorageChange)
      window.removeEventListener('ordersUpdated', handleStorageChange)
    }
  }, [])

  const getFilteredOrders = () => {
    if (activeTab === 'all') return orders
    return orders.filter(o => o.status.toLowerCase() === activeTab.toLowerCase())
  }

  const getStatusBadge = (status: string) => {
    const styles = {
      'Completed': 'bg-green-100 text-green-800',
      'In Progress': 'bg-blue-100 text-blue-800',
      'Pending': 'bg-gray-100 text-gray-800',
      'Cancelled': 'bg-red-100 text-red-800',
    }
    return styles[status as keyof typeof styles] || 'bg-gray-100 text-gray-800'
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Orders Management</h1>
          <p className="text-gray-600">Welcome back, Admin</p>
        </div>

        <div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">Orders Management</h2>
          <p className="text-gray-600 mb-6">View and manage all customer orders</p>

          {/* Filter Tabs */}
          <div className="flex gap-2 mb-6">
            {['All', 'Pending', 'In Progress', 'Completed', 'Cancelled'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab.toLowerCase())}
                className={`px-6 py-2 rounded-lg font-medium transition ${
                  activeTab === tab.toLowerCase()
                    ? 'bg-green-600 text-white'
                    : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* Search Bar */}
          <div className="relative mb-6">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search orders..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
            />
          </div>
        </div>

        {/* Desktop Table View */}
        <div className="hidden lg:block bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Order ID</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Customer</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Service</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Cleaner</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Date</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Amount</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {getFilteredOrders().map((order) => (
                  <tr key={order.id} className="hover:bg-gray-50 transition">
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">{order.id}</td>
                    <td className="px-6 py-4 text-sm text-gray-900">{order.customer}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{order.service}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{order.cleaner}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Calendar className="w-4 h-4" />
                        {order.date}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusBadge(order.status)}`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">
                      {(() => {
                        // Parse amount correctly - handle IDR format "Rp 90.000,00" or "Rp 90.000"
                        let amountStr = order.amount || '0'
                        if (typeof amountStr === 'string') {
                          // Remove "Rp", spaces
                          amountStr = amountStr.replace(/Rp\s*/gi, '').trim()
                          // Remove comma (decimal separator) and everything after it
                          amountStr = amountStr.split(',')[0]
                          // Remove dots (thousand separators) and keep only digits
                          amountStr = amountStr.replace(/\./g, '').replace(/\D/g, '')
                        }
                        const amountNum = parseFloat(amountStr) || 0
                        return formatCurrency(amountNum)
                      })()}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => navigate(`/admin/orders/${order.id}`)}
                          className="p-2 hover:bg-gray-100 rounded-lg transition cursor-pointer"
                          title="View Details"
                        >
                          <Eye className="w-4 h-4 text-gray-600" />
                        </button>
                        <button
                          onClick={async () => {
                            const confirmed = await confirm({
                              title: 'Hapus Order',
                              message: `Are you sure you want to delete order ${order.id}?`,
                              confirmText: 'Ya, Hapus',
                              cancelText: 'Batal',
                              type: 'warning',
                            })
                            if (confirmed) {
                              // Remove order from list
                              const updatedOrders = orders.filter(o => o.id !== order.id)
                              setOrders(updatedOrders)
                              setOrdersState(updatedOrders)
                              showSuccess('Order berhasil dihapus')
                              // In production, call API to delete
                              console.log('Delete order:', order.id)
                            }
                          }}
                          className="p-2 hover:bg-gray-100 rounded-lg transition cursor-pointer"
                          title="Delete Order"
                        >
                          <Trash2 className="w-4 h-4 text-red-600" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Mobile Card View */}
        <div className="lg:hidden space-y-4">
          {getFilteredOrders().map((order) => {
            const amountStr = order.amount || '0'
            let parsedAmount = amountStr
            if (typeof amountStr === 'string') {
              parsedAmount = amountStr.replace(/Rp\s*/gi, '').trim()
              parsedAmount = parsedAmount.split(',')[0]
              parsedAmount = parsedAmount.replace(/\./g, '').replace(/\D/g, '')
            }
            const amountNum = parseFloat(parsedAmount) || 0
            return (
              <div key={order.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900 mb-1">{order.id}</h3>
                    <p className="text-sm text-gray-600">{order.customer}</p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusBadge(order.status)}`}>
                    {order.status}
                  </span>
                </div>
                <div className="space-y-2 text-sm mb-4">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Service:</span>
                    <span className="text-gray-900 font-medium">{order.service}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Cleaner:</span>
                    <span className="text-gray-900">{order.cleaner}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Date:</span>
                    <div className="flex items-center gap-1 text-gray-900">
                      <Calendar className="w-4 h-4" />
                      {order.date}
                    </div>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t">
                    <span className="text-gray-600">Amount:</span>
                    <span className="text-gray-900 font-semibold">{formatCurrency(amountNum)}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 pt-3 border-t">
                  <button
                    onClick={() => navigate(`/admin/orders/${order.id}`)}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition"
                  >
                    <Eye className="w-4 h-4" />
                    <span>View</span>
                  </button>
                  <button
                    onClick={async () => {
                      const confirmed = await confirm({
                        title: 'Hapus Order',
                        message: `Are you sure you want to delete order ${order.id}?`,
                        confirmText: 'Ya, Hapus',
                        cancelText: 'Batal',
                        type: 'warning',
                      })
                      if (confirmed) {
                        const updatedOrders = orders.filter(o => o.id !== order.id)
                        setOrders(updatedOrders)
                        setOrdersState(updatedOrders)
                        showSuccess('Order berhasil dihapus')
                        console.log('Delete order:', order.id)
                      }
                    }}
                    className="flex items-center justify-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {ConfirmDialog}
    </AdminLayout>
  )
}

export default OrdersManagement
