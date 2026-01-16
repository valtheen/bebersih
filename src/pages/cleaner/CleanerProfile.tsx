import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import CleanerLayout from '../../components/cleaner/CleanerLayout'
import { Card, CardContent } from '../../components/ui/card'
import { Button } from '../../components/ui/button'
import { Badge } from '../../components/ui/badge'
import { User, Mail, Phone, MapPin, Camera, Star, Upload, CheckCircle2, Shield } from 'lucide-react'
import { useAuth } from '../../components/shared/AuthContext'
import { addNotification } from '../../lib/notificationsStorage'
import { getCleaners, updateCleaner } from '../../lib/cleanersStorage'
import { isPremium } from '../../lib/subscriptionsStorage'
import { formatCurrency } from '../../lib/settingsStorage'
import { getWallet, initializeWallet, addTransaction } from '../../lib/walletStorage'
import { addRevenue } from '../../lib/revenueStorage'
import { useToast } from '../../components/shared/ToastProvider'
import { useConfirm } from '../../components/shared/useConfirm'

const CleanerProfile = () => {
  const { user, updateUser } = useAuth()
  const navigate = useNavigate()
  const { showSuccess, showError } = useToast()
  const { confirm, ConfirmDialog } = useConfirm()
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    address: 'Jl. Sudirman No. 123, Jakarta Pusat',
    bio: 'Cleaner profesional dengan pengalaman 5 tahun. Spesialisasi dalam home cleaning dan deep cleaning.',
    serviceAreas: ['Jakarta Pusat', 'Jakarta Selatan'],
    hourlyRate: '50000',
  })
  const [cleanerData, setCleanerData] = useState<any>(null)
  const [isVerified, setIsVerified] = useState(false)

  useEffect(() => {
    if (user) {
      const cleaners = getCleaners()
      const cleaner = cleaners.find(c => c.email === user.email || c.name === user.name)
      if (cleaner) {
        setCleanerData(cleaner)
        setIsVerified(cleaner.isVerified || false)
      }
    }
  }, [user])

  // Update form data when user changes
  useEffect(() => {
    if (user) {
      setFormData(prev => ({
        ...prev,
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
      }))
    }
  }, [user])

  const handleSave = () => {
    if (!user) return
    
    // Update user in AuthContext and localStorage
    updateUser({
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
    })
    
    // Add notification
    addNotification({
      type: 'cleaner',
      title: 'Profil Diperbarui',
      message: `Profil cleaner Anda telah berhasil diperbarui. Nama: ${formData.name}`,
      role: 'cleaner',
    })
    
    showSuccess('Profil berhasil disimpan!')
  }

  const handleGetVerified = async () => {
    if (!user || !cleanerData) return

    const isCleanerPremium = isPremium(user.id, 'cleaner', user.email)
    const price = isCleanerPremium ? 25000 : 50000 // 50% discount for premium

    const confirmed = await confirm({
      title: 'Get Verified Badge',
      message: `Verifikasi badge akan dikenakan biaya ${formatCurrency(price)}. Apakah Anda ingin melanjutkan?`,
      confirmText: 'Ya, Verifikasi',
      cancelText: 'Batal',
      type: 'info',
    })

    if (confirmed) {
      try {
        // Check wallet balance
        const wallet = getWallet(user.id, user.email) || initializeWallet(user.id, 'cleaner', 0, user.email)
        if (wallet.balance < price) {
          showError('Saldo wallet tidak cukup. Silakan top-up terlebih dahulu.')
          return
        }

        // Deduct from wallet
        addTransaction(user.id, {
          type: 'debit',
          amount: price,
          description: 'Verification Badge',
          status: 'completed',
        }, user.email)

        // Update cleaner verification status
        updateCleaner(cleanerData.id, {
          isVerified: true,
          verifiedAt: new Date().toISOString(),
        })

        // Add revenue
        addRevenue(
          'verification',
          price,
          `Verification badge - Cleaner`,
          user.id,
          undefined,
          `TXN-${Date.now()}`,
          {
            subscriptionTier: isCleanerPremium ? 'premium' : 'basic',
            userRole: 'cleaner',
          }
        )

        // Notify admin
        addNotification({
          type: 'system',
          title: 'Verification Badge Baru',
          message: `${user.name} telah mendapatkan verification badge`,
          role: 'admin',
        })

        // Notify cleaner
        addNotification({
          type: 'system',
          title: 'Verification Badge Aktif',
          message: `Verification badge Anda telah aktif!`,
          role: 'cleaner',
        })

        showSuccess('Verification badge berhasil diaktifkan!')
        setIsVerified(true)
        const cleaners = getCleaners()
        const updatedCleaner = cleaners.find(c => c.id === cleanerData.id)
        if (updatedCleaner) {
          setCleanerData(updatedCleaner)
        }
      } catch (error) {
        console.error('Verification error:', error)
        showError('Terjadi kesalahan saat memproses verifikasi')
      }
    }
  }

  const isCleanerPremium = user ? isPremium(user.id, 'cleaner', user.email) : false
  const verificationPrice = isCleanerPremium ? 25000 : 50000

  return (
    <CleanerLayout>
      {ConfirmDialog}
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Profil Saya</h1>
          <p className="text-gray-600">Kelola informasi profil cleaner Anda</p>
        </div>

        {/* Profile Header */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-6">
              <div className="relative">
                <div className="w-24 h-24 bg-emerald-500 rounded-full flex items-center justify-center text-white font-bold text-3xl">
                  {user?.name.charAt(0).toUpperCase() || 'C'}
                </div>
                <button className="absolute bottom-0 right-0 w-8 h-8 bg-emerald-600 rounded-full flex items-center justify-center text-white hover:bg-emerald-700 transition">
                  <Camera className="w-4 h-4" />
                </button>
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h2 className="text-2xl font-bold text-gray-900">{user?.name || 'Cleaner'}</h2>
                  {isVerified ? (
                    <Badge className="bg-emerald-100 text-emerald-700 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" />
                      Verified
                    </Badge>
                  ) : (
                    <Button
                      size="sm"
                      className="bg-blue-600 hover:bg-blue-700 text-white"
                      onClick={handleGetVerified}
                    >
                      <Shield className="w-4 h-4 mr-2" />
                      Get Verified ({formatCurrency(verificationPrice)})
                    </Button>
                  )}
                </div>
                {!isVerified && isCleanerPremium && (
                  <p className="text-xs text-emerald-600 mb-2">
                    ✓ Premium: Dapatkan diskon 50% untuk verification badge!
                  </p>
                )}
                <div className="flex items-center gap-1 mb-1">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                  ))}
                  <span className="ml-2 text-sm text-gray-600">4.9 (234 reviews)</span>
                </div>
                <p className="text-gray-600">{user?.email || ''}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Edit Profile Form */}
        <Card>
          <CardContent className="p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-6">Edit Profil</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                  <User className="w-4 h-4" />
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                  <Mail className="w-4 h-4" />
                  Email
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                  <Phone className="w-4 h-4" />
                  Nomor Telepon
                </label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="+62 812 3456 7890"
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  Alamat
                </label>
                <textarea
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  rows={3}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Bio/Deskripsi</label>
                <textarea
                  value={formData.bio}
                  onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                  rows={4}
                  placeholder="Ceritakan tentang diri Anda dan pengalaman sebagai cleaner"
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Service Areas</label>
                <div className="flex flex-wrap gap-2 mb-2">
                  {formData.serviceAreas.map((area, index) => (
                    <Badge key={index} className="bg-emerald-100 text-emerald-700">
                      {area}
                    </Badge>
                  ))}
                </div>
                <input
                  type="text"
                  placeholder="Tambahkan area layanan (tekan Enter)"
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      const input = e.target as HTMLInputElement
                      if (input.value.trim()) {
                        setFormData({
                          ...formData,
                          serviceAreas: [...formData.serviceAreas, input.value.trim()],
                        })
                        input.value = ''
                      }
                    }
                  }}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Hourly Rate (Rp)</label>
                <input
                  type="number"
                  value={formData.hourlyRate}
                  onChange={(e) => setFormData({ ...formData, hourlyRate: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Documents</label>
                <div className="space-y-2">
                  <div className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                    <span className="text-sm text-gray-700">KTP</span>
                    <Button variant="outline" size="sm">
                      <Upload className="w-4 h-4 mr-2" />
                      Upload
                    </Button>
                  </div>
                  <div className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                    <span className="text-sm text-gray-700">Sertifikat</span>
                    <Button variant="outline" size="sm">
                      <Upload className="w-4 h-4 mr-2" />
                      Upload
                    </Button>
                  </div>
                </div>
              </div>

              <div className="pt-4">
                <Button onClick={handleSave} className="bg-emerald-600 hover:bg-emerald-700 text-white">
                  Simpan Perubahan
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </CleanerLayout>
  )
}

export default CleanerProfile
