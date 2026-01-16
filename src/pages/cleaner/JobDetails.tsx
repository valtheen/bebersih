import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import CleanerLayout from '../../components/cleaner/CleanerLayout'
import { Card, CardContent } from '../../components/ui/card'
import { Button } from '../../components/ui/button'
import { Badge } from '../../components/ui/badge'
import { User, Calendar, MapPin, DollarSign, MessageCircle, Navigation, CheckCircle2, Upload } from 'lucide-react'
import ImageCarousel from '../../components/shared/ImageCarousel'
import { getRequestById, updateRequest, completeRequest } from '../../lib/requestsStorage'
import { useAuth } from '../../components/shared/AuthContext'
import { addNotification } from '../../lib/notificationsStorage'
import { formatCurrency } from '../../lib/settingsStorage'
import { useConfirm } from '../../components/shared/useConfirm'
import { useToast } from '../../components/shared/ToastProvider'
import { generateChatId } from '../../lib/chatStorage'

const JobDetails = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { showSuccess, showError } = useToast()
  const { confirm, ConfirmDialog } = useConfirm()
  const [job, setJob] = useState<any>(null)
  const [isCompleting, setIsCompleting] = useState(false)

  useEffect(() => {
    if (id) {
      const request = getRequestById(id)
      if (request) {
        setJob({
          id: request.id,
          service: `${request.serviceType} Cleaning`,
          customer: {
            id: request.userId,
            name: request.userName,
            email: request.userEmail,
          },
          date: request.date,
          time: request.time,
          address: request.address,
          coordinates: request.coordinates,
          amount: formatCurrency(parseInt(request.budget) || 0),
          status: request.status,
          instructions: request.notes,
          paymentStatus: request.paymentStatus,
          images: request.images || [],
        })
      }
    }
  }, [id])

  // Listen for updates
  useEffect(() => {
    const handleUpdate = () => {
      if (id) {
        const request = getRequestById(id)
        if (request) {
          setJob({
            id: request.id,
            service: `${request.serviceType} Cleaning`,
            customer: {
              id: request.userId,
              name: request.userName,
              email: request.userEmail,
            },
            date: request.date,
            time: request.time,
            address: request.address,
            coordinates: request.coordinates,
            amount: formatCurrency(parseInt(request.budget) || 0),
            status: request.status,
            instructions: request.notes,
            paymentStatus: request.paymentStatus,
            images: request.images || [],
          })
        }
      }
    }
    window.addEventListener('requestsUpdated', handleUpdate)
    window.addEventListener('storage', handleUpdate)
    return () => {
      window.removeEventListener('requestsUpdated', handleUpdate)
      window.removeEventListener('storage', handleUpdate)
    }
  }, [id])

  const handleStartJob = async () => {
    const confirmed = await confirm({
      title: 'Mulai Job',
      message: 'Mulai job ini? Status akan berubah menjadi "Sedang Dikerjakan".',
      confirmText: 'Ya, Mulai',
      cancelText: 'Batal',
      type: 'info',
    })

    if (!confirmed || !id) return

    updateRequest(id, { status: 'in-progress' })
    
    // Create notification for user
    addNotification({
      type: 'order',
      title: 'Pembersihan Dimulai',
      message: `Cleaner telah memulai pembersihan ${job?.service}`,
      link: `/user/requests/${id}`,
      role: 'user',
    })

    // Create notification for cleaner
    addNotification({
      type: 'order',
      title: 'Job Dimulai',
      message: `Anda telah memulai pembersihan ${job?.service}`,
      link: `/cleaner/jobs/${id}`,
      role: 'cleaner',
    })

    showSuccess('Job dimulai!')
  }

  const handleCompleteJob = async () => {
    if (!id) return
    
    const confirmed = await confirm({
      title: 'Selesaikan Job',
      message: 'Selesaikan job ini? Pembayaran akan otomatis diproses dari wallet user ke wallet Anda.',
      confirmText: 'Ya, Selesaikan',
      cancelText: 'Batal',
      type: 'info',
    })

    if (!confirmed) return

    setIsCompleting(true)
    
    try {
      const result = completeRequest(id)
      
      if (result.success) {
        // Create notification for user
        addNotification({
          type: 'payment',
          title: 'Pembayaran Diproses',
          message: `Pembayaran sebesar ${job?.amount} telah diproses untuk pembersihan ${job?.service}`,
          link: `/user/requests/${id}`,
          role: 'user',
        })

        // Create notification for cleaner
        addNotification({
          type: 'payment',
          title: 'Pembayaran Diterima',
          message: `Pembayaran sebesar ${job?.amount} telah masuk ke wallet Anda`,
          link: `/cleaner/earnings`,
          role: 'cleaner',
        })

        showSuccess('Job selesai! Pembayaran telah otomatis diproses.')
        navigate('/cleaner/jobs')
      } else {
        showError(`Error: ${result.error || 'Gagal memproses pembayaran'}`)
      }
    } catch (error: any) {
      console.error('Error completing job:', error)
      showError(`Error: ${error.message || 'Gagal menyelesaikan job'}`)
    } finally {
      setIsCompleting(false)
    }
  }

  if (!job) {
    return (
      <CleanerLayout>
        <div className="text-center py-12">
          <p className="text-gray-500">Job tidak ditemukan</p>
        </div>
      </CleanerLayout>
    )
  }

  return (
    <CleanerLayout>
      {ConfirmDialog}
      <div className="space-y-6">
        <div>
          <Link to="/cleaner/jobs" className="text-emerald-600 hover:text-emerald-700 text-sm mb-2 inline-block">
            ← Kembali ke My Jobs
          </Link>
          <h1 className="text-2xl font-bold text-gray-900">Detail Job</h1>
          <p className="text-gray-600">Job ID: {job.id}</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Job Images */}
            {job.images && job.images.length > 0 && (
              <Card>
                <CardContent className="p-6">
                  <h2 className="text-lg font-bold text-gray-900 mb-4">Foto Rumah/Tempat yang Akan Dibersihkan</h2>
                  <ImageCarousel images={job.images} />
                </CardContent>
              </Card>
            )}

            {/* Job Info */}
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-bold text-gray-900">{job.service}</h2>
                  <Badge className={
                    job.status === 'accepted' ? 'bg-blue-100 text-blue-800' :
                    job.status === 'in-progress' ? 'bg-amber-100 text-amber-800' :
                    job.status === 'completed' ? 'bg-green-100 text-green-800' :
                    'bg-gray-100 text-gray-800'
                  }>
                    {job.status === 'accepted' ? 'Diterima' :
                     job.status === 'in-progress' ? 'Sedang Dikerjakan' :
                     job.status === 'completed' ? 'Selesai' :
                     job.status}
                  </Badge>
                </div>
                <div className="space-y-4">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center flex-shrink-0">
                      <User className="w-6 h-6 text-emerald-600" />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-gray-900 mb-1">Customer</p>
                      <p className="text-gray-600">{job.customer.name}</p>
                      {job.customer.email && (
                        <p className="text-sm text-gray-500">{job.customer.email}</p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center flex-shrink-0">
                      <Calendar className="w-6 h-6 text-blue-600" />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-gray-900 mb-1">Tanggal & Waktu</p>
                      <p className="text-gray-600">{job.date} pukul {job.time}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center flex-shrink-0">
                      <MapPin className="w-6 h-6 text-purple-600" />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-gray-900 mb-1">Alamat</p>
                      <p className="text-gray-600">{job.address}</p>
                      {job.coordinates && (
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="mt-2"
                          onClick={() => {
                            window.open(
                              `https://www.google.com/maps/dir/?api=1&destination=${job.coordinates.lat},${job.coordinates.lng}`,
                              '_blank'
                            )
                          }}
                        >
                          <Navigation className="w-4 h-4 mr-2" />
                          Buka di Maps
                        </Button>
                      )}
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center flex-shrink-0">
                      <DollarSign className="w-6 h-6 text-amber-600" />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-gray-900 mb-1">Pembayaran</p>
                      <p className="text-2xl font-bold text-emerald-600">{job.amount}</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Special Instructions */}
            <Card>
              <CardContent className="p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Instruksi Khusus</h3>
                <p className="text-gray-700">{job.instructions}</p>
              </CardContent>
            </Card>

            {/* Actions */}
            <Card>
              <CardContent className="p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Actions</h3>
                <div className="space-y-3">
                  {job.status === 'accepted' && (
                    <Button
                      onClick={handleStartJob}
                      className="w-full bg-emerald-600 hover:bg-emerald-700 text-white"
                    >
                      <CheckCircle2 className="w-5 h-5 mr-2" />
                      Mulai Job
                    </Button>
                  )}
                  {job.status === 'in-progress' && (
                    <Button
                      onClick={handleCompleteJob}
                      disabled={isCompleting}
                      className="w-full bg-emerald-600 hover:bg-emerald-700 text-white"
                    >
                      {isCompleting ? (
                        <>
                          <Upload className="w-5 h-5 mr-2 animate-spin" />
                          Memproses...
                        </>
                      ) : (
                        <>
                          <Upload className="w-5 h-5 mr-2" />
                          Selesaikan Job (Auto Payment)
                        </>
                      )}
                    </Button>
                  )}
                  {job.status === 'completed' && job.paymentStatus === 'paid' && (
                    <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                      <p className="text-sm text-green-800 font-medium">
                        ✓ Job selesai dan pembayaran telah diproses
                      </p>
                    </div>
                  )}
                  <Button 
                    variant="outline" 
                    className="w-full"
                    disabled={!user || !job?.customer?.id || !job?.customer?.email}
                    onClick={() => {
                      if (user && job?.customer?.id && job?.customer?.email) {
                        const chatId = generateChatId(
                          user.id,
                          user.email || '',
                          job.customer.id,
                          job.customer.email
                        )
                        navigate(`/cleaner/chat/${chatId}${id ? `/${id}` : ''}`)
                      }
                    }}
                  >
                    <MessageCircle className="w-5 h-5 mr-2" />
                    Chat Customer
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Quick Info */}
            <Card>
              <CardContent className="p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Quick Info</h3>
                <div className="space-y-3 text-sm">
                  <div>
                    <p className="text-gray-600">Durasi Estimasi</p>
                    <p className="font-medium text-gray-900">2-3 jam</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Jarak</p>
                    <p className="font-medium text-gray-900">2.5 km</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Status</p>
                    <Badge className="bg-blue-100 text-blue-800">Accepted</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </CleanerLayout>
  )
}

export default JobDetails
