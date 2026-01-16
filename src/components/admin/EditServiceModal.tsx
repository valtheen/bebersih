import { useState, useEffect } from 'react'
import { X } from 'lucide-react'
import { Button } from '../ui/button'
import { updateService, updateServiceStatus } from '../../lib/servicesStorage'
import { formatCurrencySymbol } from '../../lib/currencyUtils'
import { formatCurrency } from '../../lib/settingsStorage'
import { addNotification } from '../../lib/notificationsStorage'

interface EditServiceModalProps {
  service: any
  onClose: () => void
  onSave: (serviceName?: string) => void
}

const EditServiceModal = ({ service, onClose, onSave }: EditServiceModalProps) => {
  // Safely extract price value
  const getPriceValue = () => {
    if (!service || !service.price) return '0'
    if (typeof service.price === 'string') {
      // Remove currency symbol and formatting
      let cleaned = service.price.replace(/Rp\s*/gi, '').trim()
      // Remove comma (decimal separator) and everything after it
      if (cleaned.includes(',')) {
        cleaned = cleaned.split(',')[0]
      }
      // Remove dots (thousand separators)
      cleaned = cleaned.replace(/\./g, '')
      // Remove any remaining non-digit characters
      cleaned = cleaned.replace(/\D/g, '')
      return cleaned || '0'
    }
    // If it's already a number, use priceNumber if available
    if (service.priceNumber) {
      return String(service.priceNumber)
    }
    return String(service.price)
  }

  const [formData, setFormData] = useState({
    name: service.name,
    category: service.category,
    price: getPriceValue(),
    duration: service.duration,
    status: service.status,
    description: service.description || '',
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
    if (!formData.name.trim()) {
      newErrors.name = 'Nama service harus diisi'
    }
    if (!formData.price || parseFloat(formData.price) <= 0) {
      newErrors.price = 'Harga harus lebih dari 0'
    }
    if (!formData.duration.trim()) {
      newErrors.duration = 'Durasi harus diisi'
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      return
    }

    // Parse price - formData.price is already numeric string (no formatting)
    const rawPrice = formData.price.toString().replace(/\D/g, '') // Remove any non-digit just to be safe
    const priceNumber = parseInt(rawPrice, 10) || 0 // Use parseInt to avoid decimal issues
    
    if (priceNumber <= 0) {
      setErrors({...errors, price: 'Harga harus lebih dari 0'})
      return
    }
    
    const formattedPrice = formatCurrency(priceNumber)
    
    const updatedService = {
      name: formData.name.trim(),
      category: formData.category,
      price: formattedPrice,
      priceNumber: priceNumber,
      duration: formData.duration.trim(),
      status: formData.status,
      description: formData.description.trim() || undefined,
    }

    updateService(service.id, updatedService)
    
    // Add notification
    addNotification({
      type: 'system',
      title: 'Service Diperbarui',
      message: `Service "${formData.name.trim()}" telah berhasil diperbarui.`,
      role: 'admin',
    })
    
    onSave(formData.name.trim())
  }

  const formatCurrencyInput = (value: string) => {
    // Remove all non-digit characters
    const numericValue = value.replace(/\D/g, '')
    if (!numericValue) return ''
    // Format with dots as thousand separators (Indonesian format)
    return numericValue.replace(/\B(?=(\d{3})+(?!\d))/g, '.')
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
            <h2 className="text-xl font-bold text-gray-900">Edit Service</h2>
            <p className="text-sm text-gray-600 mt-1">Ubah informasi service</p>
          </div>
          <button 
            onClick={onClose} 
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-600" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-4 lg:p-6 space-y-4 lg:space-y-6">
          {/* Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Nama Service <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => {
                setFormData({...formData, name: e.target.value})
                setErrors({...errors, name: ''})
              }}
              className={`w-full border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                errors.name ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder="Nama service"
            />
            {errors.name && (
              <p className="text-sm text-red-600 mt-1">{errors.name}</p>
            )}
          </div>

          {/* Category */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Kategori <span className="text-red-500">*</span>
            </label>
            <select
              value={formData.category}
              onChange={(e) => {
                setFormData({...formData, category: e.target.value as any})
                setErrors({...errors, category: ''})
              }}
              className={`w-full border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                errors.category ? 'border-red-500' : 'border-gray-300'
              }`}
            >
              <option value="Home">Home</option>
              <option value="Commercial">Commercial</option>
              <option value="Vehicle">Vehicle</option>
              <option value="Specialty">Specialty</option>
            </select>
            {errors.category && (
              <p className="text-sm text-red-600 mt-1">{errors.category}</p>
            )}
          </div>

          {/* Price and Duration */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Harga <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-600">
                  {formatCurrencySymbol()}
                </span>
                <input
                  type="text"
                  value={formatCurrencyInput(formData.price)}
                  onChange={(e) => {
                    // Remove ALL non-digit characters (including dots, commas, spaces)
                    const numericValue = e.target.value.replace(/\D/g, '')
                    // Store only the numeric value (no formatting)
                    setFormData({...formData, price: numericValue})
                    setErrors({...errors, price: ''})
                  }}
                  className={`w-full border rounded-lg p-3 pl-12 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.price ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder={formatCurrencySymbol() === '$' ? "20.00" : "280000"}
                />
              </div>
              {errors.price && (
                <p className="text-sm text-red-600 mt-1">{errors.price}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Durasi <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.duration}
                onChange={(e) => {
                  setFormData({...formData, duration: e.target.value})
                  setErrors({...errors, duration: ''})
                }}
                className={`w-full border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  errors.duration ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="2-3 hours"
              />
              {errors.duration && (
                <p className="text-sm text-red-600 mt-1">{errors.duration}</p>
              )}
            </div>
          </div>

          {/* Status */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Status <span className="text-red-500">*</span>
            </label>
            <select
              value={formData.status ? 'true' : 'false'}
              onChange={(e) => {
                setFormData({...formData, status: e.target.value === 'true'})
                setErrors({...errors, status: ''})
              }}
              className={`w-full border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                errors.status ? 'border-red-500' : 'border-gray-300'
              }`}
            >
              <option value="true">Active</option>
              <option value="false">Inactive</option>
            </select>
            {errors.status && (
              <p className="text-sm text-red-600 mt-1">{errors.status}</p>
            )}
            <p className="text-xs text-gray-500 mt-1">
              Service yang inactive tidak akan muncul di dashboard user/cleaner
            </p>
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Deskripsi
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
              rows={4}
              className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Deskripsi service..."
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

export default EditServiceModal
