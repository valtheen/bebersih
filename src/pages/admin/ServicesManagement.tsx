import AdminLayout from '../../components/admin/AdminLayout'
import { Search, Plus, Clock, Eye, Edit, Trash2 } from 'lucide-react'
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { getServices, updateServiceStatus, deleteService, setServices } from '../../lib/servicesStorage'
import { formatCurrency } from '../../lib/settingsStorage'
import AddServiceModal from '../../components/admin/AddServiceModal'
import EditServiceModal from '../../components/admin/EditServiceModal'
import { addNotification } from '../../lib/notificationsStorage'
import { useToast } from '../../components/shared/ToastProvider'
import { useConfirm } from '../../components/shared/useConfirm'

const ServicesManagement = () => {
  const navigate = useNavigate()
  const { showSuccess } = useToast()
  const { confirm, ConfirmDialog } = useConfirm()
  const [categoryFilter, setCategoryFilter] = useState('All Categories')
  const [searchQuery, setSearchQuery] = useState('')
  const [services, setServicesState] = useState(getServices())
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [editingService, setEditingService] = useState<any>(null)

  // Listen for storage changes
  useEffect(() => {
    const handleStorageChange = () => {
      setServicesState(getServices())
    }

    window.addEventListener('storage', handleStorageChange)
    window.addEventListener('servicesUpdated', handleStorageChange)

    setServicesState(getServices())

    return () => {
      window.removeEventListener('storage', handleStorageChange)
      window.removeEventListener('servicesUpdated', handleStorageChange)
    }
  }, [])

  const getFilteredServices = () => {
    let filtered = services

    // Filter by category
    if (categoryFilter !== 'All Categories') {
      filtered = filtered.filter(s => s.category === categoryFilter)
    }

    // Filter by search query
    if (searchQuery) {
      filtered = filtered.filter(s => 
        s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.category.toLowerCase().includes(searchQuery.toLowerCase())
      )
    }

    return filtered
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Services Management</h1>
          <p className="text-gray-600">Welcome back, Admin</p>
        </div>

        {/* Action Bar */}
        <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
          <div className="relative flex-1 max-w-md w-full">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search services..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
            />
          </div>
          <div className="flex gap-3">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              <option>All Categories</option>
              <option>Home</option>
              <option>Commercial</option>
              <option>Vehicle</option>
              <option>Specialty</option>
            </select>
            <button 
              onClick={() => setIsAddModalOpen(true)}
              className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg font-medium flex items-center gap-2 transition"
            >
              <Plus className="w-5 h-5" />
              Add Service
            </button>
          </div>
        </div>

        <div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">Services Catalog</h2>
          <p className="text-gray-600 mb-6">Manage all available cleaning services</p>
        </div>

        {/* Table */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">ID</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Service Name</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Category</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Price</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Duration</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {getFilteredServices().map((service) => (
                  <tr key={service.id} className="hover:bg-gray-50 transition">
                    <td className="px-6 py-4 text-sm text-gray-900">{service.id}</td>
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">{service.name}</td>
                    <td className="px-6 py-4">
                      <span className="px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700">
                        {service.category}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm font-medium text-green-600">
                      {formatCurrency(service.priceNumber)}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Clock className="w-4 h-4" />
                        {service.duration}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input 
                          type="checkbox" 
                          checked={service.status} 
                          onChange={(e) => {
                            updateServiceStatus(service.id, e.target.checked)
                            setServicesState(getServices())
                            window.dispatchEvent(new Event('servicesUpdated'))
                          }}
                          className="sr-only peer" 
                        />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-green-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-gray-900"></div>
                      </label>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => navigate(`/admin/services/${service.id}`)}
                          className="p-2 hover:bg-gray-100 rounded-lg transition cursor-pointer"
                          title="View Details"
                        >
                          <Eye className="w-4 h-4 text-gray-600" />
                        </button>
                        <button
                          onClick={() => setEditingService(service)}
                          className="p-2 hover:bg-gray-100 rounded-lg transition cursor-pointer"
                          title="Edit Service"
                        >
                          <Edit className="w-4 h-4 text-gray-600" />
                        </button>
                        <button
                          onClick={async () => {
                            const confirmed = await confirm({
                              title: 'Hapus Service',
                              message: `Are you sure you want to delete service "${service.name}"?`,
                              confirmText: 'Ya, Hapus',
                              cancelText: 'Batal',
                              type: 'warning',
                            })
                            if (confirmed) {
                              const serviceName = service.name
                              deleteService(service.id)
                              setServicesState(getServices())
                              
                              // Add notification
                              addNotification({
                                type: 'system',
                                title: 'Service Dihapus',
                                message: `Service "${serviceName}" telah berhasil dihapus.`,
                                role: 'admin',
                              })
                              showSuccess('Service berhasil dihapus')
                            }
                          }}
                          className="p-2 hover:bg-gray-100 rounded-lg transition cursor-pointer"
                          title="Delete Service"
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
      </div>

      {/* Add Service Modal */}
      {isAddModalOpen && (
        <AddServiceModal
          onClose={() => setIsAddModalOpen(false)}
          onSave={(serviceName) => {
            setIsAddModalOpen(false)
            setServicesState(getServices())
            // Notification already added in AddServiceModal
          }}
        />
      )}

      {/* Edit Service Modal */}
      {editingService && (
        <EditServiceModal
          service={editingService}
          onClose={() => setEditingService(null)}
          onSave={(serviceName) => {
            setEditingService(null)
            setServicesState(getServices())
            
            // Add notification
            addNotification({
              type: 'system',
              title: 'Service Diperbarui',
              message: `Service "${serviceName}" telah berhasil diperbarui.`,
              role: 'admin',
            })
          }}
        />
      )}
    </AdminLayout>
  )
}

export default ServicesManagement
