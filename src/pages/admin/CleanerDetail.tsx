import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import AdminLayout from '../../components/admin/AdminLayout'
import { ArrowLeft, User, Phone, Mail, MapPin, Star, Calendar, Briefcase, CheckCircle2, XCircle, Clock } from 'lucide-react'
import { Button } from '../../components/ui/button'
import { Card, CardContent } from '../../components/ui/card'
import { Badge } from '../../components/ui/badge'
import EditCleanerModal from '../../components/admin/EditCleanerModal'
import { getCleanerById, updateCleanerStatus } from '../../lib/cleanersStorage'
import { useConfirm } from '../../components/shared/useConfirm'
import { useToast } from '../../components/shared/ToastProvider'

const CleanerDetail = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { confirm, ConfirmDialog } = useConfirm()
  const { showSuccess } = useToast()
  const cleanerId = id ? parseInt(id) : 0
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  
  // Get cleaner data from storage
  const cleaner = getCleanerById(cleanerId)
  
  if (!cleaner) {
    return (
      <AdminLayout>
        <div className="space-y-6">
          <Button variant="outline" onClick={() => navigate('/admin/cleaners')} className="flex items-center gap-2">
            <ArrowLeft className="w-4 h-4" />
            Kembali
          </Button>
          <div className="text-center py-12">
            <p className="text-gray-600">Cleaner tidak ditemukan</p>
          </div>
        </div>
      </AdminLayout>
    )
  }

  const getStatusBadge = (status: string) => {
    const styles = {
      'Available': 'bg-gray-900 text-white',
      'Busy': 'bg-gray-200 text-gray-800',
      'Offline': 'bg-red-100 text-red-800',
    }
    return styles[status as keyof typeof styles] || 'bg-gray-100 text-gray-800'
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Available':
        return <CheckCircle2 className="w-5 h-5 text-gray-900" />
      case 'Busy':
        return <Clock className="w-5 h-5 text-gray-600" />
      case 'Offline':
        return <XCircle className="w-5 h-5 text-red-600" />
      default:
        return null
    }
  }

  const renderStars = (rating: number) => {
    const fullStars = Math.floor(rating)
    const hasHalfStar = rating % 1 >= 0.5
    return (
      <div className="flex items-center gap-1">
        {[...Array(5)].map((_, i) => (
          <Star
            key={i}
            className={`w-5 h-5 ${
              i < fullStars
                ? 'fill-amber-400 text-amber-400'
                : i === fullStars && hasHalfStar
                  ? 'fill-amber-400/50 text-amber-400'
                  : 'fill-gray-200 text-gray-200'
            }`}
          />
        ))}
        <span className="ml-2 text-lg font-semibold text-gray-900">{rating}</span>
      </div>
    )
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="outline"
              onClick={() => navigate('/admin/cleaners')}
              className="flex items-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Kembali
            </Button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Cleaner Detail</h1>
              <p className="text-gray-600">Detail lengkap cleaner {cleaner.name}</p>
            </div>
          </div>
          <Badge className={`${getStatusBadge(cleaner.status)} text-sm px-4 py-2 flex items-center gap-2`}>
            {getStatusIcon(cleaner.status)}
            {cleaner.status}
          </Badge>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Cleaner Profile */}
            <Card>
              <CardContent className="p-6">
                <div className="flex items-start gap-6">
                  <div className="w-20 h-20 bg-green-500 rounded-full flex items-center justify-center text-white font-bold text-2xl">
                    {cleaner.avatar}
                  </div>
                  <div className="flex-1">
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">{cleaner.name}</h2>
                    {renderStars(cleaner.rating)}
                    <p className="text-sm text-gray-600 mt-2">ID: {cleaner.id}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Contact Information */}
            <Card>
              <CardContent className="p-6">
                <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <User className="w-5 h-5" />
                  Informasi Kontak
                </h2>
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-gray-400" />
                    <a href={`tel:${cleaner.phone}`} className="text-sm text-blue-600 hover:underline">
                      {cleaner.phone}
                    </a>
                  </div>
                  {cleaner.email && (
                    <div className="flex items-center gap-2">
                      <Mail className="w-4 h-4 text-gray-400" />
                      <a href={`mailto:${cleaner.email}`} className="text-sm text-blue-600 hover:underline">
                        {cleaner.email}
                      </a>
                    </div>
                  )}
                  {cleaner.address && (
                    <div className="flex items-start gap-2 pt-2 border-t">
                      <MapPin className="w-4 h-4 text-gray-400 mt-1" />
                      <p className="text-sm text-gray-700">{cleaner.address}</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Statistics */}
            <Card>
              <CardContent className="p-6">
                <h2 className="text-lg font-bold text-gray-900 mb-4">Statistik</h2>
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-blue-50 rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <Briefcase className="w-5 h-5 text-blue-600" />
                      <p className="text-sm text-gray-600">Total Jobs</p>
                    </div>
                    <p className="text-2xl font-bold text-gray-900">{cleaner.totalJobs}</p>
                    <p className="text-xs text-gray-500 mt-1">jobs completed</p>
                  </div>
                  <div className="p-4 bg-amber-50 rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <Star className="w-5 h-5 text-amber-600" />
                      <p className="text-sm text-gray-600">Rating</p>
                    </div>
                    <p className="text-2xl font-bold text-gray-900">{cleaner.rating}</p>
                    <p className="text-xs text-gray-500 mt-1">out of 5.0</p>
                  </div>
                </div>
                {cleaner.joinDate && (
                  <div className="mt-4 pt-4 border-t">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-gray-400" />
                      <p className="text-sm text-gray-600">
                        Bergabung: {new Date(cleaner.joinDate).toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' })}
                      </p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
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
                    Edit Cleaner
                  </Button>
                  {cleaner.status === 'Available' && (
                    <Button 
                      className="w-full bg-gray-600 hover:bg-gray-700 text-white"
                      onClick={async () => {
                        const confirmed = await confirm({
                          title: 'Set Status to Busy',
                          message: 'Set cleaner status to Busy?',
                          confirmText: 'Ya',
                          cancelText: 'Batal',
                          type: 'info',
                        })
                        if (confirmed) {
                          updateCleanerStatus(cleaner.id, 'Busy')
                          window.dispatchEvent(new Event('cleanersUpdated'))
                          showSuccess('Status cleaner berhasil diubah')
                          window.location.reload() // Simple refresh for now
                        }
                      }}
                    >
                      Set to Busy
                    </Button>
                  )}
                  {cleaner.status === 'Busy' && (
                    <Button 
                      className="w-full bg-green-600 hover:bg-green-700 text-white"
                      onClick={async () => {
                        const confirmed = await confirm({
                          title: 'Set Status to Available',
                          message: 'Set cleaner status to Available?',
                          confirmText: 'Ya',
                          cancelText: 'Batal',
                          type: 'info',
                        })
                        if (confirmed) {
                          updateCleanerStatus(cleaner.id, 'Available')
                          window.dispatchEvent(new Event('cleanersUpdated'))
                          showSuccess('Status cleaner berhasil diubah')
                          window.location.reload()
                        }
                      }}
                    >
                      Set to Available
                    </Button>
                  )}
                  {cleaner.status !== 'Offline' && (
                    <Button 
                      className="w-full bg-red-600 hover:bg-red-700 text-white"
                      onClick={async () => {
                        const confirmed = await confirm({
                          title: 'Set Status to Offline',
                          message: 'Set cleaner status to Offline?',
                          confirmText: 'Ya',
                          cancelText: 'Batal',
                          type: 'warning',
                        })
                        if (confirmed) {
                          updateCleanerStatus(cleaner.id, 'Offline')
                          window.dispatchEvent(new Event('cleanersUpdated'))
                          showSuccess('Status cleaner berhasil diubah')
                          window.location.reload()
                        }
                      }}
                    >
                      Set to Offline
                    </Button>
                  )}
                  {cleaner.status === 'Offline' && (
                    <Button 
                      className="w-full bg-green-600 hover:bg-green-700 text-white"
                      onClick={async () => {
                        const confirmed = await confirm({
                          title: 'Set Status to Available',
                          message: 'Set cleaner status to Available?',
                          confirmText: 'Ya',
                          cancelText: 'Batal',
                          type: 'info',
                        })
                        if (confirmed) {
                          updateCleanerStatus(cleaner.id, 'Available')
                          window.dispatchEvent(new Event('cleanersUpdated'))
                          showSuccess('Status cleaner berhasil diubah')
                          window.location.reload()
                        }
                      }}
                    >
                      Set to Available
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Edit Cleaner Modal */}
      {isEditModalOpen && cleaner && (
        <EditCleanerModal
          cleaner={cleaner}
          onClose={() => setIsEditModalOpen(false)}
          onSave={() => {
            // Update will be handled by EditCleanerModal
            setIsEditModalOpen(false)
            window.location.reload()
          }}
        />
      )}

      {ConfirmDialog}
    </AdminLayout>
  )
}

export default CleanerDetail
