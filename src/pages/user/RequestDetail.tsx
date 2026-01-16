import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import UserLayout from '../../components/user/UserLayout'
import { Card, CardContent } from '../../components/ui/card'
import { Button } from '../../components/ui/button'
import { Badge } from '../../components/ui/badge'
import { Calendar, MapPin, DollarSign, User, ArrowLeft, MessageCircle, CheckCircle2, X, AlertTriangle } from 'lucide-react'
import CancelBookingModal from '../../components/shared/CancelBookingModal'
import ImageCarousel from '../../components/shared/ImageCarousel'
import { getRequestById, updateRequestStatus } from '../../lib/requestsStorage'
import { formatCurrency, getSettings } from '../../lib/settingsStorage'
import { addNotification } from '../../lib/notificationsStorage'
import { useToast } from '../../components/shared/ToastProvider'
import { useConfirm } from '../../components/shared/useConfirm'
import { generateChatId } from '../../lib/chatStorage'
import { useAuth } from '../../components/shared/AuthContext'

const RequestDetail = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { showSuccess } = useToast()
  const { confirm, ConfirmDialog } = useConfirm()
  const [showCancelModal, setShowCancelModal] = useState(false)
  const [request, setRequest] = useState<any>(null)

  useEffect(() => {
    const loadRequest = () => {
      if (id) {
        const requestData = getRequestById(id)
        if (requestData) {
          setRequest({
            id: requestData.id,
            title: `${requestData.serviceType} Cleaning`,
            description: requestData.notes || `Pembersihan ${requestData.serviceType} di ${requestData.address}`,
            address: requestData.address,
            date: requestData.date,
            time: requestData.time,
            budget: requestData.budget,
            status: requestData.status,
            images: requestData.images || [],
            cleaningItems: requestData.cleaningItems || [],
            notes: requestData.notes,
            interestedCleaners: [], // Will be populated from cleaner data if needed
            acceptedCleaner: requestData.acceptedCleanerName ? {
              id: requestData.acceptedCleanerId,
              name: requestData.acceptedCleanerName,
              email: requestData.acceptedCleanerEmail,
              rating: 4.9, // Default, should come from cleaner data
              reviews: 234,
            } : null,
          })
        }
      }
    }

    loadRequest()

    // Listen for updates
    const handleUpdate = () => {
      loadRequest()
    }
    window.addEventListener('requestsUpdated', handleUpdate)
    window.addEventListener('storage', handleUpdate)

    return () => {
      window.removeEventListener('requestsUpdated', handleUpdate)
      window.removeEventListener('storage', handleUpdate)
    }
  }, [id])

  if (!request) {
    return (
      <UserLayout>
        <div className="text-center py-12">
          <p className="text-gray-500">Request tidak ditemukan</p>
        </div>
      </UserLayout>
    )
  }

  const getStatusBadge = () => {
    const styles = {
      'pending': 'bg-gray-100 text-gray-800',
      'accepted': 'bg-blue-100 text-blue-800',
      'in-progress': 'bg-amber-100 text-amber-800',
      'completed': 'bg-green-100 text-green-800',
      'cancelled': 'bg-red-100 text-red-800',
    }
    return styles[request.status as keyof typeof styles] || 'bg-gray-100 text-gray-800'
  }

  const getStatusLabel = () => {
    const labels = {
      'pending': 'Menunggu Cleaner',
      'accepted': 'Diterima',
      'in-progress': 'Sedang Dikerjakan',
      'completed': 'Selesai',
      'cancelled': 'Dibatalkan',
    }
    return labels[request.status as keyof typeof labels] || request.status
  }

  const handleCancel = () => {
    setShowCancelModal(true)
  }

  const handleConfirmCancel = () => {
    if (id) {
      updateRequestStatus(id, 'cancelled')
      
      // Add notification
      addNotification({
        type: 'order',
        title: 'Request Dibatalkan',
        message: `Request "${request?.title || id}" telah berhasil dibatalkan.`,
        link: `/user/requests/${id}`,
        role: 'user',
      })
      
      addNotification({
        type: 'order',
        title: 'Request Dibatalkan',
        message: `Request dari ${request?.userName || 'User'} telah dibatalkan.`,
        role: 'admin',
      })
      
      showSuccess('Request berhasil dibatalkan')
      navigate('/user/requests')
    }
  }

  const handleAcceptCleaner = async (cleanerId: string) => {
    // This is no longer needed as cleaner accepts from their side
    // But keeping for backward compatibility
    const confirmed = await confirm({
      title: 'Terima Cleaner',
      message: 'Terima cleaner ini untuk request Anda?',
      confirmText: 'Ya, Terima',
      cancelText: 'Batal',
      type: 'info',
    })
    if (confirmed) {
      showSuccess('Cleaner diterima! Silakan lakukan pembayaran.')
    }
  }

  const handleContactSupport = () => {
    const settings = getSettings()
    const supportEmail = settings.general.supportEmail || 'support@bebersih.com'
    const supportPhone = settings.general.supportPhone || '+62 2112345678'
    
    // Create email subject with request ID
    const subject = encodeURIComponent(`Support Request - ${request.id}`)
    const body = encodeURIComponent(
      `Halo Support BEBERSIH,\n\n` +
      `Saya membutuhkan bantuan terkait request saya:\n\n` +
      `Request ID: ${request.id}\n` +
      `Service: ${request.title}\n` +
      `Status: ${getStatusLabel()}\n` +
      `Tanggal: ${request.date} ${request.time}\n\n` +
      `Mohon bantuannya.\n\n` +
      `Terima kasih,\n${user?.name || 'User'}`
    )
    
    // Open email client
    window.location.href = `mailto:${supportEmail}?subject=${subject}&body=${body}`
    
    // Also show notification with contact info
    showSuccess(`Membuka email client. Jika tidak terbuka, hubungi: ${supportPhone} atau ${supportEmail}`)
  }

  return (
    <UserLayout>
      {ConfirmDialog}
      <div className="space-y-6">
        <div>
          <Link to="/user/requests" className="text-emerald-600 hover:text-emerald-700 text-sm mb-2 inline-block flex items-center gap-1">
            <ArrowLeft className="w-4 h-4" />
            Kembali ke Request Saya
          </Link>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{request.title}</h1>
              <p className="text-gray-600">Request ID: {request.id}</p>
            </div>
            <Badge className={getStatusBadge()}>{getStatusLabel()}</Badge>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Request Images */}
            {request.images && request.images.length > 0 && (
              <Card>
                <CardContent className="p-6">
                  <h2 className="text-lg font-bold text-gray-900 mb-4">Foto Rumah/Tempat yang Akan Dibersihkan</h2>
                  <ImageCarousel images={request.images} />
                </CardContent>
              </Card>
            )}

            {/* Request Info */}
            <Card>
              <CardContent className="p-6">
                <h2 className="text-lg font-bold text-gray-900 mb-4">Detail Request</h2>
                <div className="space-y-4">
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Deskripsi</p>
                    <p className="text-gray-900">{request.description}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 mb-2">Area yang Perlu Dibersihkan</p>
                    <div className="flex flex-wrap gap-2">
                      {request.cleaningItems.map((item, index) => (
                        <Badge key={index} className="bg-emerald-100 text-emerald-700">
                          {item}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  {request.notes && (
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Catatan Khusus</p>
                      <p className="text-gray-900">{request.notes}</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Schedule & Location */}
            <Card>
              <CardContent className="p-6">
                <h2 className="text-lg font-bold text-gray-900 mb-4">Jadwal & Lokasi</h2>
                <div className="space-y-4">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center flex-shrink-0">
                      <Calendar className="w-6 h-6 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900 mb-1">Tanggal & Waktu</p>
                      <p className="text-gray-600">{request.date} pukul {request.time}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center flex-shrink-0">
                      <MapPin className="w-6 h-6 text-purple-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900 mb-1">Alamat</p>
                      <p className="text-gray-600">{request.address}</p>
                      <Button variant="outline" size="sm" className="mt-2">
                        Buka di Maps
                      </Button>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center flex-shrink-0">
                      <DollarSign className="w-6 h-6 text-amber-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900 mb-1">Budget</p>
                      <p className="text-2xl font-bold text-emerald-600">
                        {formatCurrency(parseInt(request.budget) || 0)}
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Interested Cleaners (if pending) */}
            {request.status === 'pending' && request.interestedCleaners.length > 0 && (
              <Card>
                <CardContent className="p-6">
                  <h2 className="text-lg font-bold text-gray-900 mb-4">
                    Cleaner yang Tertarik ({request.interestedCleaners.length})
                  </h2>
                  <div className="space-y-4">
                    {request.interestedCleaners.map((cleaner) => (
                      <div
                        key={cleaner.id}
                        className="p-4 border border-gray-200 rounded-xl hover:border-emerald-300 transition"
                      >
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 bg-emerald-500 rounded-full flex items-center justify-center text-white font-bold">
                              {cleaner.name.charAt(0)}
                            </div>
                            <div>
                              <p className="font-medium text-gray-900">{cleaner.name}</p>
                              <div className="flex items-center gap-2 text-sm text-gray-600">
                                <span>⭐ {cleaner.rating}</span>
                                <span>•</span>
                                <span>{cleaner.reviews} reviews</span>
                                <span>•</span>
                                <span>{cleaner.distance}</span>
                              </div>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-lg font-bold text-emerald-600">{cleaner.price}</p>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            onClick={() => handleAcceptCleaner(cleaner.id)}
                            className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white"
                          >
                            <CheckCircle2 className="w-4 h-4 mr-2" />
                            Pilih Cleaner Ini
                          </Button>
                          <Button 
                            variant="outline" 
                            className="flex-1"
                            onClick={() => {
                              if (user && cleaner) {
                                const chatId = generateChatId(
                                  user.id,
                                  user.email || '',
                                  cleaner.id,
                                  cleaner.email || ''
                                )
                                navigate(`/user/chat/${chatId}${id ? `/${id}` : ''}`)
                              }
                            }}
                          >
                            <MessageCircle className="w-4 h-4 mr-2" />
                            Chat
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Accepted Cleaner (if accepted) */}
            {request.status === 'accepted' && request.acceptedCleaner && (
              <Card>
                <CardContent className="p-6">
                  <h2 className="text-lg font-bold text-gray-900 mb-4">Cleaner yang Diterima</h2>
                  <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-12 h-12 bg-emerald-500 rounded-full flex items-center justify-center text-white font-bold">
                        {request.acceptedCleaner.name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{request.acceptedCleaner.name}</p>
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <span>⭐ {request.acceptedCleaner.rating}</span>
                          <span>•</span>
                          <span>{request.acceptedCleaner.reviews} reviews</span>
                        </div>
                      </div>
                    </div>
                    <Button 
                      variant="outline" 
                      className="w-full"
                      onClick={() => {
                        if (user && request.acceptedCleaner) {
                          const chatId = generateChatId(
                            user.id,
                            user.email || '',
                            request.acceptedCleaner.id || '',
                            request.acceptedCleaner.email || ''
                          )
                          navigate(`/user/chat/${chatId}${id ? `/${id}` : ''}`)
                        }
                      }}
                    >
                      <MessageCircle className="w-4 h-4 mr-2" />
                      Chat dengan Cleaner
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <Card>
              <CardContent className="p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Actions</h3>
                <div className="space-y-3">
                  {request.status === 'completed' && request.paymentStatus === 'paid' && (
                    <Link to={`/user/requests/${request.id}/complaint`} className="block">
                      <Button 
                        variant="outline"
                        className="w-full text-red-600 hover:text-red-700 hover:bg-red-50 border-red-300"
                      >
                        <AlertTriangle className="w-4 h-4 mr-2" />
                        Buat Komplain
                      </Button>
                    </Link>
                  )}
                  {(request.status === 'pending' || request.status === 'accepted' || request.status === 'in-progress') && (
                    <Button
                      onClick={handleCancel}
                      variant="outline"
                      className="w-full text-red-600 hover:text-red-700 hover:bg-red-50"
                    >
                      <X className="w-4 h-4 mr-2" />
                      Batalkan Request
                    </Button>
                  )}
                  <Button 
                    variant="outline" 
                    className="w-full"
                    onClick={handleContactSupport}
                  >
                    <MessageCircle className="w-4 h-4 mr-2" />
                    Hubungi Support
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Request Summary */}
            <Card>
              <CardContent className="p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Ringkasan</h3>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Status</span>
                    <Badge className={getStatusBadge()}>{getStatusLabel()}</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Tanggal</span>
                    <span className="font-medium">{request.date}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Waktu</span>
                    <span className="font-medium">{request.time}</span>
                  </div>
                  <div className="border-t pt-3">
                    <div className="flex justify-between">
                      <span className="font-medium text-gray-900">Budget</span>
                      <span className="text-lg font-bold text-emerald-600">
                        {formatCurrency(parseInt(request.budget) || 0)}
                      </span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Cancel Booking Modal */}
      <CancelBookingModal
        isOpen={showCancelModal}
        onClose={() => setShowCancelModal(false)}
        onConfirm={handleConfirmCancel}
        orderId={request.id}
        title="Batalkan Request"
      />
    </UserLayout>
  )
}

export default RequestDetail
