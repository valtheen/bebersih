import { useState, useEffect } from 'react'
import { X } from 'lucide-react'
import { Button } from '../ui/button'
import { addCleaner } from '../../lib/cleanersStorage'
import { addNotification } from '../../lib/notificationsStorage'

interface AddCleanerModalProps {
  onClose: () => void
  onSave: (cleanerName?: string) => void
}

const AddCleanerModal = ({ onClose, onSave }: AddCleanerModalProps) => {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    address: '',
    status: 'Available' as 'Available' | 'Busy' | 'Offline',
    rating: '4.5',
    avatar: '',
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
      newErrors.name = 'Nama harus diisi'
    }
    if (!formData.phone.trim()) {
      newErrors.phone = 'Nomor telepon harus diisi'
    }
    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Format email tidak valid'
    }
    if (!formData.avatar.trim()) {
      // Generate avatar from name if not provided
      const initials = formData.name.trim().split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
      formData.avatar = initials
    }
    if (parseFloat(formData.rating) < 0 || parseFloat(formData.rating) > 5) {
      newErrors.rating = 'Rating harus antara 0-5'
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      return
    }

    const newCleaner = {
      name: formData.name.trim(),
      phone: formData.phone.trim(),
      email: formData.email.trim() || undefined,
      address: formData.address.trim() || undefined,
      status: formData.status,
      rating: parseFloat(formData.rating),
      avatar: formData.avatar.trim().toUpperCase().slice(0, 2),
      totalJobs: 0,
      joinDate: new Date().toISOString().split('T')[0],
    }

    addCleaner(newCleaner)
    
    // Add notification
    addNotification({
      type: 'cleaner',
      title: 'Cleaner Ditambahkan',
      message: `Cleaner baru "${formData.name.trim()}" telah berhasil ditambahkan.`,
      role: 'admin',
    })
    
    onSave(formData.name.trim())
  }

  // Auto-generate avatar from name
  useEffect(() => {
    if (formData.name && !formData.avatar) {
      const initials = formData.name.trim().split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
      setFormData(prev => ({ ...prev, avatar: initials }))
    }
  }, [formData.name])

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
            <h2 className="text-xl font-bold text-gray-900">Tambah Cleaner Baru</h2>
            <p className="text-sm text-gray-600 mt-1">Tambahkan cleaner baru ke sistem</p>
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
              Nama <span className="text-red-500">*</span>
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
              placeholder="Nama lengkap"
            />
            {errors.name && (
              <p className="text-sm text-red-600 mt-1">{errors.name}</p>
            )}
          </div>

          {/* Phone */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Nomor Telepon <span className="text-red-500">*</span>
            </label>
            <input
              type="tel"
              value={formData.phone}
              onChange={(e) => {
                setFormData({...formData, phone: e.target.value})
                setErrors({...errors, phone: ''})
              }}
              className={`w-full border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                errors.phone ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder="+62 812 3456 7890"
            />
            {errors.phone && (
              <p className="text-sm text-red-600 mt-1">{errors.phone}</p>
            )}
          </div>

          {/* Email */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email
            </label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => {
                setFormData({...formData, email: e.target.value})
                setErrors({...errors, email: ''})
              }}
              className={`w-full border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                errors.email ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder="email@example.com"
            />
            {errors.email && (
              <p className="text-sm text-red-600 mt-1">{errors.email}</p>
            )}
          </div>

          {/* Address */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Alamat
            </label>
            <input
              type="text"
              value={formData.address}
              onChange={(e) => setFormData({...formData, address: e.target.value})}
              className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Alamat lengkap"
            />
          </div>

          {/* Status */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Status <span className="text-red-500">*</span>
            </label>
            <select
              value={formData.status}
              onChange={(e) => setFormData({...formData, status: e.target.value as any})}
              className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="Available">Available</option>
              <option value="Busy">Busy</option>
              <option value="Offline">Offline</option>
            </select>
          </div>

          {/* Rating */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Rating
            </label>
            <input
              type="number"
              step="0.1"
              min="0"
              max="5"
              value={formData.rating}
              onChange={(e) => {
                setFormData({...formData, rating: e.target.value})
                setErrors({...errors, rating: ''})
              }}
              className={`w-full border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                errors.rating ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder="4.5"
            />
            {errors.rating && (
              <p className="text-sm text-red-600 mt-1">{errors.rating}</p>
            )}
            <p className="text-xs text-gray-500 mt-1">Rating antara 0.0 - 5.0</p>
          </div>

          {/* Avatar Preview */}
          {formData.avatar && (
            <div className="p-4 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600 mb-2">Avatar Preview:</p>
              <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center text-white font-bold text-xl">
                {formData.avatar}
              </div>
            </div>
          )}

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
              className="flex-1 bg-green-600 hover:bg-green-700"
            >
              Tambah Cleaner
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default AddCleanerModal
