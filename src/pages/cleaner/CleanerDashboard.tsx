import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import CleanerLayout from '../../components/cleaner/CleanerLayout'
import { Card, CardContent } from '../../components/ui/card'
import { Button } from '../../components/ui/button'
import { Calendar, DollarSign, Star, Briefcase, ArrowRight, Crown, TrendingUp } from 'lucide-react'
import { useAuth } from '../../components/shared/AuthContext'
import { getPendingRequests, getRequestsByCleanerId } from '../../lib/requestsStorage'
import { getWallet, initializeWallet } from '../../lib/walletStorage'
import { getCleaners } from '../../lib/cleanersStorage'
import { formatCurrency } from '../../lib/settingsStorage'
import { getSubscription, hasActiveSubscription, isPremium } from '../../lib/subscriptionsStorage'
import { getBoostByCleanerId } from '../../lib/boostsStorage'
import PremiumBadge from '../../components/shared/PremiumBadge'
import BoostModal from '../../components/cleaner/BoostModal'

const CleanerDashboard = () => {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [stats, setStats] = useState({
    jobsToday: 0,
    monthlyEarnings: 0,
    rating: 4.9,
    totalJobs: 0,
  })
  const [availableRequests, setAvailableRequests] = useState<any[]>([])
  const [upcomingJobs, setUpcomingJobs] = useState<any[]>([])
  const [subscription, setSubscription] = useState<any>(null)
  const [isCleanerPremium, setIsCleanerPremium] = useState(false)
  const [hasSubscription, setHasSubscription] = useState(false)
  const [activeBoost, setActiveBoost] = useState<any>(null)
  const [showBoostModal, setShowBoostModal] = useState(false)

  useEffect(() => {
    if (!user) return

    const loadDashboardData = () => {
      // Get cleaner's jobs
      const cleanerJobs = getRequestsByCleanerId(user.id, user.email)
      const today = new Date().toISOString().split('T')[0]
      
      // Jobs today (accepted or in-progress scheduled for today)
      const jobsTodayCount = cleanerJobs.filter(job => 
        (job.status === 'accepted' || job.status === 'in-progress') && 
        job.date === today
      ).length

      // Total completed jobs
      const totalCompletedJobs = cleanerJobs.filter(job => job.status === 'completed').length

      // Get cleaner data for rating and totalJobs (search by email or name)
      const allCleaners = getCleaners()
      const cleanerData = allCleaners.find(c => 
        c.email === user.email || c.name === user.name
      )
      const cleanerRating = cleanerData?.rating || 4.9
      const cleanerTotalJobs = cleanerData?.totalJobs || totalCompletedJobs

      // Calculate monthly earnings from wallet
      const wallet = getWallet(user.id, user.email) || initializeWallet(user.id, 'cleaner', 0, user.email)
      const currentMonth = new Date().getMonth()
      const currentYear = new Date().getFullYear()
      
      const monthlyEarnings = wallet.transactions
        .filter(txn => {
          const txnDate = new Date(txn.timestamp)
          return txn.type === 'credit' && 
                 txn.status === 'completed' &&
                 txnDate.getMonth() === currentMonth &&
                 txnDate.getFullYear() === currentYear
        })
        .reduce((sum, txn) => sum + txn.amount, 0)

      setStats({
        jobsToday: jobsTodayCount,
        monthlyEarnings,
        rating: cleanerRating,
        totalJobs: cleanerTotalJobs,
      })

      // Get available requests (pending, limit 3)
      const pendingRequests = getPendingRequests()
        .slice(0, 3)
        .map(req => ({
          id: req.id,
          title: req.serviceType || 'Pembersihan',
          customer: req.userName,
          date: req.date,
          time: req.time,
          budget: formatCurrency(parseInt(req.budget) || 0),
          distance: 'Calculating...',
          interestedCount: req.interestedCleaners?.length || 0,
        }))
      setAvailableRequests(pendingRequests)

      // Get upcoming jobs for today (accepted or in-progress, limit 3)
      const todayJobs = cleanerJobs
        .filter(job => 
          (job.status === 'accepted' || job.status === 'in-progress') && 
          job.date === today
        )
        .slice(0, 3)
        .map(job => ({
          id: job.id,
          service: job.serviceType,
          customer: job.userName,
          date: job.date,
          time: job.time,
          amount: formatCurrency(parseInt(job.budget) || 0),
        }))
      setUpcomingJobs(todayJobs)

      // Load subscription status
      const sub = getSubscription(user.id, 'cleaner', user.email)
      setSubscription(sub)
      setIsCleanerPremium(isPremium(user.id, 'cleaner', user.email))
      setHasSubscription(hasActiveSubscription(user.id, 'cleaner', user.email))

      // Load active boost
      const boost = getBoostByCleanerId(user.id, user.email)
      setActiveBoost(boost)
    }

    loadDashboardData()

    // Listen for updates
    const handleUpdate = () => {
      loadDashboardData()
    }
    window.addEventListener('requestsUpdated', handleUpdate)
    window.addEventListener('storage', handleUpdate)
    window.addEventListener('walletUpdated', handleUpdate)
    window.addEventListener('cleanersUpdated', handleUpdate)
    window.addEventListener('subscriptionUpdated', handleUpdate)
    window.addEventListener('boostsUpdated', handleUpdate)

    return () => {
      window.removeEventListener('requestsUpdated', handleUpdate)
      window.removeEventListener('storage', handleUpdate)
      window.removeEventListener('walletUpdated', handleUpdate)
      window.removeEventListener('cleanersUpdated', handleUpdate)
      window.removeEventListener('subscriptionUpdated', handleUpdate)
      window.removeEventListener('boostsUpdated', handleUpdate)
    }
  }, [user])

  const statsData = [
    { label: 'Jobs Hari Ini', value: stats.jobsToday.toString(), icon: Calendar, color: 'bg-blue-500' },
    { label: 'Pendapatan Bulan Ini', value: formatCurrency(stats.monthlyEarnings), icon: DollarSign, color: 'bg-emerald-500' },
    { label: 'Rating', value: stats.rating.toFixed(1), icon: Star, color: 'bg-amber-500' },
    { label: 'Total Jobs', value: stats.totalJobs.toString(), icon: Briefcase, color: 'bg-purple-500' },
  ]

  return (
    <CleanerLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
            <p className="text-gray-600">Selamat datang kembali, {user?.name || 'Cleaner'}!</p>
          </div>
          <div className="flex items-center gap-3">
            {isCleanerPremium && <PremiumBadge />}
            <Button
              onClick={() => setShowBoostModal(true)}
              className="bg-purple-600 hover:bg-purple-700 text-white"
            >
              <TrendingUp className="w-4 h-4 mr-2" />
              Boost Profile
            </Button>
          </div>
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
                      Dapatkan prioritas listing, analytics lengkap, dan diskon 50% untuk boost & verification
                    </p>
                  </div>
                </div>
                <Link to="/cleaner/subscription">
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
                <Link to="/cleaner/subscription">
                  <Button variant="outline">Kelola</Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Active Boost Status */}
        {activeBoost && (
          <Card className="bg-purple-50 border-purple-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-purple-500 rounded-xl flex items-center justify-center">
                    <TrendingUp className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-1">
                      Profile Boost Aktif
                    </h3>
                    <p className="text-sm text-gray-600">
                      Boost aktif hingga {new Date(activeBoost.endDate).toLocaleDateString('id-ID', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </p>
                  </div>
                </div>
                <Button
                  variant="outline"
                  onClick={() => setShowBoostModal(true)}
                >
                  Boost Lagi
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Stats Cards */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {statsData.map((stat, index) => {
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

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Available Requests */}
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-gray-900">Request Tersedia</h2>
                <Link to="/cleaner/jobs/requests">
                  <Button variant="outline" size="sm">
                    Lihat Semua
                    <ArrowRight className="w-4 h-4 ml-1" />
                  </Button>
                </Link>
              </div>
              <div className="space-y-3">
                {availableRequests.length > 0 ? (
                  availableRequests.map((request) => (
                    <div key={request.id} className="p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex-1">
                          <p className="font-medium text-gray-900">{request.title}</p>
                          <p className="text-sm text-gray-600">{request.customer}</p>
                        </div>
                        <p className="text-sm font-bold text-emerald-600">{request.budget}</p>
                      </div>
                      <div className="flex items-center gap-4 text-xs text-gray-500 mb-2">
                        <span>{request.date} {request.time}</span>
                        {request.distance && (
                          <>
                            <span>•</span>
                            <span>{request.distance}</span>
                          </>
                        )}
                      </div>
                      <p className="text-xs text-emerald-600 mb-3">
                        {request.interestedCount} cleaner tertarik
                      </p>
                      <div className="flex gap-2">
                        <Button 
                          size="sm" 
                          className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white"
                          onClick={() => navigate(`/cleaner/jobs/requests`)}
                        >
                          Ambil Request
                        </Button>
                        <Button 
                          size="sm" 
                          variant="outline" 
                          className="flex-1"
                          onClick={() => navigate(`/cleaner/jobs/requests`)}
                        >
                          Detail
                        </Button>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <p>Tidak ada request tersedia saat ini</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Upcoming Jobs */}
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-gray-900">Pesanan Hari Ini</h2>
                <Link to="/cleaner/jobs">
                  <Button variant="outline" size="sm">
                    Lihat Semua
                    <ArrowRight className="w-4 h-4 ml-1" />
                  </Button>
                </Link>
              </div>
              <div className="space-y-3">
                {upcomingJobs.length > 0 ? (
                  upcomingJobs.map((job) => (
                    <div key={job.id} className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <p className="font-medium text-gray-900">{job.service}</p>
                          <p className="text-sm text-gray-600">{job.customer}</p>
                        </div>
                        <p className="text-sm font-bold text-emerald-600">{job.amount}</p>
                      </div>
                      <div className="text-xs text-gray-500 mb-3">
                        {job.date} {job.time}
                      </div>
                      <Button 
                        size="sm" 
                        variant="outline" 
                        className="w-full"
                        onClick={() => navigate(`/cleaner/jobs/${job.id}`)}
                      >
                        Lihat Detail
                      </Button>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <p>Tidak ada pesanan untuk hari ini</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Boost Modal */}
        {showBoostModal && (
          <BoostModal
            onClose={() => setShowBoostModal(false)}
            onSuccess={() => {
              setShowBoostModal(false)
              const boost = getBoostByCleanerId(user?.id || '', user?.email)
              setActiveBoost(boost)
            }}
          />
        )}
      </div>
    </CleanerLayout>
  )
}

export default CleanerDashboard
