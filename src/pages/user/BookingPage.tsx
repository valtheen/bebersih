import { useState, useRef } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import UserLayout from '../../components/user/UserLayout'
import { Card, CardContent } from '../../components/ui/card'
import { Button } from '../../components/ui/button'
import { Calendar, Clock, MapPin, ArrowRight, ArrowLeft, CheckCircle2, Loader2, Image as ImageIcon, X, ChevronLeft, ChevronRight } from 'lucide-react'
import { useAuth } from '../../components/shared/AuthContext'
import { addRequest } from '../../lib/requestsStorage'
import { addNotification } from '../../lib/notificationsStorage'
import { geocodeAddress } from '../../lib/geolocation'
import { getWallet, initializeWallet } from '../../lib/walletStorage'
import { formatCurrency, getRushOrderFee } from '../../lib/settingsStorage'
import { useToast } from '../../components/shared/ToastProvider'
import { useConfirm } from '../../components/shared/useConfirm'
import { isPremium } from '../../lib/subscriptionsStorage'

const BookingPage = () => {
  const [searchParams] = useSearchParams()
  const serviceId = searchParams.get('service') || '1'
  const packageName = searchParams.get('package')
  const packagePrice = searchParams.get('price')
  const packageDuration = searchParams.get('duration')
  const navigate = useNavigate()
  const { user } = useAuth()
  const { showSuccess, showError } = useToast()
  const { confirm, ConfirmDialog } = useConfirm()
  
  // If package is selected from ServiceDetails, start at step 2 (skip package selection)
  const [step, setStep] = useState(packageName ? 2 : 1)
  const [isGeocoding, setIsGeocoding] = useState(false)
  const [geocodeError, setGeocodeError] = useState('')
  const [images, setImages] = useState<string[]>([]) // Array of base64 image strings
  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [formData, setFormData] = useState({
    serviceType: packageName || 'Regular',
    date: '',
    time: '',
    address: '',
    notes: '',
  })
  const [rushOrder, setRushOrder] = useState(false)

  // If package is selected from ServiceDetails, use it; otherwise use default
  // Store priceNumber separately to avoid double parsing
  const serviceTypes = packageName && packagePrice && packageDuration
    ? [{ 
        name: packageName, 
        price: formatCurrency(parseInt(packagePrice)), 
        priceNumber: parseInt(packagePrice), // Store as number
        duration: packageDuration 
      }]
    : [
        { name: 'Regular', price: 'Rp 280,000', priceNumber: 280000, duration: '2-3 jam' },
        { name: 'Deep Cleaning', price: 'Rp 450,000', priceNumber: 450000, duration: '4-5 jam' },
        { name: 'Premium', price: 'Rp 680,000', priceNumber: 680000, duration: '5-6 jam' },
      ]

  const timeSlots = [
    '08:00', '09:00', '10:00', '11:00', '12:00',
    '13:00', '14:00', '15:00', '16:00', '17:00',
  ]

  const selectedService = serviceTypes.find(s => s.name === formData.serviceType) || serviceTypes[0]

  // Extract price number from string like "Rp 280,000" (fallback for old format)
  const getPriceNumber = (priceString: string): string => {
    // Remove Rp, spaces, dots (thousands separator), and commas (decimal separator)
    return priceString.replace(/Rp\s*/gi, '').replace(/\./g, '').replace(/,/g, '')
  }

  // Handle image upload
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files) return

    Array.from(files).forEach((file) => {
      if (file.type.startsWith('image/')) {
        const reader = new FileReader()
        reader.onloadend = () => {
          const base64String = reader.result as string
          setImages((prev) => [...prev, base64String])
        }
        reader.readAsDataURL(file)
      }
    })
  }

  const handleRemoveImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index))
    if (currentImageIndex >= images.length - 1 && currentImageIndex > 0) {
      setCurrentImageIndex(currentImageIndex - 1)
    }
  }

  const handleNext = async () => {
    if (step === 1 && formData.serviceType) {
      setStep(2)
    } else if (step === 2 && formData.date && formData.time) {
      setStep(3)
    } else if (step === 3 && formData.address) {
      setStep(4) // Move to image upload step
    } else if (step === 4) {
      // Geocode address before creating request
      setIsGeocoding(true)
      setGeocodeError('')
      
      try {
        const coordinates = await geocodeAddress(formData.address)
        
        // Create request with coordinates
        if (user) {
          // Check wallet balance
          const userWallet = getWallet(user.id, user.email) || initializeWallet(user.id, 'user', 0, user.email)
          // Use priceNumber if available, otherwise parse from price string
          const baseAmount = (selectedService as any).priceNumber || parseInt(getPriceNumber(selectedService.price))
          const rushOrderFeeAmount = rushOrder ? getRushOrderFee(isPremium(user.id, 'user', user.email)) : 0
          const requestAmount = baseAmount + rushOrderFeeAmount
          
          if (userWallet.balance < requestAmount) {
            confirm({
              title: 'Saldo Tidak Cukup',
              message: `Saldo wallet Anda tidak cukup (${formatCurrency(userWallet.balance)}). Diperlukan ${formatCurrency(requestAmount)}. Apakah Anda ingin top up wallet terlebih dahulu?`,
              confirmText: 'Ya, Top Up',
              cancelText: 'Batal',
              type: 'warning',
            }).then((topUp) => {
              if (topUp) {
                navigate('/user/wallet')
              } else {
                showError('Anda perlu top up wallet terlebih dahulu untuk membuat request.')
              }
            })
            return
          }

          const newRequest = addRequest({
            userId: user.id,
            userName: user.name || 'User',
            userEmail: user.email,
            serviceType: formData.serviceType,
            date: formData.date,
            time: formData.time,
            address: formData.address,
            coordinates, // Add coordinates
            notes: formData.notes || undefined,
            budget: requestAmount.toString(), // Use the correct amount (includes rush order fee)
            images: images.length > 0 ? images : undefined, // Add images
            rushOrder: rushOrder || undefined,
            rushOrderFee: rushOrderFeeAmount || undefined,
          })

          // Track revenue from rush order fee
          if (rushOrderFeeAmount > 0) {
            const { addRevenue } = await import('../../lib/revenueStorage')
            addRevenue(
              'rush_order',
              rushOrderFeeAmount,
              `Rush order fee for request ${newRequest.id}`,
              user.id,
              newRequest.id,
              undefined,
              {
                subscriptionTier: isPremium(user.id, 'user', user.email) ? 'premium' : 'basic',
                userRole: 'user',
              }
            )
          }

          // Create notification for user
          addNotification({
            type: 'order',
            title: 'Request Dibuat',
            message: `Request pembersihan ${formData.serviceType} Anda telah dibuat. Cleaner akan melihat dan mengambil request Anda.`,
            link: `/user/requests/${newRequest.id}`,
            role: 'user',
          })

          // Create notification for cleaners
          addNotification({
            type: 'order',
            title: 'Request Baru Tersedia',
            message: `Request pembersihan ${formData.serviceType} baru tersedia di ${formData.address}`,
            link: `/cleaner/jobs/requests`,
            role: 'cleaner',
          })

          showSuccess('Request berhasil dibuat! Cleaner akan melihat dan mengambil request Anda.')
          navigate(`/user/requests/${newRequest.id}`)
        }
      } catch (error) {
        console.error('Error geocoding address:', error)
        setGeocodeError('Gagal mendapatkan koordinat alamat. Request tetap dibuat tanpa koordinat.')
        
        // Still create request even if geocoding fails
        if (user) {
          // Use priceNumber if available, otherwise parse from price string
          const baseAmount = (selectedService as any).priceNumber || parseInt(getPriceNumber(selectedService.price))
          const rushOrderFeeAmount = rushOrder ? getRushOrderFee(isPremium(user.id, 'user', user.email)) : 0
          const requestAmount = baseAmount + rushOrderFeeAmount
          
          const newRequest = addRequest({
            userId: user.id,
            userName: user.name || 'User',
            userEmail: user.email,
            serviceType: formData.serviceType,
            date: formData.date,
            time: formData.time,
            address: formData.address,
            notes: formData.notes || undefined,
            budget: requestAmount.toString(), // Use the correct amount (includes rush order fee)
            images: images.length > 0 ? images : undefined, // Add images
            rushOrder: rushOrder || undefined,
            rushOrderFee: rushOrderFeeAmount || undefined,
          })

          // Track revenue from rush order fee
          if (rushOrderFeeAmount > 0) {
            const { addRevenue } = await import('../../lib/revenueStorage')
            addRevenue(
              'rush_order',
              rushOrderFeeAmount,
              `Rush order fee for request ${newRequest.id}`,
              user.id,
              newRequest.id,
              undefined,
              {
                subscriptionTier: isPremium(user.id, 'user', user.email) ? 'premium' : 'basic',
                userRole: 'user',
              }
            )
          }

          addNotification({
            type: 'order',
            title: 'Request Dibuat',
            message: `Request pembersihan ${formData.serviceType} Anda telah dibuat. Cleaner akan melihat dan mengambil request Anda.`,
            link: `/user/requests/${newRequest.id}`,
            role: 'user',
          })

          addNotification({
            type: 'order',
            title: 'Request Baru Tersedia',
            message: `Request pembersihan ${formData.serviceType} baru tersedia di ${formData.address}`,
            link: `/cleaner/jobs/requests`,
            role: 'cleaner',
          })

          showSuccess('Request berhasil dibuat! (Catatan: Koordinat alamat tidak tersedia)')
          navigate(`/user/requests/${newRequest.id}`)
        }
      } finally {
        setIsGeocoding(false)
      }
    }
  }

  return (
    <UserLayout>
      {ConfirmDialog}
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Pesan Layanan</h1>
          <p className="text-gray-600">Lengkapi informasi untuk memesan layanan</p>
        </div>

        {/* Step Indicator */}
        <div className="flex items-center justify-between max-w-2xl">
          {[1, 2, 3, 4].map((s) => (
            <div key={s} className="flex items-center flex-1">
              <div className="flex flex-col items-center flex-1">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center font-bold transition ${
                    step >= s
                      ? 'bg-emerald-600 text-white'
                      : 'bg-gray-200 text-gray-600'
                  }`}
                >
                  {step > s ? <CheckCircle2 className="w-6 h-6" /> : s}
                </div>
                <p className={`text-xs mt-2 ${step >= s ? 'text-emerald-600 font-medium' : 'text-gray-500'}`}>
                  {s === 1 ? 'Paket' : s === 2 ? 'Jadwal' : s === 3 ? 'Alamat' : 'Foto'}
                </p>
              </div>
              {s < 4 && (
                <div className={`flex-1 h-0.5 mx-2 ${step > s ? 'bg-emerald-600' : 'bg-gray-200'}`} />
              )}
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Form */}
          <div className="lg:col-span-2 space-y-6">
            {/* Step 1: Service Type */}
            {step === 1 && (
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-bold text-gray-900">Pilih Paket Layanan</h2>
                    <Button
                      variant="outline"
                      onClick={() => navigate(-1)}
                      className="flex items-center gap-2"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      Kembali
                    </Button>
                  </div>
                  <div className="space-y-3">
                    {serviceTypes.map((type) => (
                      <button
                        key={type.name}
                        onClick={() => setFormData({ ...formData, serviceType: type.name })}
                        className={`w-full p-4 rounded-xl border-2 text-left transition ${
                          formData.serviceType === type.name
                            ? 'border-emerald-500 bg-emerald-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <h3 className="font-semibold text-gray-900">{type.name}</h3>
                            <p className="text-sm text-gray-600">{type.duration}</p>
                          </div>
                          <p className="text-lg font-bold text-emerald-600">{type.price}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Step 2: Date & Time */}
            {step === 2 && (
              <>
                <Card>
                  <CardContent className="p-6">
                    <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                      <Calendar className="w-5 h-5" />
                      Pilih Tanggal
                    </h2>
                    <input
                      type="date"
                      value={formData.date}
                      onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                      min={new Date().toISOString().split('T')[0]}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-6">
                    <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                      <Clock className="w-5 h-5" />
                      Pilih Waktu
                    </h2>
                    <div className="grid grid-cols-5 gap-3">
                      {timeSlots.map((time) => (
                        <button
                          key={time}
                          onClick={() => setFormData({ ...formData, time })}
                          className={`p-3 rounded-lg border-2 transition ${
                            formData.time === time
                              ? 'border-emerald-500 bg-emerald-50 text-emerald-700 font-medium'
                              : 'border-gray-200 hover:border-gray-300'
                          }`}
                        >
                          {time}
                        </button>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* Rush Order Option */}
                <Card className="border-amber-200 bg-amber-50">
                  <CardContent className="p-6">
                    <div className="flex items-start gap-3">
                      <input
                        type="checkbox"
                        id="rushOrder"
                        checked={rushOrder}
                        onChange={(e) => setRushOrder(e.target.checked)}
                        className="mt-1 w-5 h-5 text-amber-600 border-gray-300 rounded focus:ring-amber-500"
                      />
                      <div className="flex-1">
                        <label htmlFor="rushOrder" className="flex items-center justify-between cursor-pointer">
                          <div>
                            <h3 className="font-semibold text-gray-900 mb-1">Rush Order (Booking dalam 24 jam)</h3>
                            <p className="text-sm text-gray-600">
                              Dapatkan prioritas tinggi untuk booking dalam 24 jam ke depan
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="font-bold text-amber-600">
                              {user ? formatCurrency(getRushOrderFee(isPremium(user.id, 'user', user.email))) : formatCurrency(25000)}
                            </p>
                            {user && isPremium(user.id, 'user', user.email) && (
                              <p className="text-xs text-emerald-600">Diskon 50% (Premium)</p>
                            )}
                          </div>
                        </label>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </>
            )}

            {/* Step 3: Address */}
            {step === 3 && (
              <Card>
                <CardContent className="p-6">
                  <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <MapPin className="w-5 h-5" />
                    Alamat Layanan
                  </h2>
                  <textarea
                    value={formData.address}
                    onChange={(e) => {
                      setFormData({ ...formData, address: e.target.value })
                      setGeocodeError('')
                    }}
                    placeholder="Masukkan alamat lengkap untuk layanan (contoh: Jl. Sudirman No. 123, Jakarta Pusat)"
                    rows={4}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 mb-2"
                  />
                  {geocodeError && (
                    <p className="text-sm text-amber-600 mb-4">{geocodeError}</p>
                  )}
                  <p className="text-xs text-gray-500 mb-4">
                    Alamat akan otomatis dikonversi ke koordinat untuk memudahkan cleaner menemukan lokasi Anda.
                  </p>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Catatan Khusus (Opsional)</label>
                    <textarea
                      value={formData.notes}
                      onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                      placeholder="Tambahkan catatan khusus untuk cleaner"
                      rows={3}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Step 4: Upload Images */}
            {step === 4 && (
              <Card>
                <CardContent className="p-6">
                  <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <ImageIcon className="w-5 h-5" />
                    Upload Foto Rumah/Tempat yang Akan Dibersihkan
                  </h2>
                  <p className="text-sm text-gray-600 mb-4">
                    Upload foto-foto rumah atau area yang perlu dibersihkan. Foto ini akan membantu cleaner memahami kondisi tempat yang akan dibersihkan.
                  </p>

                  {/* Image Upload Area */}
                  <div className="mb-4">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full py-3 border-2 border-dashed border-gray-300 hover:border-emerald-500"
                    >
                      <ImageIcon className="w-5 h-5 mr-2" />
                      {images.length === 0 ? 'Pilih Foto' : 'Tambah Foto Lain'}
                    </Button>
                  </div>

                  {/* Image Preview Carousel */}
                  {images.length > 0 && (
                    <div className="space-y-4">
                      <div className="relative">
                        <div className="relative w-full h-64 bg-gray-100 rounded-xl overflow-hidden">
                          <img
                            src={images[currentImageIndex]}
                            alt={`Foto ${currentImageIndex + 1}`}
                            className="w-full h-full object-cover"
                          />
                          {images.length > 1 && (
                            <>
                              <button
                                onClick={() => setCurrentImageIndex((prev) => (prev > 0 ? prev - 1 : images.length - 1))}
                                className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white p-2 rounded-full transition"
                              >
                                <ChevronLeft className="w-5 h-5" />
                              </button>
                              <button
                                onClick={() => setCurrentImageIndex((prev) => (prev < images.length - 1 ? prev + 1 : 0))}
                                className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white p-2 rounded-full transition"
                              >
                                <ChevronRight className="w-5 h-5" />
                              </button>
                            </>
                          )}
                          <button
                            onClick={() => handleRemoveImage(currentImageIndex)}
                            className="absolute top-2 right-2 bg-red-500 hover:bg-red-600 text-white p-1.5 rounded-full transition"
                          >
                            <X className="w-4 h-4" />
                          </button>
                          {images.length > 1 && (
                            <div className="absolute bottom-2 left-1/2 -translate-x-1/2 bg-black/50 text-white px-3 py-1 rounded-full text-sm">
                              {currentImageIndex + 1} / {images.length}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Thumbnail Navigation */}
                      {images.length > 1 && (
                        <div className="flex gap-2 overflow-x-auto pb-2">
                          {images.map((img, index) => (
                            <button
                              key={index}
                              onClick={() => setCurrentImageIndex(index)}
                              className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition ${
                                currentImageIndex === index
                                  ? 'border-emerald-500 ring-2 ring-emerald-200'
                                  : 'border-gray-200 hover:border-gray-300'
                              }`}
                            >
                              <img
                                src={img}
                                alt={`Thumbnail ${index + 1}`}
                                className="w-full h-full object-cover"
                              />
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {images.length === 0 && (
                    <div className="text-center py-12 border-2 border-dashed border-gray-300 rounded-xl">
                      <ImageIcon className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                      <p className="text-sm text-gray-500">
                        Belum ada foto yang diupload. Foto membantu cleaner memahami kondisi tempat yang akan dibersihkan.
                      </p>
                      <p className="text-xs text-gray-400 mt-2">
                        (Opsional - Anda bisa langsung klik "Buat Request" tanpa upload foto)
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Navigation Buttons */}
            <div className="flex gap-4">
              {step > 1 && (
                <Button
                  variant="outline"
                  onClick={() => setStep(step - 1)}
                  className="flex-1 flex items-center justify-center gap-2"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Kembali
                </Button>
              )}
              <Button
                onClick={handleNext}
                className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white flex items-center justify-center gap-2"
                disabled={
                  (step === 1 && !formData.serviceType) ||
                  (step === 2 && (!formData.date || !formData.time)) ||
                  (step === 3 && (!formData.address || isGeocoding)) ||
                  (step === 4 && isGeocoding)
                }
              >
                {isGeocoding ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Memproses alamat...
                  </>
                ) : (
                  <>
                    {step === 4 ? 'Buat Request' : 'Lanjut'}
                    <ArrowRight className="w-5 h-5" />
                  </>
                )}
              </Button>
            </div>
          </div>

          {/* Summary Card */}
          <div>
            <Card className="sticky top-6">
              <CardContent className="p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Ringkasan Pesanan</h3>
                <div className="space-y-3 mb-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Paket</span>
                    <span className="font-medium">{formData.serviceType || '-'}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Tanggal</span>
                    <span className="font-medium">{formData.date || '-'}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Waktu</span>
                    <span className="font-medium">{formData.time || '-'}</span>
                  </div>
                  <div className="border-t pt-3">
                    <div className="flex justify-between">
                      <span className="font-medium text-gray-900">Total</span>
                      <span className="text-lg font-bold text-emerald-600">
                        {selectedService.price}
                      </span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </UserLayout>
  )
}

export default BookingPage
