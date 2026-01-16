import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import CleanerLayout from '../../components/cleaner/CleanerLayout'
import { Card, CardContent } from '../../components/ui/card'
import { Button } from '../../components/ui/button'
import { Settings, Calendar, Bell, Shield, CreditCard, Globe, Crown, TrendingUp, ArrowRight } from 'lucide-react'
import { useAuth } from '../../components/shared/AuthContext'
import { getSubscription, hasActiveSubscription, isPremium, cancelSubscription } from '../../lib/subscriptionsStorage'
import { getBoostsByCleanerId } from '../../lib/boostsStorage'
import { formatCurrency } from '../../lib/settingsStorage'
import PremiumBadge from '../../components/shared/PremiumBadge'
import { useToast } from '../../components/shared/ToastProvider'

const CleanerSettings = () => {
  const [activeTab, setActiveTab] = useState('general')
  const [availability, setAvailability] = useState({
    monday: { enabled: true, start: '08:00', end: '18:00' },
    tuesday: { enabled: true, start: '08:00', end: '18:00' },
    wednesday: { enabled: true, start: '08:00', end: '18:00' },
    thursday: { enabled: true, start: '08:00', end: '18:00' },
    friday: { enabled: true, start: '08:00', end: '18:00' },
    saturday: { enabled: true, start: '08:00', end: '18:00' },
    sunday: { enabled: false, start: '08:00', end: '18:00' },
  })

  const tabs = [
    { id: 'general', label: 'General', icon: Settings },
    { id: 'availability', label: 'Availability', icon: Calendar },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'security', label: 'Security', icon: Shield },
    { id: 'payment', label: 'Payment', icon: CreditCard },
    { id: 'subscription', label: 'Subscription', icon: Crown },
  ]

  const { user } = useAuth()
  const navigate = useNavigate()
  const { showSuccess } = useToast()
  const [subscription, setSubscription] = useState<any>(null)
  const [hasSubscription, setHasSubscription] = useState(false)
  const [isCleanerPremium, setIsCleanerPremium] = useState(false)
  const [boostHistory, setBoostHistory] = useState<any[]>([])

  useEffect(() => {
    if (user) {
      const sub = getSubscription(user.id, 'cleaner', user.email)
      setSubscription(sub)
      setHasSubscription(hasActiveSubscription(user.id, 'cleaner', user.email))
      setIsCleanerPremium(isPremium(user.id, 'cleaner', user.email))
      setBoostHistory(getBoostsByCleanerId(user.id, user.email))
    }
  }, [user])

  useEffect(() => {
    const handleUpdate = () => {
      if (user) {
        const sub = getSubscription(user.id, 'cleaner', user.email)
        setSubscription(sub)
        setHasSubscription(hasActiveSubscription(user.id, 'cleaner', user.email))
        setIsCleanerPremium(isPremium(user.id, 'cleaner', user.email))
        setBoostHistory(getBoostsByCleanerId(user.id, user.email))
      }
    }
    window.addEventListener('subscriptionUpdated', handleUpdate)
    window.addEventListener('boostsUpdated', handleUpdate)
    return () => {
      window.removeEventListener('subscriptionUpdated', handleUpdate)
      window.removeEventListener('boostsUpdated', handleUpdate)
    }
  }, [user])

  const days = [
    { key: 'monday', label: 'Senin' },
    { key: 'tuesday', label: 'Selasa' },
    { key: 'wednesday', label: 'Rabu' },
    { key: 'thursday', label: 'Kamis' },
    { key: 'friday', label: 'Jumat' },
    { key: 'saturday', label: 'Sabtu' },
    { key: 'sunday', label: 'Minggu' },
  ]

  return (
    <CleanerLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Pengaturan</h1>
          <p className="text-gray-600">Kelola pengaturan akun cleaner Anda</p>
        </div>

        <div className="grid lg:grid-cols-4 gap-6">
          {/* Tabs */}
          <div>
            <Card>
              <CardContent className="p-4">
                <div className="space-y-2">
                  {tabs.map((tab) => {
                    const Icon = tab.icon
                    return (
                      <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition ${
                          activeTab === tab.id
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'text-gray-700 hover:bg-gray-100'
                        }`}
                      >
                        <Icon className="w-5 h-5" />
                        <span>{tab.label}</span>
                      </button>
                    )
                  })}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Content */}
          <div className="lg:col-span-3">
            <Card>
              <CardContent className="p-6">
                {/* General Tab */}
                {activeTab === 'general' && (
                  <div className="space-y-6">
                    <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                      <Globe className="w-5 h-5" />
                      General Settings
                    </h2>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Bahasa</label>
                      <select className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500">
                        <option value="id">Bahasa Indonesia</option>
                        <option value="en">English</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Timezone</label>
                      <select className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500">
                        <option value="Asia/Jakarta">Asia/Jakarta (WIB)</option>
                      </select>
                    </div>
                  </div>
                )}

                {/* Availability Tab */}
                {activeTab === 'availability' && (
                  <div className="space-y-6">
                    <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                      <Calendar className="w-5 h-5" />
                      Availability Schedule
                    </h2>
                    <div className="space-y-4">
                      {days.map((day) => {
                        const dayData = availability[day.key as keyof typeof availability]
                        return (
                          <div key={day.key} className="flex items-center gap-4 p-4 border border-gray-200 rounded-xl">
                            <div className="flex items-center gap-3 flex-1">
                              <input
                                type="checkbox"
                                checked={dayData.enabled}
                                onChange={(e) =>
                                  setAvailability({
                                    ...availability,
                                    [day.key]: { ...dayData, enabled: e.target.checked },
                                  })
                                }
                                className="w-4 h-4 text-emerald-600 border-gray-300 rounded focus:ring-emerald-500"
                              />
                              <span className="font-medium text-gray-900 w-24">{day.label}</span>
                            </div>
                            {dayData.enabled && (
                              <div className="flex items-center gap-2">
                                <input
                                  type="time"
                                  value={dayData.start}
                                  onChange={(e) =>
                                    setAvailability({
                                      ...availability,
                                      [day.key]: { ...dayData, start: e.target.value },
                                    })
                                  }
                                  className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                                />
                                <span className="text-gray-500">-</span>
                                <input
                                  type="time"
                                  value={dayData.end}
                                  onChange={(e) =>
                                    setAvailability({
                                      ...availability,
                                      [day.key]: { ...dayData, end: e.target.value },
                                    })
                                  }
                                  className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                                />
                              </div>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )}

                {/* Notifications Tab */}
                {activeTab === 'notifications' && (
                  <div className="space-y-6">
                    <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                      <Bell className="w-5 h-5" />
                      Notification Settings
                    </h2>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-gray-900">Job Requests</p>
                          <p className="text-sm text-gray-600">Notifikasi saat ada job request baru</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input type="checkbox" defaultChecked className="sr-only peer" />
                          <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-emerald-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
                        </label>
                      </div>
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-gray-900">Messages</p>
                          <p className="text-sm text-gray-600">Notifikasi pesan dari customer</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input type="checkbox" defaultChecked className="sr-only peer" />
                          <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-emerald-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
                        </label>
                      </div>
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-gray-900">Earnings</p>
                          <p className="text-sm text-gray-600">Notifikasi pembayaran dan withdrawal</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input type="checkbox" defaultChecked className="sr-only peer" />
                          <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-emerald-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
                        </label>
                      </div>
                    </div>
                  </div>
                )}

                {/* Security Tab */}
                {activeTab === 'security' && (
                  <div className="space-y-6">
                    <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                      <Shield className="w-5 h-5" />
                      Security Settings
                    </h2>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Password Lama</label>
                      <input
                        type="password"
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Password Baru</label>
                      <input
                        type="password"
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Konfirmasi Password Baru</label>
                      <input
                        type="password"
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <input type="checkbox" className="w-4 h-4" />
                      <span className="text-sm text-gray-600">Aktifkan Two-Factor Authentication (2FA)</span>
                    </div>
                  </div>
                )}

                {/* Payment Tab */}
                {activeTab === 'payment' && (
                  <div className="space-y-6">
                    <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                      <CreditCard className="w-5 h-5" />
                      Payment Settings
                    </h2>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Bank Account</label>
                      <input
                        type="text"
                        placeholder="Nomor rekening bank"
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 mb-2"
                      />
                      <input
                        type="text"
                        placeholder="Nama bank"
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 mb-2"
                      />
                      <input
                        type="text"
                        placeholder="Nama pemilik rekening"
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">E-Wallet (Opsional)</label>
                      <select className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 mb-2">
                        <option>Pilih E-Wallet</option>
                        <option>OVO</option>
                        <option>GoPay</option>
                        <option>DANA</option>
                      </select>
                      <input
                        type="text"
                        placeholder="Nomor E-Wallet"
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                  </div>
                )}

                {/* Subscription Tab */}
                {activeTab === 'subscription' && (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                        <Crown className="w-5 h-5" />
                        Subscription Management
                      </h2>
                      {isCleanerPremium && <PremiumBadge />}
                    </div>

                    {hasSubscription && subscription ? (
                      <div className="space-y-4">
                        <Card className="bg-emerald-50 border-emerald-200">
                          <CardContent className="p-6">
                            <div className="flex items-center justify-between mb-4">
                              <div>
                                <h3 className="text-lg font-semibold text-gray-900 mb-1">
                                  Subscription {subscription.tier === 'premium' ? 'Premium' : 'Basic'} Aktif
                                </h3>
                                <p className="text-sm text-gray-600">
                                  Berlaku hingga {new Date(subscription.endDate).toLocaleDateString('id-ID', {
                                    year: 'numeric',
                                    month: 'long',
                                    day: 'numeric'
                                  })}
                                </p>
                              </div>
                            </div>
                            <div className="space-y-3">
                              <div className="flex items-center justify-between text-sm">
                                <span className="text-gray-600">Auto Renew</span>
                                <span className={`font-medium ${subscription.autoRenew ? 'text-emerald-600' : 'text-gray-600'}`}>
                                  {subscription.autoRenew ? 'Aktif' : 'Tidak Aktif'}
                                </span>
                              </div>
                              <div className="flex gap-3">
                                <Button
                                  className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white"
                                  onClick={() => navigate('/cleaner/subscription')}
                                >
                                  Kelola Subscription
                                  <ArrowRight className="w-4 h-4 ml-2" />
                                </Button>
                                {subscription.tier === 'basic' && (
                                  <Button
                                    variant="outline"
                                    className="flex-1"
                                    onClick={() => navigate('/cleaner/subscription')}
                                  >
                                    Upgrade ke Premium
                                  </Button>
                                )}
                              </div>
                              <Button
                                variant="outline"
                                className="w-full text-red-600 hover:text-red-700 hover:bg-red-50"
                                onClick={() => {
                                  if (window.confirm('Apakah Anda yakin ingin membatalkan subscription? Subscription akan tetap aktif hingga periode berakhir.')) {
                                    cancelSubscription(user?.id || '', 'cleaner', user?.email)
                                    showSuccess('Subscription telah dibatalkan')
                                    const sub = getSubscription(user?.id || '', 'cleaner', user?.email)
                                    setSubscription(sub)
                                    setHasSubscription(hasActiveSubscription(user?.id || '', 'cleaner', user?.email))
                                  }
                                }}
                              >
                                Batalkan Subscription
                              </Button>
                            </div>
                          </CardContent>
                        </Card>

                        {/* Boost History */}
                        <Card>
                          <CardContent className="p-6">
                            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                              <TrendingUp className="w-5 h-5" />
                              Boost History
                            </h3>
                            {boostHistory.length > 0 ? (
                              <div className="space-y-3">
                                {boostHistory.map((boost) => (
                                  <div key={boost.id} className="p-4 bg-gray-50 rounded-lg">
                                    <div className="flex items-center justify-between mb-2">
                                      <span className="font-medium text-gray-900">
                                        Boost {boost.duration} hari
                                      </span>
                                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                        boost.status === 'active' ? 'bg-emerald-100 text-emerald-700' :
                                        boost.status === 'expired' ? 'bg-gray-100 text-gray-700' :
                                        'bg-red-100 text-red-700'
                                      }`}>
                                        {boost.status === 'active' ? 'Aktif' : boost.status === 'expired' ? 'Expired' : 'Dibatalkan'}
                                      </span>
                                    </div>
                                    <div className="flex items-center justify-between text-sm text-gray-600">
                                      <span>
                                        {new Date(boost.startDate).toLocaleDateString('id-ID')} - {new Date(boost.endDate).toLocaleDateString('id-ID')}
                                      </span>
                                      <span className="font-medium">{formatCurrency(boost.price)}</span>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <p className="text-sm text-gray-600 text-center py-4">
                                Belum ada boost yang pernah dibeli
                              </p>
                            )}
                          </CardContent>
                        </Card>
                      </div>
                    ) : (
                      <Card className="bg-amber-50 border-amber-200">
                        <CardContent className="p-6 text-center">
                          <Crown className="w-12 h-12 text-amber-600 mx-auto mb-4" />
                          <h3 className="text-lg font-semibold text-gray-900 mb-2">
                            Belum Ada Subscription
                          </h3>
                          <p className="text-sm text-gray-600 mb-4">
                            Dapatkan benefit eksklusif dengan subscribe sekarang!
                          </p>
                          <Button
                            className="bg-amber-600 hover:bg-amber-700 text-white"
                            onClick={() => navigate('/cleaner/subscription')}
                          >
                            Lihat Plans
                            <ArrowRight className="w-4 h-4 ml-2" />
                          </Button>
                        </CardContent>
                      </Card>
                    )}
                  </div>
                )}

                {activeTab !== 'subscription' && (
                  <div className="pt-6 border-t mt-6">
                    <Button onClick={() => showSuccess('Pengaturan berhasil disimpan!')} className="bg-emerald-600 hover:bg-emerald-700 text-white">
                      Simpan Pengaturan
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </CleanerLayout>
  )
}

export default CleanerSettings
