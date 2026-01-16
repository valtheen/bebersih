import AdminLayout from '../../components/admin/AdminLayout'
import { Search, Plus, Calendar, Edit, Trash2 } from 'lucide-react'
import { useState, useEffect } from 'react'
import { getPromotions, deletePromotion, formatDiscount, formatValidPeriod } from '../../lib/promotionsStorage'
import AddPromoModal from '../../components/admin/AddPromoModal'
import EditPromoModal from '../../components/admin/EditPromoModal'
import { addNotification } from '../../lib/notificationsStorage'
import { useToast } from '../../components/shared/ToastProvider'
import { useConfirm } from '../../components/shared/useConfirm'

const PromotionsManagement = () => {
  const { showSuccess } = useToast()
  const { confirm, ConfirmDialog } = useConfirm()
  const [searchQuery, setSearchQuery] = useState('')
  const [promotions, setPromotions] = useState(getPromotions())
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [editingPromo, setEditingPromo] = useState<any>(null)

  // Listen for storage changes
  useEffect(() => {
    const handleStorageChange = () => {
      setPromotions(getPromotions())
    }

    window.addEventListener('storage', handleStorageChange)
    window.addEventListener('promotionsUpdated', handleStorageChange)

    setPromotions(getPromotions())

    return () => {
      window.removeEventListener('storage', handleStorageChange)
      window.removeEventListener('promotionsUpdated', handleStorageChange)
    }
  }, [])

  const getFilteredPromotions = () => {
    let filtered = promotions

    // Filter by search query
    if (searchQuery) {
      filtered = filtered.filter(p => 
        p.code.toLowerCase().includes(searchQuery.toLowerCase())
      )
    }

    return filtered
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Promotions</h1>
            <p className="text-gray-600">Welcome back, Admin</p>
          </div>
          <button 
            onClick={() => setIsAddModalOpen(true)}
            className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg font-medium flex items-center gap-2 transition"
          >
            <Plus className="w-5 h-5" />
            Create Promo
          </button>
        </div>

        {/* Search Bar */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search promo codes..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
            />
          </div>

        <div>
          <h2 className="text-xl font-bold text-gray-900 mb-2 flex items-center gap-2">
            <span className="text-2xl">%</span>
            Promotions Management
          </h2>
          <p className="text-gray-600 mb-6">Create and manage promotional codes and campaigns</p>
        </div>

        {/* Table */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Promo Code</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Discount</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Valid Period</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Usage Count</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {getFilteredPromotions().length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-8 text-center text-gray-500">
                      No promotions found. Create your first promo code!
                    </td>
                  </tr>
                ) : (
                  getFilteredPromotions().map((promo) => (
                  <tr key={promo.id} className="hover:bg-gray-50 transition">
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">{promo.code}</td>
                    <td className="px-6 py-4 text-sm text-gray-900">{formatDiscount(promo)}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Calendar className="w-4 h-4" />
                        {formatValidPeriod(promo)}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">{promo.usageCount} uses</td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        promo.status === 'Active'
                          ? 'bg-gray-900 text-white'
                          : promo.status === 'Expired'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {promo.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setEditingPromo(promo)}
                          className="p-2 hover:bg-gray-100 rounded-lg transition cursor-pointer"
                          title="Edit Promo"
                        >
                          <Edit className="w-4 h-4 text-blue-600" />
                        </button>
                        <button
                          onClick={async () => {
                            const confirmed = await confirm({
                              title: 'Hapus Promo',
                              message: `Are you sure you want to delete promo code "${promo.code}"?`,
                              confirmText: 'Ya, Hapus',
                              cancelText: 'Batal',
                              type: 'warning',
                            })
                            if (confirmed) {
                              const promoCode = promo.code
                              deletePromotion(promo.id)
                              setPromotions(getPromotions())
                              
                              // Add notification
                              addNotification({
                                type: 'promo',
                                title: 'Promo Dihapus',
                                message: `Promo code "${promoCode}" telah berhasil dihapus.`,
                                role: 'admin',
                              })
                              showSuccess('Promo berhasil dihapus')
                            }
                          }}
                          className="p-2 hover:bg-gray-100 rounded-lg transition cursor-pointer"
                          title="Delete Promo"
                        >
                          <Trash2 className="w-4 h-4 text-red-600" />
                        </button>
                      </div>
                    </td>
                  </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Add Promo Modal */}
      {isAddModalOpen && (
        <AddPromoModal
          onClose={() => setIsAddModalOpen(false)}
          onSave={() => {
            setIsAddModalOpen(false)
            setPromotions(getPromotions())
          }}
        />
      )}

      {/* Edit Promo Modal */}
      {editingPromo && (
        <EditPromoModal
          promo={editingPromo}
          onClose={() => setEditingPromo(null)}
          onSave={(promoCode) => {
            setEditingPromo(null)
            setPromotions(getPromotions())
            
            // Add notification
            addNotification({
              type: 'promo',
              title: 'Promo Diperbarui',
              message: `Promo code "${promoCode}" telah berhasil diperbarui.`,
              role: 'admin',
            })
          }}
        />
      )}

      {ConfirmDialog}
    </AdminLayout>
  )
}

export default PromotionsManagement
