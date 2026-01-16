import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import UserLayout from '../../components/user/UserLayout'
import { Card, CardContent } from '../../components/ui/card'
import { Button } from '../../components/ui/button'
import { Badge } from '../../components/ui/badge'
import { AlertTriangle, FileText, ArrowLeft } from 'lucide-react'
import { useAuth } from '../../components/shared/AuthContext'
import { getRequestById } from '../../lib/requestsStorage'
import { addComplaint } from '../../lib/complaintsStorage'
import { addNotification } from '../../lib/notificationsStorage'
import { formatCurrency } from '../../lib/settingsStorage'
import { useToast } from '../../components/shared/ToastProvider'
import { useConfirm } from '../../components/shared/useConfirm'

const ComplaintPage = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { showSuccess, showError } = useToast()
  const { confirm, ConfirmDialog } = useConfirm()
  const [request, setRequest] = useState<any>(null)
  const [formData, setFormData] = useState({
    type: 'not_clean' as 'missing_item' | 'not_clean' | 'damage' | 'other',
    description: '',
  })

  useEffect(() => {
    if (id && user) {
      const requestData = getRequestById(id)
      if (requestData) {
        // Only allow complaint if request is completed
        if (requestData.status !== 'completed') {
          showError('Anda hanya bisa membuat komplain untuk request yang sudah selesai')
          setTimeout(() => navigate(`/user/requests/${id}`), 2000)
          return
        }

        setRequest({
          id: requestData.id,
          serviceType: requestData.serviceType,
          cleanerName: requestData.acceptedCleanerName,
          cleanerId: requestData.acceptedCleanerId,
          budget: requestData.budget,
        })
      }
    }
  }, [id, user, navigate])

  const handleSubmit = async () => {
    if (!formData.description.trim()) {
      showError('Harap isi deskripsi komplain')
      return
    }

    if (!request || !user) {
      return
    }

    const confirmed = await confirm({
      title: 'Kirim Komplain',
      message: 'Kirim komplain? Admin akan meninjau komplain Anda dan memproses refund jika diperlukan.',
      confirmText: 'Ya, Kirim',
      cancelText: 'Batal',
      type: 'info',
    })

    if (confirmed) {
      addComplaint({
        orderId: request.id,
        requestId: request.id,
        userId: user.id,
        userName: user.name || 'User',
        cleanerId: request.cleanerId || '',
        cleanerName: request.cleanerName || 'Cleaner',
        type: formData.type,
        description: formData.description,
      })

      // Create notification for admin
      addNotification({
        type: 'order',
        title: 'Komplain Baru',
        message: `Komplain baru dari ${user.name} untuk request ${request.id}`,
        link: `/admin/complaints`,
        role: 'admin',
      })

      // Create notification for user
      addNotification({
        type: 'order',
        title: 'Komplain Terkirim',
        message: `Komplain Anda telah dikirim. Admin akan meninjau dalam 1x24 jam.`,
        link: `/user/complaints`,
        role: 'user',
      })

      showSuccess('Komplain berhasil dikirim! Admin akan meninjau komplain Anda.')
      navigate(`/user/requests/${id}`)
    }
  }

  if (!request) {
    return (
      <UserLayout>
        <div className="text-center py-12">
          <p className="text-gray-500">Memuat data...</p>
        </div>
      </UserLayout>
    )
  }

  const complaintTypes = [
    { value: 'missing_item', label: 'Barang Hilang' },
    { value: 'not_clean', label: 'Kurang Bersih' },
    { value: 'damage', label: 'Kerusakan Barang' },
    { value: 'other', label: 'Lainnya' },
  ]

  return (
    <UserLayout>
      {ConfirmDialog}
      <div className="space-y-6">
        <div>
          <button
            onClick={() => navigate(`/user/requests/${id}`)}
            className="text-emerald-600 hover:text-emerald-700 text-sm mb-2 inline-flex items-center gap-1"
          >
            <ArrowLeft className="w-4 h-4" />
            Kembali ke Detail Request
          </button>
          <h1 className="text-2xl font-bold text-gray-900">Buat Komplain</h1>
          <p className="text-gray-600">Laporkan masalah dengan layanan pembersihan</p>
        </div>

        {/* Request Info */}
        <Card>
          <CardContent className="p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Informasi Request</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Request ID</span>
                <span className="font-medium">{request.id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Layanan</span>
                <span className="font-medium">{request.serviceType} Cleaning</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Cleaner</span>
                <span className="font-medium">{request.cleanerName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Jumlah Pembayaran</span>
                <span className="font-medium">{formatCurrency(parseInt(request.budget) || 0)}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Complaint Form */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                <AlertTriangle className="w-6 h-6 text-red-600" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-900">Detail Komplain</h3>
                <p className="text-sm text-gray-600">Jelaskan masalah yang Anda alami</p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Jenis Komplain
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {complaintTypes.map((type) => (
                    <button
                      key={type.value}
                      onClick={() => setFormData({ ...formData, type: type.value as any })}
                      className={`p-3 rounded-lg border-2 text-left transition ${
                        formData.type === type.value
                          ? 'border-red-500 bg-red-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <p className="font-medium text-gray-900">{type.label}</p>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Deskripsi Komplain <span className="text-red-500">*</span>
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Jelaskan secara detail masalah yang Anda alami. Contoh: Barang X hilang, area dapur tidak dibersihkan dengan baik, dll."
                  rows={6}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500"
                />
                <p className="text-xs text-gray-500 mt-2">
                  Semakin detail deskripsi Anda, semakin mudah admin meninjau komplain
                </p>
              </div>

              <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                <p className="text-sm text-amber-800">
                  <strong>Catatan:</strong> Admin akan meninjau komplain Anda dalam 1x24 jam. 
                  Jika komplain disetujui, refund akan dikembalikan ke wallet Anda dan cleaner akan ditindaklanjuti.
                </p>
              </div>

              <div className="flex gap-3">
                <Button
                  variant="outline"
                  onClick={() => navigate(`/user/requests/${id}`)}
                  className="flex-1"
                >
                  Batal
                </Button>
                <Button
                  onClick={handleSubmit}
                  className="flex-1 bg-red-600 hover:bg-red-700 text-white"
                >
                  <FileText className="w-5 h-5 mr-2" />
                  Kirim Komplain
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </UserLayout>
  )
}

export default ComplaintPage
