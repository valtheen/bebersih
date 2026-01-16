import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import UserLayout from '../../components/user/UserLayout'
import { Card, CardContent } from '../../components/ui/card'
import { Button } from '../../components/ui/button'
import { Home, Car, ShoppingCart, Calendar, ArrowRight, Star, Crown } from 'lucide-react'
import { useAuth } from '../../components/shared/AuthContext'
import { getActiveServices } from '../../lib/servicesStorage'
import { formatCurrency } from '../../lib/settingsStorage'
import { getSubscription, hasActiveSubscription, isPremium } from '../../lib/subscriptionsStorage'
import PremiumBadge from '../../components/shared/PremiumBadge'

const UserDashboard = () => {
  const { user } = useAuth()
  const [services, setServices] = useState(() => {
    try {
      return getActiveServices()
    } catch (error) {
      console.error('Error loading services:', error)
      return []
    }
  })
  const [subscription, setSubscription] = useState<any>(null)
  const [isUserPremium, setIsUserPremium] = useState(false)
  const [hasSubscription, setHasSubscription] = useState(false)

  useEffect(() => {
    if (user) {
      const sub = getSubscription(user.id, 'user', user.email)
      setSubscription(sub)
      setIsUserPremium(isPremium(user.id, 'user', user.email))
      setHasSubscription(hasActiveSubscription(user.id, 'user', user.email))
    }
  }, [user])

  // Listen for service updates
  useEffect(() => {
    const handleServiceUpdate = () => {
      try {
        setServices(getActiveServices())
      } catch (error) {
        console.error('Error updating services:', error)
      }
    }

    window.addEventListener('servicesUpdated', handleServiceUpdate)
    window.addEventListener('storage', handleServiceUpdate)

    try {
      setServices(getActiveServices())
    } catch (error) {
      console.error('Error loading services:', error)
    }

    return () => {
      window.removeEventListener('servicesUpdated', handleServiceUpdate)
      window.removeEventListener('storage', handleServiceUpdate)
    }
  }, [])

  const stats = [
    { label: 'Total Pesanan', value: '12', icon: ShoppingCart, color: 'bg-blue-500' },
    { label: 'Pesanan Aktif', value: '3', icon: Calendar, color: 'bg-emerald-500' },
    { label: 'Total Pengeluaran', value: 'Rp 3.2M', icon: ShoppingCart, color: 'bg-amber-500' },
  ]

  const recentOrders = [
    { id: 'ORD-001', service: 'Home Cleaning', date: '2024-01-15', status: 'Completed', amount: 'Rp 280,000', cleaner: 'Maria Santos' },
    { id: 'ORD-002', service: 'Car Wash', date: '2024-01-10', status: 'In Progress', amount: 'Rp 150,000', cleaner: 'Robert Kim' },
    { id: 'ORD-003', service: 'Deep Cleaning', date: '2024-01-08', status: 'Pending', amount: 'Rp 450,000', cleaner: 'Linda Chen' },
  ]

  // Get top 2 services for quick access
  const getRecommendedServices = () => {
    if (services.length === 0) {
      return [
        { name: 'Home Cleaning', price: 'Mulai 99K', icon: Home, color: 'bg-sky-100', iconColor: 'text-sky-600' },
        { name: 'Vehicle Wash', price: 'Mulai 49K', icon: Car, color: 'bg-emerald-100', iconColor: 'text-emerald-600' }
      ]
    }
    
    return services.slice(0, 2).map(service => {
      const isHome = service.category === 'Home'
      const isVehicle = service.category === 'Vehicle'
      // Parse price if priceNumber doesn't exist
      const priceNum = service.priceNumber || parseInt(service.price.replace(/Rp\s*/gi, '').replace(/\./g, '').split(',')[0]) || 0
      return {
        name: service.name,
        price: formatCurrency(priceNum),
        icon: isHome ? Home : isVehicle ? Car : Home,
        color: isHome ? 'bg-sky-100' : isVehicle ? 'bg-emerald-100' : 'bg-blue-100',
        iconColor: isHome ? 'text-sky-600' : isVehicle ? 'text-emerald-600' : 'text-blue-600',
      }
    })
  }

  const recommendedServices = getRecommendedServices()

  const getStatusBadge = (status: string) => {
    const styles = {
      'Completed': 'bg-green-100 text-green-800',
      'In Progress': 'bg-blue-100 text-blue-800',
      'Pending': 'bg-gray-100 text-gray-800',
    }
    return styles[status as keyof typeof styles] || 'bg-gray-100 text-gray-800'
  }

  return (
    <UserLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
            <p className="text-gray-600">Selamat datang kembali, {user?.name || 'User'}!</p>
          </div>
          {isUserPremium && <PremiumBadge />}
        </div>

        {/* Subscription CTA Banner */}
        {!hasSubscription && (
          <Card className="bg-gradient-to-r from-amber-50 to-amber-100 border-amber-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-amber-500 rounded-xl flex items-center justify-center">
                    <Crown className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-1">
                      Upgrade ke Premium
                    </h3>
                    <p className="text-sm text-gray-600">
                      Dapatkan gratis service fee, diskon 10%, dan benefit eksklusif lainnya
                    </p>
                  </div>
                </div>
                <Link to="/user/subscription">
                  <Button className="bg-amber-600 hover:bg-amber-700 text-white">
                    Upgrade Sekarang
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Subscription Status */}
        {hasSubscription && subscription && (
          <Card className="bg-emerald-50 border-emerald-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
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
                <Link to="/user/subscription">
                  <Button variant="outline">Kelola</Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Stats Cards */}
        <div className="grid md:grid-cols-3 gap-6">
          {stats.map((stat, index) => {
            const Icon = stat.icon
            return (
              <Card key={index}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600 mb-1">{stat.label}</p>
                      <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                    </div>
                    <div className={`w-12 h-12 ${stat.color} rounded-xl flex items-center justify-center`}>
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>

        {/* Quick Actions */}
        {recommendedServices.length > 0 && (
          <div className="grid md:grid-cols-2 gap-6">
            {recommendedServices.map((service, index) => {
              const Icon = service.icon
              return (
                <Card key={index} className="hover:shadow-lg transition cursor-pointer">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-4">
                      <div className={`w-12 h-12 ${service.color} rounded-xl flex items-center justify-center`}>
                        <Icon className={`w-6 h-6 ${service.iconColor}`} />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900">{service.name}</h3>
                        <p className="text-sm text-gray-600">{service.price}</p>
                      </div>
                      <Link to="/user/services">
                        <Button className="bg-emerald-600 hover:bg-emerald-700 text-white">
                          Pesan
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        )}

        {/* Recent Orders */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-gray-900">Pesanan Terbaru</h2>
              <Link to="/user/orders" className="text-emerald-600 hover:text-emerald-700 text-sm font-medium flex items-center gap-1">
                Lihat Semua
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="space-y-4">
              {recentOrders.map((order) => (
                <div key={order.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <p className="font-medium text-gray-900">{order.service}</p>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusBadge(order.status)}`}>
                        {order.status}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-gray-600">
                      <span>{order.date}</span>
                      <span>•</span>
                      <span>{order.cleaner}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-gray-900">{order.amount}</p>
                    <Link to={`/user/orders/${order.id}`} className="text-xs text-emerald-600 hover:text-emerald-700">
                      Lihat Detail
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Quick Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4">
          <Link to="/user/requests/create" className="flex-1">
            <Button className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-3">
              <ShoppingCart className="w-5 h-5 mr-2" />
              Buat Request Pembersihan
            </Button>
          </Link>
          <Link to="/user/requests" className="flex-1">
            <Button variant="outline" className="w-full py-3">
              <Calendar className="w-5 h-5 mr-2" />
              Request Saya
            </Button>
          </Link>
        </div>
      </div>
    </UserLayout>
  )
}

export default UserDashboard
