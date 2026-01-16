import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import UserLayout from '../../components/user/UserLayout'
import { getCurrentLocation, geocodeAddress } from '../../lib/geolocation'
import { Card, CardContent } from '../../components/ui/card'
import { Button } from '../../components/ui/button'
import { MapPin, Calendar, Clock, FileText, Image as ImageIcon, ArrowRight, CheckCircle2, X, ChevronLeft, ChevronRight } from 'lucide-react'
import { useAuth } from '../../components/shared/AuthContext'
import { addRequest } from '../../lib/requestsStorage'
import { addNotification } from '../../lib/notificationsStorage'
import { getWallet, initializeWallet } from '../../lib/walletStorage'
import { formatCurrency } from '../../lib/settingsStorage'
import { useToast } from '../../components/shared/ToastProvider'
import { useConfirm } from '../../components/shared/useConfirm'

const CreateRequest = () => {
  const navigate = useNavigate()
  const { user } = useAuth()
  const { showSuccess, showError } = useToast()
  const { confirm, ConfirmDialog } = useConfirm()
  const [step, setStep] = useState(1)
  const [images, setImages] = useState<string[]>([])
  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    address: '',
    date: '',
    time: '',
    cleaningItems: [] as string[],
    budget: '',
    notes: '',
  })

  const cleaningOptions = [
    'Ruang Tamu',
    'Kamar Tidur',
    'Dapur',
    'Kamar Mandi',
    'Jendela & Kaca',
    'Lantai & Vacuum',
    'Debu & Perabotan',
    'Halaman Depan',
    'Halaman Belakang',
    'Garasi',
    'Atap & Plafon',
    'Lainnya',
  ]

  const timeSlots = [
    '08:00', '09:00', '10:00', '11:00', '12:00',
    '13:00', '14:00', '15:00', '16:00', '17:00',
  ]

  const handleToggleCleaningItem = (item: string) => {
    if (formData.cleaningItems.includes(item)) {
      setFormData({
        ...formData,
        cleaningItems: formData.cleaningItems.filter(i => i !== item),
      })
    } else {
      setFormData({
        ...formData,
        cleaningItems: [...formData.cleaningItems, item],
      })
    }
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

  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null)

  useEffect(() => {
    // Get user location when component mounts
    const fetchLocation = async () => {
      try {
        const location = await getCurrentLocation()
        setUserLocation(location)
      } catch (error) {
        console.error('Error getting location:', error)
        // User can still create request without location
      }
    }
    fetchLocation()
  }, [])

  const handleSubmit = async () => {
    if (!user) {
      showError('Anda harus login terlebih dahulu')
      return
    }

    // Geocode address to get coordinates
    let coordinates = null
    if (formData.address) {
      try {
        coordinates = await geocodeAddress(formData.address)
      } catch (error) {
        console.error('Error geocoding address:', error)
      }
    }

    // Check wallet balance if budget is set
    if (formData.budget) {
      const userWallet = getWallet(user.id, user.email) || initializeWallet(user.id, 'user', 0, user.email)
      const requestAmount = parseInt(formData.budget)
      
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
            showError('Anda perlu top up wallet terlebih dahulu untuk membuat request dengan budget.')
          }
        })
        return
      }
    }

    // Create request using addRequest from requestsStorage
    const newRequest = addRequest({
      userId: user.id,
      userName: user.name || 'User',
      userEmail: user.email,
      serviceType: formData.title || 'Custom Cleaning',
      date: formData.date,
      time: formData.time,
      address: formData.address,
      coordinates: coordinates || undefined,
      notes: formData.description || formData.notes || undefined,
      budget: formData.budget || '0',
      images: images.length > 0 ? images : undefined,
      cleaningItems: formData.cleaningItems.length > 0 ? formData.cleaningItems : undefined,
    })

    // Create notification for user
    addNotification({
      type: 'order',
      title: 'Request Dibuat',
      message: `Request pembersihan "${formData.title || 'Custom Cleaning'}" Anda telah dibuat. Cleaner akan melihat dan mengambil request Anda.`,
      link: `/user/requests/${newRequest.id}`,
      role: 'user',
    })

    // Create notification for cleaners
    addNotification({
      type: 'order',
      title: 'Request Baru Tersedia',
      message: `Request pembersihan "${formData.title || 'Custom Cleaning'}" baru tersedia di ${formData.address}`,
      link: `/cleaner/jobs/requests`,
      role: 'cleaner',
    })

    showSuccess('Request pembersihan berhasil dibuat! Cleaner akan melihat request Anda.')
    navigate(`/user/requests/${newRequest.id}`)
  }

  return (
    <UserLayout>
      {ConfirmDialog}
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Buat Request Pembersihan</h1>
          <p className="text-gray-600">Posting request pembersihan rumah Anda, cleaner akan mengambil job ini</p>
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
                  {s === 1 ? 'Detail' : s === 2 ? 'Jadwal' : s === 3 ? 'Foto' : 'Review'}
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
            {/* Step 1: Detail Request */}
            {step === 1 && (
              <>
                <Card>
                  <CardContent className="p-6">
                    <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                      <FileText className="w-5 h-5" />
                      Detail Request
                    </h2>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Judul Request</label>
                        <input
                          type="text"
                          value={formData.title}
                          onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                          placeholder="Contoh: Pembersihan Rumah 3 Kamar"
                          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Deskripsi</label>
                        <textarea
                          value={formData.description}
                          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                          placeholder="Jelaskan kondisi rumah dan kebutuhan pembersihan Anda..."
                          rows={4}
                          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Apa Saja yang Perlu Dibersihkan?</label>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                          {cleaningOptions.map((item) => (
                            <button
                              key={item}
                              type="button"
                              onClick={() => handleToggleCleaningItem(item)}
                              className={`p-3 rounded-lg border-2 transition text-left ${
                                formData.cleaningItems.includes(item)
                                  ? 'border-emerald-500 bg-emerald-50 text-emerald-700 font-medium'
                                  : 'border-gray-200 hover:border-gray-300'
                              }`}
                            >
                              {item}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Budget (Rp)</label>
                        <input
                          type="number"
                          value={formData.budget}
                          onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
                          placeholder="Contoh: 300000"
                          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                        <p className="text-xs text-gray-500 mt-1">Biarkan kosong untuk nego dengan cleaner</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-6">
                    <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                      <MapPin className="w-5 h-5" />
                      Alamat
                    </h2>
                    <textarea
                      value={formData.address}
                      onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                      placeholder="Masukkan alamat lengkap rumah yang akan dibersihkan"
                      rows={3}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </CardContent>
                </Card>
              </>
            )}

            {/* Step 2: Jadwal */}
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
                          type="button"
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

                <Card>
                  <CardContent className="p-6">
                    <h2 className="text-lg font-bold text-gray-900 mb-4">Catatan Khusus (Opsional)</h2>
                    <textarea
                      value={formData.notes}
                      onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                      placeholder="Tambahkan catatan khusus untuk cleaner..."
                      rows={3}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </CardContent>
                </Card>
              </>
            )}

            {/* Step 3: Upload Images */}
            {step === 3 && (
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
                        (Opsional - Anda bisa langsung klik "Lanjut" tanpa upload foto)
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Step 4: Review */}
            {step === 4 && (
              <Card>
                <CardContent className="p-6">
                  <h2 className="text-lg font-bold text-gray-900 mb-4">Review Request</h2>
                  <div className="space-y-4">
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Judul</p>
                      <p className="font-medium text-gray-900">{formData.title || '-'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Deskripsi</p>
                      <p className="font-medium text-gray-900">{formData.description || '-'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Area yang Perlu Dibersihkan</p>
                      <div className="flex flex-wrap gap-2">
                        {formData.cleaningItems.length > 0 ? (
                          formData.cleaningItems.map((item) => (
                            <span key={item} className="px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full text-sm">
                              {item}
                            </span>
                          ))
                        ) : (
                          <span className="text-gray-400">-</span>
                        )}
                      </div>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Alamat</p>
                      <p className="font-medium text-gray-900">{formData.address || '-'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Tanggal & Waktu</p>
                      <p className="font-medium text-gray-900">
                        {formData.date || '-'} {formData.time ? `pukul ${formData.time}` : ''}
                      </p>
                    </div>
                    {formData.budget && (
                      <div>
                        <p className="text-sm text-gray-600 mb-1">Budget</p>
                        <p className="font-medium text-emerald-600">Rp {parseInt(formData.budget).toLocaleString('id-ID')}</p>
                      </div>
                    )}
                    {formData.notes && (
                      <div>
                        <p className="text-sm text-gray-600 mb-1">Catatan</p>
                        <p className="font-medium text-gray-900">{formData.notes}</p>
                      </div>
                    )}
                    {images.length > 0 && (
                      <div>
                        <p className="text-sm text-gray-600 mb-2">Foto</p>
                        <div className="flex gap-2 overflow-x-auto">
                          {images.map((img, index) => (
                            <img
                              key={index}
                              src={img}
                              alt={`Preview ${index + 1}`}
                              className="w-20 h-20 rounded-lg object-cover border border-gray-200"
                            />
                          ))}
                        </div>
                        <p className="text-xs text-gray-500 mt-1">{images.length} foto diupload</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Navigation Buttons */}
            <div className="flex gap-4">
              {step > 1 && (
                <Button
                  variant="outline"
                  onClick={() => setStep(step - 1)}
                  className="flex-1"
                >
                  Kembali
                </Button>
              )}
              {step < 4 ? (
                <Button
                  onClick={() => {
                    if (step === 1 && formData.title && formData.description && formData.address) {
                      setStep(2)
                    } else if (step === 2 && formData.date && formData.time) {
                      setStep(3)
                    } else if (step === 3) {
                      setStep(4)
                    }
                  }}
                  disabled={
                    (step === 1 && (!formData.title || !formData.description || !formData.address)) ||
                    (step === 2 && (!formData.date || !formData.time))
                  }
                  className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white"
                >
                  Lanjut
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              ) : (
                <Button
                  onClick={handleSubmit}
                  className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white"
                >
                  Posting Request
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              )}
            </div>
          </div>

          {/* Info Card */}
          <div>
            <Card className="sticky top-6">
              <CardContent className="p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Cara Kerja</h3>
                <div className="space-y-3 text-sm">
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 bg-emerald-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-emerald-600 font-bold text-xs">1</span>
                    </div>
                    <p className="text-gray-700">Posting request pembersihan dengan detail yang jelas</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 bg-emerald-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-emerald-600 font-bold text-xs">2</span>
                    </div>
                    <p className="text-gray-700">Cleaner akan melihat request Anda dan bisa mengambil job</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 bg-emerald-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-emerald-600 font-bold text-xs">3</span>
                    </div>
                    <p className="text-gray-700">Setelah cleaner accept, Anda akan mendapat notifikasi</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 bg-emerald-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-emerald-600 font-bold text-xs">4</span>
                    </div>
                    <p className="text-gray-700">Lakukan pembayaran dan cleaner akan datang sesuai jadwal</p>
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

export default CreateRequest
