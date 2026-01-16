import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import UserLayout from '../../components/user/UserLayout'
import { Card, CardContent } from '../../components/ui/card'
import { Button } from '../../components/ui/button'
import { Check, Crown, Star, ArrowRight, X } from 'lucide-react'
import { useAuth } from '../../components/shared/AuthContext'
import { 
  getSubscription, 
  hasActiveSubscription, 
  isPremium,
  SUBSCRIPTION_PRICES,
  USER_BENEFITS,
  getSubscriptionPrice,
  getSubscriptionBenefits
} from '../../lib/subscriptionsStorage'
import { formatCurrency } from '../../lib/settingsStorage'
import PremiumBadge from '../../components/shared/PremiumBadge'

const SubscriptionPage = () => {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [subscription, setSubscription] = useState<any>(null)
  const [isActive, setIsActive] = useState(false)
  const [isUserPremium, setIsUserPremium] = useState(false)

  useEffect(() => {
    if (!user) return

    const sub = getSubscription(user.id, 'user', user.email)
    setSubscription(sub)
    setIsActive(hasActiveSubscription(user.id, 'user', user.email))
    setIsUserPremium(isPremium(user.id, 'user', user.email))
  }, [user])

  const handleSelectPlan = (tier: 'basic' | 'premium') => {
    const price = getSubscriptionPrice(tier, 'user')
    navigate(`/subscription/payment?tier=${tier}&role=user&price=${price}`)
  }

  const tiers = [
    {
      id: 'basic',
      name: 'Basic',
      price: SUBSCRIPTION_PRICES.user.basic,
      period: 'bulan',
      benefits: USER_BENEFITS.basic,
      popular: false,
      icon: Star,
      color: 'bg-blue-500',
    },
    {
      id: 'premium',
      name: 'Premium',
      price: SUBSCRIPTION_PRICES.user.premium,
      period: 'bulan',
      benefits: USER_BENEFITS.premium,
      popular: true,
      icon: Crown,
      color: 'bg-amber-500',
    },
  ]

  return (
    <UserLayout>
      <div className="space-y-6 max-w-6xl mx-auto">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Subscription Plans</h1>
            <p className="text-gray-600">Pilih plan yang sesuai dengan kebutuhan Anda</p>
          </div>
          {isUserPremium && (
            <PremiumBadge />
          )}
        </div>

        {/* Current Subscription Status */}
        {subscription && isActive && (
          <Card className="bg-emerald-50 border-emerald-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    Subscription Aktif: {subscription.tier === 'premium' ? 'Premium' : 'Basic'}
                  </h3>
                  <p className="text-sm text-gray-600">
                    Berlaku hingga {new Date(subscription.endDate).toLocaleDateString('id-ID', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </p>
                </div>
                <Button
                  variant="outline"
                  onClick={() => navigate('/user/settings')}
                >
                  Kelola Subscription
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Pricing Cards */}
        <div className="grid md:grid-cols-2 gap-6">
          {tiers.map((tier) => {
            const Icon = tier.icon
            const isCurrentTier = subscription?.tier === tier.id && isActive
            const isUpgrade = subscription?.tier === 'basic' && tier.id === 'premium' && isActive

            return (
              <Card
                key={tier.id}
                className={`relative ${tier.popular ? 'border-2 border-amber-500 shadow-lg' : ''} ${
                  isCurrentTier ? 'bg-emerald-50 border-emerald-500' : ''
                }`}
              >
                {tier.popular && (
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                    <span className="bg-amber-500 text-white px-4 py-1 rounded-full text-sm font-medium">
                      Paling Populer
                    </span>
                  </div>
                )}
                <CardContent className="p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className={`w-12 h-12 ${tier.color} rounded-xl flex items-center justify-center`}>
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">{tier.name}</h3>
                      {isCurrentTier && (
                        <span className="text-xs text-emerald-600 font-medium">Plan Aktif</span>
                      )}
                    </div>
                  </div>

                  <div className="mb-6">
                    <div className="flex items-baseline gap-2">
                      <span className="text-4xl font-bold text-gray-900">
                        {formatCurrency(tier.price)}
                      </span>
                      <span className="text-gray-600">/{tier.period}</span>
                    </div>
                  </div>

                  <ul className="space-y-3 mb-6">
                    {tier.benefits.map((benefit, index) => (
                      <li key={index} className="flex items-start gap-3">
                        <Check className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
                        <span className="text-gray-700">{benefit}</span>
                      </li>
                    ))}
                  </ul>

                  <Button
                    className={`w-full ${
                      isCurrentTier
                        ? 'bg-gray-400 cursor-not-allowed'
                        : isUpgrade
                        ? 'bg-amber-600 hover:bg-amber-700'
                        : 'bg-emerald-600 hover:bg-emerald-700'
                    } text-white`}
                    disabled={isCurrentTier}
                    onClick={() => handleSelectPlan(tier.id as 'basic' | 'premium')}
                  >
                    {isCurrentTier ? (
                      'Plan Aktif'
                    ) : isUpgrade ? (
                      <>
                        Upgrade ke Premium
                        <ArrowRight className="w-4 h-4 ml-2" />
                      </>
                    ) : (
                      <>
                        Pilih Plan
                        <ArrowRight className="w-4 h-4 ml-2" />
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>
            )
          })}
        </div>

        {/* FAQ Section */}
        <Card>
          <CardContent className="p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Pertanyaan Umum</h3>
            <div className="space-y-4">
              <div>
                <h4 className="font-semibold text-gray-900 mb-2">Apa perbedaan Basic dan Premium?</h4>
                <p className="text-sm text-gray-600">
                  Basic memberikan benefit gratis service fee dan diskon 5%, sedangkan Premium memberikan 
                  benefit lebih lengkap termasuk prioritas booking, free cancellation, dan diskon 50% untuk 
                  rush order & insurance.
                </p>
              </div>
              <div>
                <h4 className="font-semibold text-gray-900 mb-2">Apakah subscription auto-renew?</h4>
                <p className="text-sm text-gray-600">
                  Ya, subscription akan diperpanjang otomatis setiap bulan. Anda bisa membatalkan kapan saja 
                  di halaman Settings.
                </p>
              </div>
              <div>
                <h4 className="font-semibold text-gray-900 mb-2">Bisakah saya upgrade atau downgrade?</h4>
                <p className="text-sm text-gray-600">
                  Ya, Anda bisa upgrade dari Basic ke Premium kapan saja. Downgrade akan berlaku pada 
                  periode berikutnya.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </UserLayout>
  )
}

export default SubscriptionPage
