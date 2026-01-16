import { useState, useEffect } from 'react'
import AdminLayout from '../../components/admin/AdminLayout'
import { Card, CardContent } from '../../components/ui/card'
import { Button } from '../../components/ui/button'
import { Badge } from '../../components/ui/badge'
import { AlertTriangle, Eye, CheckCircle2, X, Search } from 'lucide-react'
import { Link } from 'react-router-dom'
import {
  getComplaints,
  getPendingComplaints,
  updateComplaintStatus,
  Complaint,
} from '../../lib/complaintsStorage'
import { refundPayment } from '../../lib/walletStorage'
import { formatCurrency } from '../../lib/settingsStorage'
import { addNotification } from '../../lib/notificationsStorage'
import { useToast } from '../../components/shared/ToastProvider'
import { useConfirm } from '../../components/shared/useConfirm'

const ComplaintsManagement = () => {
  const { showSuccess, showError } = useToast()
  const { confirm, ConfirmDialog } = useConfirm()
  const [activeTab, setActiveTab] = useState('pending')
  const [searchQuery, setSearchQuery] = useState('')
  const [complaints, setComplaints] = useState<Complaint[]>([])
  const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(null)
  const [showReviewModal, setShowReviewModal] = useState(false)
  const [reviewNotes, setReviewNotes] = useState('')
  const [refundAmount, setRefundAmount] = useState('')

  useEffect(() => {
    loadComplaints()
    
    const handleUpdate = () => {
      loadComplaints()
    }
    window.addEventListener('complaintsUpdated', handleUpdate)
    window.addEventListener('storage', handleUpdate)

    return () => {
      window.removeEventListener('complaintsUpdated', handleUpdate)
      window.removeEventListener('storage', handleUpdate)
    }
  }, [])

  const loadComplaints = () => {
    const allComplaints = getComplaints()
    setComplaints(allComplaints)
  }

  const getFilteredComplaints = () => {
    let filtered = complaints

    if (activeTab === 'pending') {
      filtered = getPendingComplaints()
    } else if (activeTab !== 'all') {
      filtered = complaints.filter(comp => comp.status === activeTab)
    }

    if (searchQuery) {
      filtered = filtered.filter(
        comp =>
          comp.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
          comp.userName.toLowerCase().includes(searchQuery.toLowerCase()) ||
          comp.cleanerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
          comp.description.toLowerCase().includes(searchQuery.toLowerCase())
      )
    }

    return filtered
  }

  const getStatusBadge = (status: Complaint['status']) => {
    const styles = {
      pending: 'bg-amber-100 text-amber-800',
      reviewing: 'bg-blue-100 text-blue-800',
      approved: 'bg-green-100 text-green-800',
      rejected: 'bg-red-100 text-red-800',
      resolved: 'bg-gray-100 text-gray-800',
    }
    return styles[status] || 'bg-gray-100 text-gray-800'
  }

  const getStatusLabel = (status: Complaint['status']) => {
    const labels = {
      pending: 'Pending',
      reviewing: 'Sedang Ditinjau',
      approved: 'Disetujui',
      rejected: 'Ditolak',
      resolved: 'Selesai',
    }
    return labels[status] || status
  }

  const getTypeLabel = (type: Complaint['type']) => {
    const labels = {
      missing_item: 'Barang Hilang',
      not_clean: 'Kurang Bersih',
      damage: 'Kerusakan Barang',
      other: 'Lainnya',
    }
    return labels[type] || type
  }

  const handleReview = (complaint: Complaint) => {
    setSelectedComplaint(complaint)
    setReviewNotes('')
    setRefundAmount(complaint.refundAmount?.toString() || '')
    setShowReviewModal(true)
  }

  const handleApprove = () => {
    if (!selectedComplaint) return

    const amount = parseInt(refundAmount.replace(/\D/g, '')) || 0
    if (amount <= 0) {
      showError('Masukkan jumlah refund yang valid')
      return
    }

    try {
      // Process refund
      refundPayment(
        selectedComplaint.userId,
        selectedComplaint.cleanerId,
        amount,
        selectedComplaint.orderId,
        selectedComplaint.description
      )

      // Update complaint status
      updateComplaintStatus(
        selectedComplaint.id,
        'approved',
        reviewNotes || 'Komplain disetujui dan refund telah diproses',
        amount
      )

      // Create notification for user
      addNotification({
        type: 'payment',
        title: 'Refund Diproses',
        message: `Refund sebesar ${formatCurrency(amount)} telah dikembalikan ke wallet Anda untuk komplain ${selectedComplaint.id}`,
        link: `/user/wallet`,
        role: 'user',
      })

      // Create notification for cleaner
      addNotification({
        type: 'payment',
        title: 'Komplain Disetujui',
        message: `Komplain ${selectedComplaint.id} telah disetujui. Jumlah ${formatCurrency(amount)} telah didebit dari wallet Anda.`,
        link: `/cleaner/wallet`,
        role: 'cleaner',
      })

      showSuccess('Komplain disetujui dan refund telah diproses!')
      setShowReviewModal(false)
      loadComplaints()
    } catch (error: any) {
      showError(`Error: ${error.message || 'Gagal memproses refund'}`)
    }
  }

  const handleReject = async () => {
    if (!selectedComplaint) return

    const confirmed = await confirm({
      title: 'Tolak Komplain',
      message: 'Tolak komplain ini? User akan diberitahu bahwa komplain ditolak.',
      confirmText: 'Ya, Tolak',
      cancelText: 'Batal',
      type: 'warning',
    })
    if (confirmed) {
      updateComplaintStatus(
        selectedComplaint.id,
        'rejected',
        reviewNotes || 'Komplain ditolak setelah ditinjau'
      )

      // Create notification for user
      addNotification({
        type: 'order',
        title: 'Komplain Ditolak',
        message: `Komplain ${selectedComplaint.id} telah ditolak. ${reviewNotes || 'Silakan hubungi support untuk informasi lebih lanjut.'}`,
        link: `/user/requests/${selectedComplaint.requestId}`,
        role: 'user',
      })

      showSuccess('Komplain ditolak')
      setShowReviewModal(false)
      loadComplaints()
    }
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Complaints Management</h1>
          <p className="text-gray-600">Tinjau dan kelola komplain dari user</p>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Cari komplain..."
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
            { id: 'reviewing', label: 'Sedang Ditinjau' },
            { id: 'approved', label: 'Disetujui' },
            { id: 'rejected', label: 'Ditolak' },
            { id: 'resolved', label: 'Selesai' },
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

        {/* Complaints List */}
        <div className="space-y-4">
          {getFilteredComplaints().map((complaint) => (
            <Card key={complaint.id} className="hover:shadow-md transition">
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <AlertTriangle className="w-5 h-5 text-red-600" />
                      <h3 className="font-bold text-gray-900">Komplain #{complaint.id}</h3>
                      <Badge className={getStatusBadge(complaint.status)}>
                        {getStatusLabel(complaint.status)}
                      </Badge>
                      <Badge className="bg-gray-100 text-gray-800">
                        {getTypeLabel(complaint.type)}
                      </Badge>
                    </div>
                    <div className="space-y-1 text-sm text-gray-600">
                      <p>
                        <strong>User:</strong> {complaint.userName}
                      </p>
                      <p>
                        <strong>Cleaner:</strong> {complaint.cleanerName}
                      </p>
                      <p>
                        <strong>Request ID:</strong> {complaint.requestId}
                      </p>
                      <p className="mt-2 text-gray-700">{complaint.description}</p>
                      {complaint.adminNotes && (
                        <p className="mt-2 text-amber-700">
                          <strong>Admin Notes:</strong> {complaint.adminNotes}
                        </p>
                      )}
                      {complaint.refundAmount && (
                        <p className="mt-2 text-green-700 font-medium">
                          <strong>Refund:</strong> {formatCurrency(complaint.refundAmount)}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="text-right text-sm text-gray-500">
                    <p>{new Date(complaint.createdAt).toLocaleDateString('id-ID')}</p>
                  </div>
                </div>

                {(complaint.status === 'pending' || complaint.status === 'reviewing') && (
                  <div className="flex gap-2 pt-4 border-t">
                    <Button
                      onClick={() => handleReview(complaint)}
                      className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white"
                    >
                      <Eye className="w-4 h-4 mr-2" />
                      Tinjau Komplain
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}

          {getFilteredComplaints().length === 0 && (
            <div className="text-center py-12">
              <AlertTriangle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">Tidak ada komplain ditemukan</p>
            </div>
          )}
        </div>
      </div>

      {/* Review Modal */}
      {showReviewModal && selectedComplaint && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-900">Tinjau Komplain</h2>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <p className="text-sm text-gray-600 mb-1">Komplain ID</p>
                <p className="font-medium">{selectedComplaint.id}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">Jenis Komplain</p>
                <p className="font-medium">{getTypeLabel(selectedComplaint.type)}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">Deskripsi</p>
                <p className="text-gray-900 bg-gray-50 p-3 rounded-lg">
                  {selectedComplaint.description}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Catatan Admin
                </label>
                <textarea
                  value={reviewNotes}
                  onChange={(e) => setReviewNotes(e.target.value)}
                  placeholder="Tambahkan catatan untuk user atau cleaner..."
                  rows={3}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Jumlah Refund (jika disetujui)
                </label>
                <input
                  type="text"
                  value={refundAmount}
                  onChange={(e) => {
                    const value = e.target.value.replace(/\D/g, '')
                    setRefundAmount(value)
                  }}
                  placeholder="Masukkan jumlah refund"
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
                {refundAmount && (
                  <p className="text-sm text-gray-600 mt-2">
                    {formatCurrency(parseInt(refundAmount) || 0)}
                  </p>
                )}
              </div>
              <div className="flex gap-3 pt-4 border-t">
                <Button
                  variant="outline"
                  onClick={() => setShowReviewModal(false)}
                  className="flex-1"
                >
                  Batal
                </Button>
                <Button
                  onClick={handleReject}
                  className="flex-1 bg-red-600 hover:bg-red-700 text-white"
                >
                  <X className="w-4 h-4 mr-2" />
                  Tolak
                </Button>
                <Button
                  onClick={handleApprove}
                  className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white"
                >
                  <CheckCircle2 className="w-4 h-4 mr-2" />
                  Setujui & Refund
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {ConfirmDialog}
    </AdminLayout>
  )
}

export default ComplaintsManagement
