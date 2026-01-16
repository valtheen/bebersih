import { useState, useEffect } from 'react'
import { X } from 'lucide-react'
import { Button } from '../ui/button'
import { formatCurrencySymbol, parsePriceInput } from '../../lib/currencyUtils'
import { formatCurrency } from '../../lib/settingsStorage'

interface EditOrderModalProps {
  order: any
  onClose: () => void
  onSave: (updatedOrder: any) => void
}

const EditOrderModal = ({ order, onClose, onSave }: EditOrderModalProps) => {
  // Safely extract amount, handling both string and number formats
  const getAmountValue = () => {
    if (!order || !order.amount) return '0'
    if (typeof order.amount === 'string') {
      // Remove currency symbol and formatting
      // For IDR format like "Rp 90.000,00" or "Rp 90.000" or "Rp 90000"
      let cleaned = order.amount.replace(/Rp\s*/gi, '').trim()
      
      // If there's a comma, it's decimal separator - remove it and everything after
      if (cleaned.includes(',')) {
        cleaned = cleaned.split(',')[0]
      }
      
      // Remove dots (thousand separators in IDR format)
      cleaned = cleaned.replace(/\./g, '')
      
      // Remove any remaining non-digit characters
      cleaned = cleaned.replace(/\D/g, '')
      
      return cleaned || '0'
    }
    // If it's already a number, convert to string
    return String(Math.floor(order.amount))
  }

  const [formData, setFormData] = useState({
    status: order?.status || 'Pending',
    amount: getAmountValue(),
    notes: order?.notes || '',
    date: order?.date || '',
    time: order?.time || '',
    service: order?.service || '',
  })

  const [errors, setErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    // Lock body scroll when modal is open
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = ''
    }
  }, [])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    // Validation
    const newErrors: Record<string, string> = {}
    if (!formData.status) {
      newErrors.status = 'Status harus dipilih'
    }
    
    // Parse and validate amount - formData.amount is numeric string (no formatting)
    // formData.amount should already be a clean numeric string like "90000" (not "90.000")
    const rawAmount = formData.amount.toString().replace(/\D/g, '') // Remove any non-digit just to be safe
    const amountNumber = parseInt(rawAmount, 10) || 0 // Use parseInt to avoid decimal issues
    
    if (!formData.amount || amountNumber <= 0) {
      newErrors.amount = 'Amount harus lebih dari 0'
    }
    
    if (!formData.date) {
      newErrors.date = 'Tanggal harus diisi'
    }
    if (!formData.time) {
      newErrors.time = 'Waktu harus diisi'
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      return
    }
    
    // Format amount for storage (amountNumber is already the correct numeric value)
    // amountNumber should be the raw number (e.g., 90000 for input "90.000")
    const formattedAmount = formatCurrency(amountNumber)
    
    // Debug: log the values to see what's happening
    console.log('Edit Order Debug:', {
      'formData.amount (raw)': formData.amount,
      'rawAmount (cleaned)': rawAmount,
      'amountNumber (parsed)': amountNumber,
      'formattedAmount (final)': formattedAmount
    })
    
    const updatedOrder = {
      ...order,
      status: formData.status,
      amount: formattedAmount,
      notes: formData.notes,
      date: formData.date,
      time: formData.time,
      service: formData.service,
    }

    onSave(updatedOrder)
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
        {/* Header */}
        <div className="flex items-center justify-between p-4 lg:p-6 border-b border-gray-200 sticky top-0 bg-white z-10">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Edit Order {order?.id || 'N/A'}</h2>
            <p className="text-sm text-gray-600 mt-1">Ubah informasi pesanan</p>
          </div>
          <button 
            onClick={onClose} 
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-600" />
          </button>
        </div>
        
        {/* Form */}
        <form onSubmit={handleSubmit} className="p-4 lg:p-6 space-y-4 lg:space-y-6">
          {/* Status */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Status <span className="text-red-500">*</span>
            </label>
            <select
              value={formData.status}
              onChange={(e) => {
                setFormData({...formData, status: e.target.value})
                setErrors({...errors, status: ''})
              }}
              className={`w-full border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                errors.status ? 'border-red-500' : 'border-gray-300'
              }`}
            >
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
              <option value="Cancelled">Cancelled</option>
            </select>
            {errors.status && (
              <p className="text-sm text-red-600 mt-1">{errors.status}</p>
            )}
          </div>

          {/* Service */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Layanan <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.service}
              onChange={(e) => {
                setFormData({...formData, service: e.target.value})
                setErrors({...errors, service: ''})
              }}
              className={`w-full border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                errors.service ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder="Nama layanan"
            />
            {errors.service && (
              <p className="text-sm text-red-600 mt-1">{errors.service}</p>
            )}
          </div>

          {/* Date and Time */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tanggal <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                value={formData.date}
                onChange={(e) => {
                  setFormData({...formData, date: e.target.value})
                  setErrors({...errors, date: ''})
                }}
                className={`w-full border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  errors.date ? 'border-red-500' : 'border-gray-300'
                }`}
              />
              {errors.date && (
                <p className="text-sm text-red-600 mt-1">{errors.date}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Waktu <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.time}
                onChange={(e) => {
                  setFormData({...formData, time: e.target.value})
                  setErrors({...errors, time: ''})
                }}
                className={`w-full border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  errors.time ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="10:00 - 14:00"
              />
              {errors.time && (
                <p className="text-sm text-red-600 mt-1">{errors.time}</p>
              )}
            </div>
          </div>

          {/* Amount */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Total Pembayaran <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-600">
                {formatCurrencySymbol()}
              </span>
              <input
                type="text"
                value={formatCurrencyInput(formData.amount)}
                onChange={(e) => {
                  // Remove ALL non-digit characters (including dots, commas, spaces)
                  const numericValue = e.target.value.replace(/\D/g, '')
                  // Store only the numeric value (no formatting)
                  setFormData({...formData, amount: numericValue})
                  setErrors({...errors, amount: ''})
                }}
                className={`w-full border rounded-lg p-3 pl-12 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  errors.amount ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="450000"
              />
            </div>
            {errors.amount && (
              <p className="text-sm text-red-600 mt-1">{errors.amount}</p>
            )}
            <p className="text-xs text-gray-500 mt-1">
              Format: {formData.amount ? formatCurrency(parseFloat(formData.amount) || 0) : formatCurrency(0)}
            </p>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Catatan Khusus
            </label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({...formData, notes: e.target.value})}
              rows={4}
              className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Tambahkan catatan khusus untuk pesanan ini..."
            />
          </div>

          {/* Action Buttons */}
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

export default EditOrderModal
