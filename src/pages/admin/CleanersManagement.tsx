import AdminLayout from '../../components/admin/AdminLayout'
import { Search, Plus, Eye, Edit, UserPlus, Star } from 'lucide-react'
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { getCleaners, deleteCleaner, setCleaners } from '../../lib/cleanersStorage'
import AddCleanerModal from '../../components/admin/AddCleanerModal'
import EditCleanerModal from '../../components/admin/EditCleanerModal'
import { addNotification } from '../../lib/notificationsStorage'
import { useToast } from '../../components/shared/ToastProvider'
import { useConfirm } from '../../components/shared/useConfirm'

const CleanersManagement = () => {
  const navigate = useNavigate()
  const { showInfo } = useToast()
  const { confirm, ConfirmDialog } = useConfirm()
  const [activeFilter, setActiveFilter] = useState('all')
  const [cleaners, setCleanersState] = useState(getCleaners())
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [editingCleaner, setEditingCleaner] = useState<any>(null)

  // Listen for storage changes
  useEffect(() => {
    const handleStorageChange = () => {
      setCleanersState(getCleaners())
    }

    window.addEventListener('storage', handleStorageChange)
    window.addEventListener('cleanersUpdated', handleStorageChange)

    setCleanersState(getCleaners())

    return () => {
      window.removeEventListener('storage', handleStorageChange)
      window.removeEventListener('cleanersUpdated', handleStorageChange)
    }
  }, [])

  const getFilteredCleaners = () => {
    if (activeFilter === 'all') return cleaners
    return cleaners.filter(c => c.status.toLowerCase() === activeFilter.toLowerCase())
  }

  const getStatusBadge = (status: string) => {
    const styles = {
      'Available': 'bg-gray-900 text-white',
      'Busy': 'bg-gray-200 text-gray-800',
      'Offline': 'bg-red-100 text-red-800',
    }
    return styles[status as keyof typeof styles] || 'bg-gray-100 text-gray-800'
  }

  const renderStars = (rating: number) => {
    const fullStars = Math.floor(rating)
    const hasHalfStar = rating % 1 >= 0.5
    return (
      <div className="flex items-center gap-1">
        {[...Array(5)].map((_, i) => (
          <Star
            key={i}
            className={`w-4 h-4 ${
              i < fullStars
                ? 'fill-amber-400 text-amber-400'
                : i === fullStars && hasHalfStar
                  ? 'fill-amber-400/50 text-amber-400'
                  : 'fill-gray-200 text-gray-200'
            }`}
          />
        ))}
        <span className="ml-1 text-sm font-medium text-gray-700">{rating}</span>
      </div>
    )
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Cleaners Management</h1>
            <p className="text-gray-600">Welcome back, Admin</p>
          </div>
          <button 
            onClick={() => setIsAddModalOpen(true)}
            className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg font-medium flex items-center gap-2 transition"
          >
            <Plus className="w-5 h-5" />
            Add Cleaner
          </button>
        </div>

        {/* Status Filters */}
        <div className="flex gap-2">
          {['All', 'Available', 'Busy', 'Offline'].map((filter) => (
            <button
              key={filter}
              onClick={() => setActiveFilter(filter.toLowerCase())}
              className={`px-6 py-2 rounded-lg font-medium transition ${
                activeFilter === filter.toLowerCase()
                  ? 'bg-green-600 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
              }`}
            >
              {filter}
            </button>
          ))}
        </div>

        <div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">Cleaners Management</h2>
          <p className="text-gray-600 mb-6">Manage your cleaning service providers</p>
        </div>

        {/* Table */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">ID</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Cleaner</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Phone</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Rating</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Total Jobs</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {getFilteredCleaners().map((cleaner) => (
                  <tr key={cleaner.id} className="hover:bg-gray-50 transition">
                    <td className="px-6 py-4 text-sm text-gray-900">{cleaner.id}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center text-white font-bold">
                          {cleaner.avatar}
                        </div>
                        <span className="text-sm font-medium text-gray-900">{cleaner.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">{cleaner.phone}</td>
                    <td className="px-6 py-4">{renderStars(cleaner.rating)}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{cleaner.totalJobs} jobs</td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusBadge(cleaner.status)}`}>
                        {cleaner.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => navigate(`/admin/cleaners/${cleaner.id}`)}
                          className="p-2 hover:bg-gray-100 rounded-lg transition cursor-pointer"
                          title="View Details"
                        >
                          <Eye className="w-4 h-4 text-gray-600" />
                        </button>
                        <button
                          onClick={() => setEditingCleaner(cleaner)}
                          className="p-2 hover:bg-gray-100 rounded-lg transition cursor-pointer"
                          title="Edit Cleaner"
                        >
                          <Edit className="w-4 h-4 text-gray-600" />
                        </button>
                        <button
                          onClick={async () => {
                            const confirmed = await confirm({
                              title: 'Assign Job',
                              message: `Assign job to ${cleaner.name}?`,
                              confirmText: 'Ya',
                              cancelText: 'Batal',
                              type: 'info',
                            })
                            if (confirmed) {
                              showInfo('Job assignment feature coming soon')
                            }
                          }}
                          className="p-2 hover:bg-gray-100 rounded-lg transition cursor-pointer"
                          title="Assign Job"
                        >
                          <UserPlus className="w-4 h-4 text-gray-600" />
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

      {/* Add Cleaner Modal */}
      {isAddModalOpen && (
        <AddCleanerModal
          onClose={() => setIsAddModalOpen(false)}
          onSave={() => {
            setIsAddModalOpen(false)
            setCleanersState(getCleaners())
          }}
        />
      )}

      {/* Edit Cleaner Modal */}
      {editingCleaner && (
        <EditCleanerModal
          cleaner={editingCleaner}
          onClose={() => setEditingCleaner(null)}
          onSave={(updatedCleaner) => {
            setEditingCleaner(null)
            setCleanersState(getCleaners())
            
            // Notification already added in EditCleanerModal
          }}
        />
      )}

      {ConfirmDialog}
    </AdminLayout>
  )
}

export default CleanersManagement
