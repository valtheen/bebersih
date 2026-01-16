import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import AdminLayout from '../../components/admin/AdminLayout'
import { ArrowLeft, Package, DollarSign, Clock, Tag, CheckCircle2, XCircle } from 'lucide-react'
import { Button } from '../../components/ui/button'
import { Card, CardContent } from '../../components/ui/card'
import { Badge } from '../../components/ui/badge'
import EditServiceModal from '../../components/admin/EditServiceModal'
import { getServiceById, updateServiceStatus } from '../../lib/servicesStorage'
import { formatCurrency } from '../../lib/settingsStorage'
import { useConfirm } from '../../components/shared/useConfirm'
import { useToast } from '../../components/shared/ToastProvider'

const ServiceDetail = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { confirm, ConfirmDialog } = useConfirm()
  const { showSuccess } = useToast()
  const serviceId = id ? parseInt(id) : 0
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  
  // Get service data from storage
  const service = getServiceById(serviceId)
  
  if (!service) {
    return (
      <AdminLayout>
        <div className="space-y-6">
          <Button variant="outline" onClick={() => navigate('/admin/services')} className="flex items-center gap-2">
            <ArrowLeft className="w-4 h-4" />
            Kembali
          </Button>
          <div className="text-center py-12">
            <p className="text-gray-600">Service tidak ditemukan</p>
          </div>
        </div>
      </AdminLayout>
    )
  }

  const getCategoryColor = (category: string) => {
    const colors = {
      'Home': 'bg-blue-100 text-blue-800',
      'Commercial': 'bg-purple-100 text-purple-800',
      'Vehicle': 'bg-emerald-100 text-emerald-800',
      'Specialty': 'bg-amber-100 text-amber-800',
    }
    return colors[category as keyof typeof colors] || 'bg-gray-100 text-gray-800'
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="outline"
              onClick={() => navigate('/admin/services')}
              className="flex items-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Kembali
            </Button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Service Detail</h1>
              <p className="text-gray-600">Detail lengkap service {service.name}</p>
            </div>
          </div>
          <Badge className={`${service.status ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'} text-sm px-4 py-2 flex items-center gap-2`}>
            {service.status ? (
              <>
                <CheckCircle2 className="w-4 h-4" />
                Active
              </>
            ) : (
              <>
                <XCircle className="w-4 h-4" />
                Inactive
              </>
            )}
          </Badge>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Service Information */}
            <Card>
              <CardContent className="p-6">
                <h2 className="text-lg font-bold text-gray-900 mb-4">Informasi Service</h2>
                <div className="space-y-4">
                  <div className="flex items-start gap-4">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <Package className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Nama Service</p>
                      <p className="font-medium text-gray-900 text-lg">{service.name}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <div className="p-2 bg-purple-100 rounded-lg">
                      <Tag className="w-5 h-5 text-purple-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Kategori</p>
                      <Badge className={getCategoryColor(service.category)}>
                        {service.category}
                      </Badge>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <div className="p-2 bg-emerald-100 rounded-lg">
                      <DollarSign className="w-5 h-5 text-emerald-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Harga</p>
                      <p className="font-bold text-emerald-600 text-xl">{formatCurrency(service.priceNumber)}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <div className="p-2 bg-amber-100 rounded-lg">
                      <Clock className="w-5 h-5 text-amber-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Durasi</p>
                      <p className="font-medium text-gray-900">{service.duration}</p>
                    </div>
                  </div>
                  {service.description && (
                    <div className="pt-4 border-t">
                      <p className="text-sm text-gray-600 mb-2">Deskripsi</p>
                      <p className="text-sm text-gray-900 bg-gray-50 p-3 rounded-lg">{service.description}</p>
                    </div>
                  )}
                </div>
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
                    Edit Service
                  </Button>
                  {service.status ? (
                    <Button 
                      className="w-full bg-gray-600 hover:bg-gray-700 text-white"
                      onClick={async () => {
                        const confirmed = await confirm({
                          title: 'Deactivate Service',
                          message: 'Deactivate this service? It will not be visible to users.',
                          confirmText: 'Ya, Deactivate',
                          cancelText: 'Batal',
                          type: 'warning',
                        })
                        if (confirmed) {
                          updateServiceStatus(service.id, false)
                          window.dispatchEvent(new Event('servicesUpdated'))
                          showSuccess('Service berhasil dinonaktifkan')
                          window.location.reload()
                        }
                      }}
                    >
                      Deactivate Service
                    </Button>
                  ) : (
                    <Button 
                      className="w-full bg-green-600 hover:bg-green-700 text-white"
                      onClick={async () => {
                        const confirmed = await confirm({
                          title: 'Activate Service',
                          message: 'Activate this service? It will be visible to users.',
                          confirmText: 'Ya, Activate',
                          cancelText: 'Batal',
                          type: 'info',
                        })
                        if (confirmed) {
                          updateServiceStatus(service.id, true)
                          window.dispatchEvent(new Event('servicesUpdated'))
                          showSuccess('Service berhasil diaktifkan')
                          window.location.reload()
                        }
                      }}
                    >
                      Activate Service
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Edit Service Modal */}
      {isEditModalOpen && service && (
        <EditServiceModal
          service={service}
          onClose={() => setIsEditModalOpen(false)}
          onSave={() => {
            setIsEditModalOpen(false)
            window.location.reload()
          }}
        />
      )}

      {ConfirmDialog}
    </AdminLayout>
  )
}

export default ServiceDetail
