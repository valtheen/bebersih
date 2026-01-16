import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import UserLayout from '../../components/user/UserLayout'
import { Card, CardContent } from '../../components/ui/card'
import { Button } from '../../components/ui/button'
import { Settings, Bell, Shield, CreditCard, Globe, Lock, Plus, User, Mail, Phone, Crown, ArrowRight } from 'lucide-react'
import { useAuth } from '../../components/shared/AuthContext'
import { addNotification } from '../../lib/notificationsStorage'
import { useToast } from '../../components/shared/ToastProvider'
import { getSubscription, hasActiveSubscription, isPremium, cancelSubscription } from '../../lib/subscriptionsStorage'
import { formatCurrency } from '../../lib/settingsStorage'
import PremiumBadge from '../../components/shared/PremiumBadge'

const UserSettings = () => {
  const { user, updateUser } = useAuth()
  const { showSuccess } = useToast()
  const [activeTab, setActiveTab] = useState('general')
  const [profileData, setProfileData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
  })
  const [settings, setSettings] = useState({
    language: 'id',
    timezone: 'Asia/Jakarta',
    emailNotifications: true,
    smsNotifications: false,
    pushNotifications: true,
  })

  const tabs = [
    { id: 'general', label: 'General', icon: Settings },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'security', label: 'Security', icon: Shield },
    { id: 'payment', label: 'Payment', icon: CreditCard },
    { id: 'subscription', label: 'Subscription', icon: Crown },
  ]

  const navigate = useNavigate()
  const [subscription, setSubscription] = useState<any>(null)
  const [hasSubscription, setHasSubscription] = useState(false)
  const [isUserPremium, setIsUserPremium] = useState(false)

  // Update profile data when user changes
  useEffect(() => {
    if (user) {
      setProfileData({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
      })

      // Load subscription status
      const sub = getSubscription(user.id, 'user', user.email)
      setSubscription(sub)
      setHasSubscription(hasActiveSubscription(user.id, 'user', user.email))
      setIsUserPremium(isPremium(user.id, 'user', user.email))
    }
  }, [user])

  // Listen for subscription updates
  useEffect(() => {
    const handleSubscriptionUpdate = () => {
      if (user) {
        const sub = getSubscription(user.id, 'user', user.email)
        setSubscription(sub)
        setHasSubscription(hasActiveSubscription(user.id, 'user', user.email))
        setIsUserPremium(isPremium(user.id, 'user', user.email))
      }
    }

    window.addEventListener('subscriptionUpdated', handleSubscriptionUpdate)
    return () => window.removeEventListener('subscriptionUpdated', handleSubscriptionUpdate)
  }, [user])

  const handleSave = () => {
    if (!user) return
    
    // Update user profile if in general tab
    if (activeTab === 'general') {
      updateUser({
        name: profileData.name,
        email: profileData.email,
        phone: profileData.phone,
      })
      
      // Add notification for profile update
      addNotification({
        type: 'user',
        title: 'Profil Diperbarui',
        message: `Profil Anda telah berhasil diperbarui dari Pengaturan.`,
        role: 'user',
      })
    } else {
      // Add notification for settings update
      addNotification({
        type: 'system',
        title: 'Pengaturan Diperbarui',
        message: `Pengaturan ${activeTab === 'notifications' ? 'Notifikasi' : activeTab === 'security' ? 'Keamanan' : 'Pembayaran'} telah berhasil diperbarui.`,
        role: 'user',
      })
    }
    
    // In production, save settings to API
    showSuccess('Pengaturan berhasil disimpan!')
  }

  return (
    <UserLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Pengaturan</h1>
          <p className="text-gray-600">Kelola pengaturan akun Anda</p>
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
                      <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                        <User className="w-4 h-4" />
                        Nama Lengkap
                      </label>
                      <input
                        type="text"
                        value={profileData.name}
                        onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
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
                        value={profileData.email}
                        onChange={(e) => setProfileData({ ...profileData, email: e.target.value })}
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
                        value={profileData.phone}
                        onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })}
                        placeholder="+62 812 3456 7890"
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Bahasa</label>
                      <select
                        value={settings.language}
                        onChange={(e) => setSettings({ ...settings, language: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      >
                        <option value="id">Bahasa Indonesia</option>
                        <option value="en">English</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Timezone</label>
                      <select
                        value={settings.timezone}
                        onChange={(e) => setSettings({ ...settings, timezone: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      >
                        <option value="Asia/Jakarta">Asia/Jakarta (WIB)</option>
                        <option value="Asia/Makassar">Asia/Makassar (WITA)</option>
                        <option value="Asia/Jayapura">Asia/Jayapura (WIT)</option>
                      </select>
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
                          <p className="font-medium text-gray-900">Email Notifications</p>
                          <p className="text-sm text-gray-600">Terima notifikasi via email</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={settings.emailNotifications}
                            onChange={(e) => setSettings({ ...settings, emailNotifications: e.target.checked })}
                            className="sr-only peer"
                          />
                          <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-emerald-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
                        </label>
                      </div>
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-gray-900">SMS Notifications</p>
                          <p className="text-sm text-gray-600">Terima notifikasi via SMS</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={settings.smsNotifications}
                            onChange={(e) => setSettings({ ...settings, smsNotifications: e.target.checked })}
                            className="sr-only peer"
                          />
                          <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-emerald-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
                        </label>
                      </div>
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-gray-900">Push Notifications</p>
                          <p className="text-sm text-gray-600">Terima notifikasi push</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={settings.pushNotifications}
                            onChange={(e) => setSettings({ ...settings, pushNotifications: e.target.checked })}
                            className="sr-only peer"
                          />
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
                      Payment Methods
                    </h2>
                    <div className="space-y-3">
                      <div className="p-4 border border-gray-200 rounded-xl flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <CreditCard className="w-6 h-6 text-gray-400" />
                          <div>
                            <p className="font-medium text-gray-900">**** **** **** 1234</p>
                            <p className="text-sm text-gray-600">Expires 12/24</p>
                          </div>
                        </div>
                        <span className="px-3 py-1 bg-emerald-100 text-emerald-700 text-xs rounded-full">Default</span>
                      </div>
                      <Button variant="outline" className="w-full">
                        <Plus className="w-4 h-4 mr-2" />
                        Tambah Metode Pembayaran
                      </Button>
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
                      {isUserPremium && <PremiumBadge />}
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
                                  onClick={() => navigate('/user/subscription')}
                                >
                                  Kelola Subscription
                                  <ArrowRight className="w-4 h-4 ml-2" />
                                </Button>
                                {subscription.tier === 'basic' && (
                                  <Button
                                    variant="outline"
                                    className="flex-1"
                                    onClick={() => navigate('/user/subscription')}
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
                                    cancelSubscription(user?.id || '', 'user', user?.email)
                                    showSuccess('Subscription telah dibatalkan')
                                    const sub = getSubscription(user?.id || '', 'user', user?.email)
                                    setSubscription(sub)
                                    setHasSubscription(hasActiveSubscription(user?.id || '', 'user', user?.email))
                                  }
                                }}
                              >
                                Batalkan Subscription
                              </Button>
                            </div>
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
                            onClick={() => navigate('/user/subscription')}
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
                    <Button onClick={handleSave} className="bg-emerald-600 hover:bg-emerald-700 text-white">
                      Simpan Pengaturan
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </UserLayout>
  )
}

export default UserSettings
