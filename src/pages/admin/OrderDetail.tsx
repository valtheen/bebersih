import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import AdminLayout from '../../components/admin/AdminLayout'
import { ArrowLeft, User, MapPin, Calendar, Clock, DollarSign, Phone, Mail, CheckCircle2, XCircle, AlertCircle } from 'lucide-react'
import { Button } from '../../components/ui/button'
import { Card, CardContent } from '../../components/ui/card'
import { Badge } from '../../components/ui/badge'
import EditOrderModal from '../../components/admin/EditOrderModal'
import { updateOrderStatus, getOrderById, updateOrder } from '../../lib/ordersStorage'
import { incrementCleanerJobs } from '../../lib/cleanersStorage'
import { addNotification } from '../../lib/notificationsStorage'
import { formatCurrency } from '../../lib/settingsStorage'
import { useConfirm } from '../../components/shared/useConfirm'
import { useToast } from '../../components/shared/ToastProvider'

const OrderDetail = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { confirm, ConfirmDialog } = useConfirm()
  const { showSuccess, showError } = useToast()

  // Helper function to initialize order with history
  const initializeOrderWithHistory = (order: any) => {
    if (!order.history || order.history.length === 0) {
      const history = [
        {
          status: 'Pending',
          timestamp: order.createdAt || new Date().toISOString(),
          action: 'Order Created',
          description: 'Pesanan telah dibuat',
        }
      ]
      
      // Add history based on existing timestamps
      if (order.startedAt) {
        history.push({
          status: 'In Progress',
          timestamp: order.startedAt,
          action: 'Order Started',
          description: 'Pesanan telah dimulai',
        })
      }
      
      if (order.completedAt) {
        history.push({
          status: 'Completed',
          timestamp: order.completedAt,
          action: 'Order Completed',
          description: 'Pesanan telah selesai',
        })
      }
      
      if (order.cancelledAt) {
        history.push({
          status: 'Cancelled',
          timestamp: order.cancelledAt,
          action: 'Order Cancelled',
          description: order.cancellationReason || 'Pesanan telah dibatalkan',
        })
      }
      
      return {
        ...order,
        history: history
      }
    }
    return order
  }

  // Mock order data - in production, fetch from API
  const orders: Record<string, any> = {
    'ORD-2401': {
      id: 'ORD-2401',
      customer: {
        name: 'John Doe',
        email: 'john.doe@email.com',
        phone: '+62 812 3456 7890',
        address: 'Jl. Sudirman No. 123, Jakarta Pusat 10220'
      },
      service: 'Deep Cleaning',
      cleaner: {
        name: 'Maria Santos',
        email: 'maria.santos@email.com',
        phone: '+62 812 3456 7891',
        rating: 4.9
      },
      date: '2024-01-10',
      time: '10:00 - 14:00',
      status: 'Completed',
      amount: 'Rp 450,000',
      paymentMethod: 'Bank Transfer',
      paymentStatus: 'Paid',
      notes: 'Mohon fokus pada area dapur dan kamar mandi',
      createdAt: '2024-01-09 14:30',
      completedAt: '2024-01-10 13:45'
    },
    'ORD-2402': {
      id: 'ORD-2402',
      customer: {
        name: 'Sarah Wilson',
        email: 'sarah.wilson@email.com',
        phone: '+62 812 3456 7892',
        address: 'Jl. Thamrin No. 45, Jakarta Pusat 10350'
      },
      service: 'Regular Cleaning',
      cleaner: {
        name: 'Linda Chen',
        email: 'linda.chen@email.com',
        phone: '+62 812 3456 7893',
        rating: 4.8
      },
      date: '2024-01-10',
      time: '09:00 - 12:00',
      status: 'In Progress',
      amount: 'Rp 280,000',
      paymentMethod: 'E-Wallet',
      paymentStatus: 'Paid',
      notes: 'Rumah 2 lantai, fokus pada lantai atas',
      createdAt: '2024-01-09 16:20',
      startedAt: '2024-01-10 09:15'
    },
    'ORD-2403': {
      id: 'ORD-2403',
      customer: {
        name: 'Michael Brown',
        email: 'michael.brown@email.com',
        phone: '+62 812 3456 7894',
        address: 'Jl. Gatot Subroto No. 88, Jakarta Selatan 12930'
      },
      service: 'Car Wash',
      cleaner: {
        name: 'Robert Kim',
        email: 'robert.kim@email.com',
        phone: '+62 812 3456 7895',
        rating: 4.7
      },
      date: '2024-01-09',
      time: '14:00 - 16:00',
      status: 'Pending',
      amount: 'Rp 150,000',
      paymentMethod: 'Credit Card',
      paymentStatus: 'Pending',
      notes: 'Mobil Toyota Camry, warna hitam',
      createdAt: '2024-01-08 18:45'
    },
    'ORD-2404': {
      id: 'ORD-2404',
      customer: {
        name: 'Emily Davis',
        email: 'emily.davis@email.com',
        phone: '+62 812 3456 7896',
        address: 'Jl. HR Rasuna Said No. 22, Jakarta Selatan 12940'
      },
      service: 'Office Cleaning',
      cleaner: {
        name: 'Ana Martinez',
        email: 'ana.martinez@email.com',
        phone: '+62 812 3456 7897',
        rating: 4.9
      },
      date: '2024-01-09',
      time: '18:00 - 21:00',
      status: 'Completed',
      amount: 'Rp 680,000',
      paymentMethod: 'Bank Transfer',
      paymentStatus: 'Paid',
      notes: 'Kantor 3 lantai, area 500m²',
      createdAt: '2024-01-08 10:15',
      completedAt: '2024-01-09 20:50'
    },
    'ORD-2405': {
      id: 'ORD-2405',
      customer: {
        name: 'David Lee',
        email: 'david.lee@email.com',
        phone: '+62 812 3456 7898',
        address: 'Jl. Kebayoran Baru No. 12, Jakarta Selatan 12120'
      },
      service: 'Deep Cleaning',
      cleaner: {
        name: 'James Taylor',
        email: 'james.taylor@email.com',
        phone: '+62 812 3456 7899',
        rating: 4.6
      },
      date: '2024-01-08',
      time: '08:00 - 13:00',
      status: 'Cancelled',
      amount: 'Rp 450,000',
      paymentMethod: 'Bank Transfer',
      paymentStatus: 'Refunded',
      notes: 'Dibatalkan oleh customer',
      createdAt: '2024-01-07 15:30',
      cancelledAt: '2024-01-08 07:30',
      cancellationReason: 'Customer request'
    },
    'ORD-2406': {
      id: 'ORD-2406',
      customer: {
        name: 'Lisa Johnson',
        email: 'lisa.johnson@email.com',
        phone: '+62 812 3456 7900',
        address: 'Jl. Kemang Raya No. 15, Jakarta Selatan 12730'
      },
      service: 'Regular Cleaning',
      cleaner: {
        name: 'Sarah Kim',
        email: 'sarah.kim@email.com',
        phone: '+62 812 3456 7901',
        rating: 4.7
      },
      date: '2024-01-08',
      time: '11:00 - 15:00',
      status: 'Pending',
      amount: 'Rp 280,000',
      paymentMethod: 'E-Wallet',
      paymentStatus: 'Pending',
      notes: 'Rumah 1 lantai, 3 kamar tidur',
      createdAt: '2024-01-07 20:15'
    },
    'ORD-2407': {
      id: 'ORD-2407',
      customer: {
        name: 'Tom Wilson',
        email: 'tom.wilson@email.com',
        phone: '+62 812 3456 7902',
        address: 'Jl. Senopati No. 8, Jakarta Selatan 12190'
      },
      service: 'Car Wash',
      cleaner: {
        name: 'Mike Chen',
        email: 'mike.chen@email.com',
        phone: '+62 812 3456 7903',
        rating: 4.8
      },
      date: '2024-01-07',
      time: '13:00 - 15:00',
      status: 'Completed',
      amount: 'Rp 150,000',
      paymentMethod: 'Credit Card',
      paymentStatus: 'Paid',
      notes: 'Mobil Honda CR-V, warna putih',
      createdAt: '2024-01-06 16:30',
      completedAt: '2024-01-07 14:45'
    }
  }

  // Try to get order from storage first, then fallback to mock data
  const storageOrder = id ? getOrderById(id) : null
  const mockOrder = orders[id || ''] || orders['ORD-2401']
  
  // Use storage order if available, otherwise use mock data
  const initialOrder = storageOrder ? {
    ...mockOrder,
    id: storageOrder.id,
    status: storageOrder.status,
    amount: storageOrder.amount,
    customer: {
      name: storageOrder.customer,
      email: `${storageOrder.customer.toLowerCase().replace(' ', '.')}@email.com`,
      phone: '+62 812 3456 7890',
      address: 'Address not available'
    },
    cleaner: {
      name: storageOrder.cleaner,
      email: `${storageOrder.cleaner.toLowerCase().replace(' ', '.')}@email.com`,
      phone: '+62 812 3456 7891',
      rating: 4.8
    },
    date: storageOrder.date,
    service: storageOrder.service
  } : mockOrder
  
  const [currentOrder, setCurrentOrder] = useState(initializeOrderWithHistory(initialOrder))
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  
  const order = currentOrder || initializeOrderWithHistory(initialOrder)
  
  // If order not found, show error message
  if (!order) {
    return (
      <AdminLayout>
        <div className="space-y-6">
          <Button variant="outline" onClick={() => navigate('/admin/orders')} className="flex items-center gap-2">
            <ArrowLeft className="w-4 h-4" />
            Kembali ke Orders
          </Button>
          <div className="text-center py-12">
            <AlertCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <p className="text-xl font-semibold text-gray-900 mb-2">Order tidak ditemukan</p>
            <p className="text-gray-600">Order dengan ID {id} tidak ditemukan dalam sistem.</p>
          </div>
        </div>
      </AdminLayout>
    )
  }
  
  // Helper function to add history entry
  const addHistoryEntry = (status: string, action: string, description: string) => {
    const newHistory = {
      status,
      timestamp: new Date().toISOString(),
      action,
      description,
    }
    
    setCurrentOrder((prev: any) => ({
      ...prev,
      history: [...(prev.history || []), newHistory]
    }))
  }
  
  // Format timestamp to readable format
  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / 60000)
    const diffHours = Math.floor(diffMs / 3600000)
    const diffDays = Math.floor(diffMs / 86400000)
    
    if (diffMins < 1) return 'Baru saja'
    if (diffMins < 60) return `${diffMins} menit yang lalu`
    if (diffHours < 24) return `${diffHours} jam yang lalu`
    if (diffDays < 7) return `${diffDays} hari yang lalu`
    
    return date.toLocaleString('id-ID', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getStatusBadge = (status: string) => {
    const styles = {
      'Completed': 'bg-green-100 text-green-800',
      'In Progress': 'bg-blue-100 text-blue-800',
      'Pending': 'bg-yellow-100 text-yellow-800',
      'Cancelled': 'bg-red-100 text-red-800',
    }
    return styles[status as keyof typeof styles] || 'bg-gray-100 text-gray-800'
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Completed':
        return <CheckCircle2 className="w-5 h-5 text-green-600" />
      case 'In Progress':
        return <AlertCircle className="w-5 h-5 text-blue-600" />
      case 'Pending':
        return <Clock className="w-5 h-5 text-yellow-600" />
      case 'Cancelled':
        return <XCircle className="w-5 h-5 text-red-600" />
      default:
        return null
    }
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="outline"
              onClick={() => navigate('/admin/orders')}
              className="flex items-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Kembali
            </Button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Order Detail</h1>
              <p className="text-gray-600">Detail lengkap pesanan {order.id}</p>
            </div>
          </div>
          <Badge className={`${getStatusBadge(order.status)} text-sm px-4 py-2 flex items-center gap-2`}>
            {getStatusIcon(order.status)}
            {order.status}
          </Badge>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Order Information */}
            <Card>
              <CardContent className="p-6">
                <h2 className="text-lg font-bold text-gray-900 mb-4">Informasi Pesanan</h2>
                <div className="space-y-4">
                  <div className="flex items-start gap-4">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <Calendar className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Tanggal & Waktu</p>
                      <p className="font-medium text-gray-900">{order.date}</p>
                      <p className="text-sm text-gray-600">{order.time}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <div className="p-2 bg-emerald-100 rounded-lg">
                      <DollarSign className="w-5 h-5 text-emerald-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Total Pembayaran</p>
                      <p className="font-bold text-emerald-600 text-xl">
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
                      </p>
                      <p className="text-sm text-gray-600 mt-1">
                        {order.paymentMethod} • {order.paymentStatus}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <div className="p-2 bg-purple-100 rounded-lg">
                      <Clock className="w-5 h-5 text-purple-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Layanan</p>
                      <p className="font-medium text-gray-900">{order.service}</p>
                    </div>
                  </div>
                  {order.notes && (
                    <div className="pt-4 border-t">
                      <p className="text-sm text-gray-600 mb-2">Catatan Khusus</p>
                      <p className="text-sm text-gray-900 bg-gray-50 p-3 rounded-lg">{order.notes}</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Customer Information */}
            <Card>
              <CardContent className="p-6">
                <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <User className="w-5 h-5" />
                  Informasi Customer
                </h2>
                <div className="space-y-4">
                  <div>
                    <p className="text-sm text-gray-600">Nama</p>
                    <p className="font-medium text-gray-900">{order.customer.name}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-gray-400" />
                    <a href={`tel:${order.customer.phone}`} className="text-sm text-blue-600 hover:underline">
                      {order.customer.phone}
                    </a>
                  </div>
                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-gray-400" />
                    <a href={`mailto:${order.customer.email}`} className="text-sm text-blue-600 hover:underline">
                      {order.customer.email}
                    </a>
                  </div>
                  <div className="flex items-start gap-2 pt-2 border-t">
                    <MapPin className="w-4 h-4 text-gray-400 mt-1" />
                    <p className="text-sm text-gray-700">{order.customer.address}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Cleaner Information */}
            <Card>
              <CardContent className="p-6">
                <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <User className="w-5 h-5" />
                  Informasi Cleaner
                </h2>
                <div className="space-y-4">
                  <div>
                    <p className="text-sm text-gray-600">Nama</p>
                    <p className="font-medium text-gray-900">{order.cleaner.name}</p>
                    <p className="text-sm text-emerald-600 mt-1">⭐ {order.cleaner.rating} Rating</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-gray-400" />
                    <a href={`tel:${order.cleaner.phone}`} className="text-sm text-blue-600 hover:underline">
                      {order.cleaner.phone}
                    </a>
                  </div>
                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-gray-400" />
                    <a href={`mailto:${order.cleaner.email}`} className="text-sm text-blue-600 hover:underline">
                      {order.cleaner.email}
                    </a>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Order Timeline */}
            <Card>
              <CardContent className="p-6">
                <h2 className="text-lg font-bold text-gray-900 mb-4">Progress Timeline</h2>
                <div className="space-y-4">
                  {order.history && order.history.length > 0 ? (
                    order.history.map((entry: any, index: number) => {
                      const isLast = index === order.history.length - 1
                      const getStatusColor = (status: string) => {
                        switch (status) {
                          case 'Completed':
                            return 'text-green-600 bg-green-50 border-green-200'
                          case 'In Progress':
                            return 'text-blue-600 bg-blue-50 border-blue-200'
                          case 'Pending':
                            return 'text-yellow-600 bg-yellow-50 border-yellow-200'
                          case 'Cancelled':
                            return 'text-red-600 bg-red-50 border-red-200'
                          default:
                            return 'text-gray-600 bg-gray-50 border-gray-200'
                        }
                      }
                      
                      return (
                        <div key={index} className="relative">
                          {/* Timeline line */}
                          {!isLast && (
                            <div className="absolute left-3 top-8 bottom-0 w-0.5 bg-gray-200" />
                          )}
                          
                          <div className="flex gap-3">
                            {/* Status dot */}
                            <div className={`flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center ${getStatusColor(entry.status)}`}>
                              {entry.status === 'Completed' && <CheckCircle2 className="w-4 h-4" />}
                              {entry.status === 'In Progress' && <AlertCircle className="w-4 h-4" />}
                              {entry.status === 'Pending' && <Clock className="w-4 h-4" />}
                              {entry.status === 'Cancelled' && <XCircle className="w-4 h-4" />}
                            </div>
                            
                            {/* Content */}
                            <div className="flex-1 pb-4">
                              <div className="flex items-start justify-between">
                                <div>
                                  <p className="text-sm font-semibold text-gray-900">{entry.action}</p>
                                  <p className="text-xs text-gray-600 mt-1">{entry.description}</p>
                                  {entry.status === 'Cancelled' && order.cancellationReason && (
                                    <p className="text-xs text-red-600 mt-1 italic">
                                      Alasan: {order.cancellationReason}
                                    </p>
                                  )}
                                </div>
                              </div>
                              <p className="text-xs text-gray-500 mt-2">
                                {formatTimestamp(entry.timestamp)}
                              </p>
                              <p className="text-xs text-gray-400 mt-1">
                                {new Date(entry.timestamp).toLocaleString('id-ID', {
                                  year: 'numeric',
                                  month: 'long',
                                  day: 'numeric',
                                  hour: '2-digit',
                                  minute: '2-digit'
                                })}
                              </p>
                            </div>
                          </div>
                        </div>
                      )
                    })
                  ) : (
                    // Fallback to old format if no history
                    <>
                      <div>
                        <p className="text-xs text-gray-600">Dibuat</p>
                        <p className="text-sm font-medium text-gray-900">{order.createdAt}</p>
                      </div>
                      {order.startedAt && (
                        <div>
                          <p className="text-xs text-gray-600">Dimulai</p>
                          <p className="text-sm font-medium text-gray-900">{order.startedAt}</p>
                        </div>
                      )}
                      {order.completedAt && (
                        <div>
                          <p className="text-xs text-gray-600">Selesai</p>
                          <p className="text-sm font-medium text-gray-900">{order.completedAt}</p>
                        </div>
                      )}
                      {order.cancelledAt && (
                        <div>
                          <p className="text-xs text-gray-600">Dibatalkan</p>
                          <p className="text-sm font-medium text-gray-900">{order.cancelledAt}</p>
                          {order.cancellationReason && (
                            <p className="text-xs text-red-600 mt-1">{order.cancellationReason}</p>
                          )}
                        </div>
                      )}
                    </>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Actions */}
            <Card>
              <CardContent className="p-6">
                <h2 className="text-lg font-bold text-gray-900 mb-4">Actions</h2>
                <div className="space-y-2">
                  <Button 
                    className="w-full" 
                    variant="outline"
                    onClick={() => setIsEditModalOpen(true)}
                  >
                    Edit Order
                  </Button>
                  {order.status === 'Pending' && (
                    <Button 
                      className="w-full bg-green-600 hover:bg-green-700"
                      onClick={async () => {
                        const confirmed = await confirm({
                          title: 'Approve Order',
                          message: 'Approve this order?',
                          confirmText: 'Ya, Approve',
                          cancelText: 'Batal',
                          type: 'info',
                        })
                        if (confirmed) {
                          const timestamp = new Date().toISOString()
                          const newHistory = {
                            status: 'In Progress',
                            timestamp: timestamp,
                            action: 'Order Approved',
                            description: 'Pesanan telah disetujui dan dimulai',
                          }
                          setCurrentOrder((prev: any) => ({
                            ...prev, 
                            status: 'In Progress',
                            startedAt: timestamp,
                            history: [...(prev.history || []), newHistory]
                          }))
                          // Update status in shared storage
                          updateOrderStatus(order.id, 'In Progress')
                          // Create notification for admin
                          addNotification({
                            type: 'order',
                            title: 'Order Approved',
                            message: `Order ${order.id} has been approved and is now in progress`,
                            link: `/admin/orders/${order.id}`,
                            role: 'admin',
                          })
                          // Trigger custom event for same-tab updates
                          window.dispatchEvent(new Event('ordersUpdated'))
                          showSuccess('Order berhasil disetujui')
                          // In production, call API to update status
                        }
                      }}
                    >
                      Approve Order
                    </Button>
                  )}
                  {order.status === 'In Progress' && (
                    <Button 
                      className="w-full bg-blue-600 hover:bg-blue-700"
                      onClick={async () => {
                        const confirmed = await confirm({
                          title: 'Complete Order',
                          message: 'Mark this order as completed?',
                          confirmText: 'Ya, Complete',
                          cancelText: 'Batal',
                          type: 'info',
                        })
                        if (confirmed) {
                          const timestamp = new Date().toISOString()
                          const newHistory = {
                            status: 'Completed',
                            timestamp: timestamp,
                            action: 'Order Completed',
                            description: 'Pesanan telah selesai',
                          }
                          setCurrentOrder((prev: any) => ({
                            ...prev, 
                            status: 'Completed', 
                            completedAt: timestamp,
                            history: [...(prev.history || []), newHistory]
                          }))
                          // Update status in shared storage
                          updateOrderStatus(order.id, 'Completed')
                          // Increment cleaner's totalJobs (only if not already counted)
                          if (order.cleaner?.name) {
                            incrementCleanerJobs(order.cleaner.name, order.id)
                          }
                          // Create notification for admin
                          addNotification({
                            type: 'order',
                            title: 'Order Completed',
                            message: `Order ${order.id} has been completed successfully`,
                            link: `/admin/orders/${order.id}`,
                            role: 'admin',
                          })
                          // Trigger custom event for same-tab updates
                          window.dispatchEvent(new Event('ordersUpdated'))
                          showSuccess('Order berhasil diselesaikan')
                          // In production, call API to update status
                        }
                      }}
                    >
                      Mark as Completed
                    </Button>
                  )}
                  {order.status !== 'Cancelled' && (
                    <Button 
                      className="w-full bg-red-600 hover:bg-red-700"
                      onClick={async () => {
                        const confirmed = await confirm({
                          title: 'Cancel Order',
                          message: 'Are you sure you want to cancel this order?',
                          confirmText: 'Ya, Cancel',
                          cancelText: 'Batal',
                          type: 'warning',
                        })
                        if (confirmed) {
                          const reason = window.prompt('Alasan pembatalan (opsional):') || ''
                          const timestamp = new Date().toISOString()
                          const newHistory = {
                            status: 'Cancelled',
                            timestamp: timestamp,
                            action: 'Order Cancelled',
                            description: reason || 'Pesanan telah dibatalkan',
                          }
                          setCurrentOrder((prev: any) => ({
                            ...prev, 
                            status: 'Cancelled', 
                            cancelledAt: timestamp,
                            cancellationReason: reason || 'Dibatalkan oleh admin',
                            history: [...(prev.history || []), newHistory]
                          }))
                          // Update status in shared storage
                          updateOrderStatus(order.id, 'Cancelled')
                          // Trigger custom event for same-tab updates
                          window.dispatchEvent(new Event('ordersUpdated'))
                          showSuccess('Order berhasil dibatalkan')
                          // In production, call API to cancel order
                        }
                      }}
                    >
                      Cancel Order
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {ConfirmDialog}

      {/* Edit Order Modal */}
      {isEditModalOpen && order && (
        <EditOrderModal
          order={order}
          onClose={() => setIsEditModalOpen(false)}
          onSave={(updatedOrder) => {
            // Check if status changed
            const statusChanged = updatedOrder.status !== order.status
            const timestamp = new Date().toISOString()
            
            let newHistory = null
            if (statusChanged) {
              const statusMessages: Record<string, { action: string, description: string }> = {
                'Pending': { action: 'Status Changed to Pending', description: 'Status pesanan diubah menjadi Pending' },
                'In Progress': { action: 'Status Changed to In Progress', description: 'Status pesanan diubah menjadi In Progress' },
                'Completed': { action: 'Status Changed to Completed', description: 'Status pesanan diubah menjadi Completed' },
                'Cancelled': { action: 'Status Changed to Cancelled', description: 'Status pesanan diubah menjadi Cancelled' },
              }
              
              const message = statusMessages[updatedOrder.status] || { action: 'Status Updated', description: 'Status pesanan telah diupdate' }
              newHistory = {
                status: updatedOrder.status,
                timestamp: timestamp,
                action: message.action,
                description: message.description,
              }
            } else {
              newHistory = {
                status: order.status,
                timestamp: timestamp,
                action: 'Order Updated',
                description: 'Informasi pesanan telah diupdate',
              }
            }
            
            setCurrentOrder((prev: any) => ({
              ...updatedOrder,
              history: newHistory ? [...(prev.history || []), newHistory] : (prev.history || [])
            }))
            
            // Update order in shared storage with ALL changes (not just status)
            updateOrder(order.id, {
              status: updatedOrder.status,
              amount: updatedOrder.amount,
              service: updatedOrder.service,
              date: updatedOrder.date,
              // Note: customer and cleaner are strings in OrderSummary, so we keep them as is
            })
            
            // If status changed to Completed, increment cleaner's totalJobs
            if (statusChanged && updatedOrder.status === 'Completed' && order.status !== 'Completed') {
              if (order.cleaner?.name) {
                incrementCleanerJobs(order.cleaner.name, order.id)
              }
              addNotification({
                type: 'order',
                title: 'Order Completed',
                message: `Order ${order.id} has been completed successfully via edit`,
                link: `/admin/orders/${order.id}`,
                role: 'admin',
              })
            } else if (statusChanged && updatedOrder.status === 'In Progress' && order.status !== 'In Progress') {
              addNotification({
                type: 'order',
                title: 'Order Approved',
                message: `Order ${order.id} has been approved and is now in progress via edit`,
                link: `/admin/orders/${order.id}`,
                role: 'admin',
              })
            } else if (statusChanged && updatedOrder.status === 'Cancelled' && order.status !== 'Cancelled') {
              addNotification({
                type: 'order',
                title: 'Order Cancelled',
                message: `Order ${order.id} has been cancelled via edit`,
                link: `/admin/orders/${order.id}`,
                role: 'admin',
              })
            } else if (!statusChanged) {
              // Even if status doesn't change, notify about other field updates
              addNotification({
                type: 'order',
                title: 'Order Updated',
                message: `Order ${order.id} information has been updated`,
                link: `/admin/orders/${order.id}`,
                role: 'admin',
              })
            }
            
            // Trigger custom event for same-tab updates
            window.dispatchEvent(new Event('ordersUpdated'))
            
            setIsEditModalOpen(false)
            // In production, call API to save changes
            console.log('Order updated:', updatedOrder)
          }}
        />
      )}
    </AdminLayout>
  )
}

export default OrderDetail
