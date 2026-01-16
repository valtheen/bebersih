import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import UserLayout from '../../components/user/UserLayout'
import { Card, CardContent } from '../../components/ui/card'
import { Button } from '../../components/ui/button'
import { Badge } from '../../components/ui/badge'
import { CheckCircle2, Circle, MapPin, User, MessageCircle, X } from 'lucide-react'
import { useAuth } from '../../components/shared/AuthContext'
import { getRequestById, updateRequestStatus } from '../../lib/requestsStorage'
import { formatCurrency } from '../../lib/settingsStorage'
import { generateChatId } from '../../lib/chatStorage'
import { useToast } from '../../components/shared/ToastProvider'
import { useConfirm } from '../../components/shared/useConfirm'
import { addNotification } from '../../lib/notificationsStorage'

const OrderTracking = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { showSuccess, showError } = useToast()
  const { confirm, ConfirmDialog } = useConfirm()
  const [order, setOrder] = useState<any>(null)
  const [currentStep, setCurrentStep] = useState(1)

  useEffect(() => {
    if (!id) return

    const loadOrder = () => {
      const request = getRequestById(id)
      if (request) {
        // Calculate currentStep berdasarkan status
        let step = 1
        if (request.status === 'pending') step = 2
        else if (request.status === 'accepted') step = 3
        else if (request.status === 'in-progress') step = 5
        else if (request.status === 'completed') step = 7
        else if (request.status === 'cancelled') step = 1

        // Map status untuk display
        let statusDisplay = 'Pending'
        if (request.status === 'in-progress') statusDisplay = 'In Progress'
        else if (request.status === 'completed') statusDisplay = 'Completed'
        else if (request.status === 'cancelled') statusDisplay = 'Cancelled'

        setOrder({
          id: request.id,
          service: request.serviceType,
          cleaner: {
            name: request.acceptedCleanerName || 'Belum ditugaskan',
            phone: '', // TODO: Get from cleaner data
            avatar: request.acceptedCleanerName?.charAt(0) || '?',
          },
          date: request.date,
          time: request.time,
          address: request.address,
          coordinates: request.coordinates,
          amount: formatCurrency(parseInt(request.budget) || 0),
          status: statusDisplay,
          requestStatus: request.status,
          acceptedCleanerId: request.acceptedCleanerId,
          acceptedCleanerEmail: request.acceptedCleanerEmail,
        })
        setCurrentStep(step)
      }
    }

    loadOrder()

    // Listen for updates
    const handleUpdate = () => {
      loadOrder()
    }
    window.addEventListener('requestsUpdated', handleUpdate)
    window.addEventListener('storage', handleUpdate)

    return () => {
      window.removeEventListener('requestsUpdated', handleUpdate)
      window.removeEventListener('storage', handleUpdate)
    }
  }, [id])

  const handleChatCleaner = () => {
    if (!user || !order?.acceptedCleanerId || !order?.acceptedCleanerEmail) {
      showError('Cleaner belum ditugaskan')
      return
    }

    const chatId = generateChatId(
      user.id,
      user.email || '',
      order.acceptedCleanerId,
      order.acceptedCleanerEmail
    )
    navigate(`/user/chat/${chatId}${id ? `/${id}` : ''}`)
  }

  const handleOpenMaps = () => {
    if (order?.coordinates) {
      window.open(
        `https://www.google.com/maps/dir/?api=1&destination=${order.coordinates.lat},${order.coordinates.lng}`,
        '_blank'
      )
    } else {
      showError('Koordinat tidak tersedia')
    }
  }

  const handleCancelOrder = async () => {
    if (!id) return

    const confirmed = await confirm({
      title: 'Batalkan Pesanan',
      message: 'Apakah Anda yakin ingin membatalkan pesanan ini?',
      confirmText: 'Ya, Batalkan',
      cancelText: 'Batal',
      type: 'warning',
    })

    if (confirmed) {
      try {
        updateRequestStatus(id, 'cancelled')
        
        // Add notification
        addNotification({
          type: 'order',
          title: 'Pesanan Dibatalkan',
          message: `Pesanan ${id} telah berhasil dibatalkan.`,
          link: `/user/orders/${id}`,
          role: 'user',
        })

        showSuccess('Pesanan berhasil dibatalkan')
        // Reload order data
        const request = getRequestById(id)
        if (request) {
          setOrder({
            ...order,
            status: 'Cancelled',
            requestStatus: 'cancelled',
          })
          setCurrentStep(1)
        }
      } catch (error: any) {
        showError(`Error: ${error.message || 'Gagal membatalkan pesanan'}`)
      }
    }
  }

  if (!order) {
    return (
      <UserLayout>
        <div className="text-center py-12">
          <p className="text-gray-500">Pesanan tidak ditemukan</p>
        </div>
      </UserLayout>
    )
  }

  const steps = [
    { id: 1, label: 'Order Placed', description: 'Pesanan telah dibuat' },
    { id: 2, label: 'Payment Confirmed', description: 'Pembayaran telah dikonfirmasi' },
    { id: 3, label: 'Cleaner Assigned', description: 'Cleaner telah ditugaskan' },
    { id: 4, label: 'Cleaner On The Way', description: 'Cleaner sedang menuju lokasi' },
    { id: 5, label: 'Service In Progress', description: 'Layanan sedang berlangsung' },
    { id: 6, label: 'Service Completed', description: 'Layanan telah selesai' },
    { id: 7, label: 'Payment Received', description: 'Pembayaran telah diterima' },
  ]

  return (
    <UserLayout>
      {ConfirmDialog}
      <div className="space-y-6">
        <div>
          <Link to="/user/orders" className="text-emerald-600 hover:text-emerald-700 text-sm mb-2 inline-block">
            ← Kembali ke Pesanan
          </Link>
          <h1 className="text-2xl font-bold text-gray-900">Tracking Pesanan</h1>
          <p className="text-gray-600">Order ID: {order.id}</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Timeline */}
          <div className="lg:col-span-2">
            <Card>
              <CardContent className="p-6">
                <h2 className="text-lg font-bold text-gray-900 mb-6">Status Pesanan</h2>
                <div className="space-y-6">
                  {steps.map((step, index) => {
                    const isCompleted = step.id < currentStep
                    const isCurrent = step.id === currentStep
                    const isPending = step.id > currentStep

                    return (
                      <div key={step.id} className="flex gap-4">
                        <div className="flex flex-col items-center">
                          {isCompleted ? (
                            <div className="w-10 h-10 bg-emerald-600 rounded-full flex items-center justify-center">
                              <CheckCircle2 className="w-6 h-6 text-white" />
                            </div>
                          ) : isCurrent ? (
                            <div className="w-10 h-10 bg-emerald-600 rounded-full flex items-center justify-center animate-pulse">
                              <Circle className="w-6 h-6 text-white fill-white" />
                            </div>
                          ) : (
                            <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
                              <Circle className="w-6 h-6 text-gray-400" />
                            </div>
                          )}
                          {index < steps.length - 1 && (
                            <div
                              className={`w-0.5 h-12 ${
                                isCompleted ? 'bg-emerald-600' : 'bg-gray-200'
                              }`}
                            />
                          )}
                        </div>
                        <div className="flex-1 pb-6">
                          <h3
                            className={`font-semibold mb-1 ${
                              isCompleted || isCurrent
                                ? 'text-gray-900'
                                : 'text-gray-400'
                            }`}
                          >
                            {step.label}
                          </h3>
                          <p
                            className={`text-sm ${
                              isCompleted || isCurrent
                                ? 'text-gray-600'
                                : 'text-gray-400'
                            }`}
                          >
                            {step.description}
                          </p>
                          {isCurrent && (
                            <Badge className="bg-emerald-100 text-emerald-700 mt-2">
                              Sedang Berlangsung
                            </Badge>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Order Details */}
          <div className="space-y-6">
            {/* Order Info */}
            <Card>
              <CardContent className="p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Detail Pesanan</h3>
                <div className="space-y-3 text-sm">
                  <div>
                    <p className="text-gray-600">Layanan</p>
                    <p className="font-medium text-gray-900">{order.service}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Tanggal & Waktu</p>
                    <p className="font-medium text-gray-900">{order.date} {order.time}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Total</p>
                    <p className="font-bold text-emerald-600 text-lg">{order.amount}</p>
                  </div>
                  <div className="pt-3 border-t">
                    <Badge className={order.status === 'In Progress' ? 'bg-blue-100 text-blue-800' : ''}>
                      {order.status}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Cleaner Info */}
            <Card>
              <CardContent className="p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <User className="w-5 h-5" />
                  Cleaner
                </h3>
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 bg-emerald-500 rounded-full flex items-center justify-center text-white font-bold">
                    {order.cleaner.avatar}
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{order.cleaner.name}</p>
                    <p className="text-sm text-gray-600">{order.cleaner.phone}</p>
                  </div>
                </div>
                <Button 
                  variant="outline" 
                  className="w-full"
                  onClick={handleChatCleaner}
                  disabled={!order.acceptedCleanerId}
                >
                  <MessageCircle className="w-4 h-4 mr-2" />
                  Chat Cleaner
                </Button>
              </CardContent>
            </Card>

            {/* Address */}
            <Card>
              <CardContent className="p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <MapPin className="w-5 h-5" />
                  Alamat
                </h3>
                <p className="text-sm text-gray-700 mb-4">{order.address}</p>
                <Button 
                  variant="outline" 
                  className="w-full"
                  onClick={handleOpenMaps}
                  disabled={!order.coordinates}
                >
                  Buka di Maps
                </Button>
              </CardContent>
            </Card>

            {/* Cancel Order (if pending or accepted) */}
            {(order.requestStatus === 'pending' || order.requestStatus === 'accepted') && (
              <Button
                variant="outline"
                className="w-full text-red-600 hover:text-red-700 hover:bg-red-50"
                onClick={handleCancelOrder}
              >
                <X className="w-4 h-4 mr-2" />
                Batalkan Pesanan
              </Button>
            )}
          </div>
        </div>
      </div>
    </UserLayout>
  )
}

export default OrderTracking
