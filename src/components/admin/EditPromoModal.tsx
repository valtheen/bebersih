import { useState, useEffect } from 'react'
import { X } from 'lucide-react'
import { Button } from '../ui/button'
import { updatePromotion, Promotion } from '../../lib/promotionsStorage'
import { addNotification } from '../../lib/notificationsStorage'

interface EditPromoModalProps {
  promo: Promotion
  onClose: () => void
  onSave: (promoCode?: string) => void
}

const EditPromoModal = ({ promo, onClose, onSave }: EditPromoModalProps) => {
  const [formData, setFormData] = useState({
    code: promo.code,
    discountType: promo.discountType,
    discountValue: promo.discountValue.toString(),
    startDate: promo.startDate,
    endDate: promo.endDate || '',
    maxUsage: promo.maxUsage?.toString() || '',
    status: promo.status,
    description: promo.description || '',
  })

  const [errors, setErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = ''
    }
  }, [])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    const newErrors: Record<string, string> = {}
    if (!formData.code.trim()) {
      newErrors.code = 'Kode promo harus diisi'
    } else if (formData.code.length < 3) {
      newErrors.code = 'Kode promo minimal 3 karakter'
    }
    
    if (!formData.discountValue || parseFloat(formData.discountValue) <= 0) {
      newErrors.discountValue = 'Nilai diskon harus lebih dari 0'
    }
    
    if (formData.discountType === 'percentage' && parseFloat(formData.discountValue) > 100) {
      newErrors.discountValue = 'Persentase diskon tidak boleh lebih dari 100%'
    }
    
    if (!formData.startDate) {
      newErrors.startDate = 'Tanggal mulai harus diisi'
    }
    
    if (formData.endDate && new Date(formData.endDate) < new Date(formData.startDate)) {
      newErrors.endDate = 'Tanggal akhir harus setelah tanggal mulai'
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      return
    }

    const updatedPromo = {
      code: formData.code.trim().toUpperCase(),
      discountType: formData.discountType,
      discountValue: parseFloat(formData.discountValue),
      startDate: formData.startDate,
      endDate: formData.endDate || null,
      maxUsage: formData.maxUsage ? parseInt(formData.maxUsage) : undefined,
      status: formData.status,
      description: formData.description.trim() || undefined,
    }

    updatePromotion(promo.id, updatedPromo)
    
    // Add notification
    addNotification({
      type: 'promo',
      title: 'Promo Diperbarui',
      message: `Promo code "${formData.code.trim()}" telah berhasil diperbarui.`,
      role: 'admin',
    })
    
    onSave(formData.code.trim())
  }

  return (
    <div 
      className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-0 lg:p-4"
      onClick={onClose}
    >
      <div 
        className="bg-white rounded-none lg:rounded-xl max-w-2xl w-full h-full lg:h-auto lg:max-h-[90vh] overflow-y-auto shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-4 lg:p-6 border-b border-gray-200 sticky top-0 bg-white z-10">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Edit Promo</h2>
            <p className="text-sm text-gray-600 mt-1">Ubah informasi promo code</p>
          </div>
          <button 
            onClick={onClose} 
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-600" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-4 lg:p-6 space-y-4 lg:space-y-6">
          {/* Code */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Kode Promo <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.code}
              onChange={(e) => {
                setFormData({...formData, code: e.target.value.toUpperCase()})
                setErrors({...errors, code: ''})
              }}
              className={`w-full border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                errors.code ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder="WELCOME2024"
              maxLength={20}
            />
            {errors.code && (
              <p className="text-sm text-red-600 mt-1">{errors.code}</p>
            )}
          </div>

          {/* Discount Type and Value */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tipe Diskon <span className="text-red-500">*</span>
              </label>
              <select
                value={formData.discountType}
                onChange={(e) => setFormData({...formData, discountType: e.target.value as any})}
                className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="percentage">Persentase (%)</option>
                <option value="fixed">Nominal (Rp)</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nilai Diskon <span className="text-red-500">*</span>
              </label>
              {formData.discountType === 'percentage' ? (
                <div className="relative">
                  <input
                    type="number"
                    value={formData.discountValue}
                    onChange={(e) => {
                      setFormData({...formData, discountValue: e.target.value})
                      setErrors({...errors, discountValue: ''})
                    }}
                    className={`w-full border rounded-lg p-3 pr-8 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      errors.discountValue ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="20"
                    min="1"
                    max="100"
                  />
                  <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-600">%</span>
                </div>
              ) : (
                <div className="relative">
                  <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-600">Rp</span>
                  <input
                    type="text"
                    value={formData.discountValue}
                    onChange={(e) => {
                      const numericValue = e.target.value.replace(/\D/g, '')
                      setFormData({...formData, discountValue: numericValue})
                      setErrors({...errors, discountValue: ''})
                    }}
                    className={`w-full border rounded-lg p-3 pl-12 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      errors.discountValue ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="50000"
                  />
                </div>
              )}
              {errors.discountValue && (
                <p className="text-sm text-red-600 mt-1">{errors.discountValue}</p>
              )}
            </div>
          </div>

          {/* Dates */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tanggal Mulai <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                value={formData.startDate}
                onChange={(e) => {
                  setFormData({...formData, startDate: e.target.value})
                  setErrors({...errors, startDate: ''})
                }}
                className={`w-full border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  errors.startDate ? 'border-red-500' : 'border-gray-300'
                }`}
              />
              {errors.startDate && (
                <p className="text-sm text-red-600 mt-1">{errors.startDate}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tanggal Akhir (Opsional)
              </label>
              <input
                type="date"
                value={formData.endDate}
                onChange={(e) => {
                  setFormData({...formData, endDate: e.target.value})
                  setErrors({...errors, endDate: ''})
                }}
                className={`w-full border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  errors.endDate ? 'border-red-500' : 'border-gray-300'
                }`}
              />
              {errors.endDate && (
                <p className="text-sm text-red-600 mt-1">{errors.endDate}</p>
              )}
              <p className="text-xs text-gray-500 mt-1">Kosongkan untuk promo ongoing</p>
            </div>
          </div>

          {/* Max Usage and Status */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Maksimal Penggunaan (Opsional)
              </label>
              <input
                type="number"
                value={formData.maxUsage}
                onChange={(e) => setFormData({...formData, maxUsage: e.target.value})}
                className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="1000"
                min="1"
              />
              <p className="text-xs text-gray-500 mt-1">Kosongkan untuk unlimited</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Status <span className="text-red-500">*</span>
              </label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({...formData, status: e.target.value as any})}
                className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
                <option value="Expired">Expired</option>
              </select>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Deskripsi
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
              rows={3}
              className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Deskripsi promo..."
            />
          </div>

          <div className="flex gap-3 pt-4 border-t border-gray-200">
            <Button 
              type="button"
              variant="outline" 
              onClick={onClose} 
              className="flex-1"
            >
              Batal
            </Button>
            <Button 
              type="submit"
              className="flex-1 bg-blue-600 hover:bg-blue-700"
            >
              Simpan Perubahan
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default EditPromoModal
