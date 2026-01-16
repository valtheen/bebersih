import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import UserLayout from '../../components/user/UserLayout'
import { Card, CardContent } from '../../components/ui/card'
import { Button } from '../../components/ui/button'
import { Badge } from '../../components/ui/badge'
import { Home, Car, Building, Sparkles, Star, CheckCircle2, Clock, ArrowRight } from 'lucide-react'
import { getServiceById, ServiceSummary, ServicePackage } from '../../lib/servicesStorage'
import { formatCurrency } from '../../lib/settingsStorage'

const ServiceDetails = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [service, setService] = useState<ServiceSummary | null>(null)
  const [selectedPackage, setSelectedPackage] = useState<ServicePackage | null>(null)

  useEffect(() => {
    if (id) {
      const serviceId = parseInt(id)
      const foundService = getServiceById(serviceId)
      if (foundService) {
        setService(foundService)
        // Set default selected package (popular or first one)
        if (foundService.packages && foundService.packages.length > 0) {
          const popularPackage = foundService.packages.find(p => p.popular)
          setSelectedPackage(popularPackage || foundService.packages[0])
        }
      }
    }
  }, [id])

  // Get icon based on category
  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'Home':
        return { icon: Home, iconColor: 'text-sky-600', bgColor: 'bg-sky-100' }
      case 'Vehicle':
        return { icon: Car, iconColor: 'text-emerald-600', bgColor: 'bg-emerald-100' }
      case 'Commercial':
        return { icon: Building, iconColor: 'text-purple-600', bgColor: 'bg-purple-100' }
      case 'Specialty':
        return { icon: Sparkles, iconColor: 'text-amber-600', bgColor: 'bg-amber-100' }
      default:
        return { icon: Home, iconColor: 'text-gray-600', bgColor: 'bg-gray-100' }
    }
  }

  const handleBookNow = () => {
    if (service && selectedPackage) {
      navigate(`/user/booking?service=${service.id}&package=${selectedPackage.name}&price=${selectedPackage.price}&duration=${selectedPackage.duration}`)
    } else if (service) {
      navigate(`/user/booking?service=${service.id}`)
    }
  }

  if (!service) {
    return (
      <UserLayout>
        <div className="flex items-center justify-center h-64">
          <p className="text-gray-500">Layanan tidak ditemukan</p>
        </div>
      </UserLayout>
    )
  }

  const { icon: CategoryIcon, iconColor, bgColor } = getCategoryIcon(service.category)
  
  // Sort packages by duration (faster = more expensive, so sort by durationHours ascending)
  // If no packages, create default packages based on service
  // IMPORTANT: More expensive = faster (shorter duration)
  const sortedPackages = service.packages && service.packages.length > 0
    ? [...service.packages].sort((a, b) => {
        // Sort by durationHours ascending (faster first = more expensive first)
        return a.durationHours - b.durationHours
      })
    : [
        // Default packages if service doesn't have packages defined
        // Express: Fastest = Most Expensive (1.8x base price)
        { name: 'Express', price: Math.round(service.priceNumber * 1.8), duration: '1-2 jam', durationHours: 1.5, features: ['Pembersihan cepat dengan hasil maksimal', 'Prioritas tinggi'] },
        // Standard: Normal speed = Base price
        { name: 'Standard', price: service.priceNumber, duration: service.duration || '2-3 jam', durationHours: 2.5, popular: true, features: ['Pembersihan standar lengkap'] },
        // Thorough: Slower = Cheaper than Express but more thorough (1.2x base price)
        { name: 'Thorough', price: Math.round(service.priceNumber * 1.2), duration: '3-4 jam', durationHours: 3.5, features: ['Pembersihan menyeluruh dan detail', 'Termasuk area tersembunyi'] },
        // Premium: Longest = Most comprehensive but not most expensive (1.5x base price)
        { name: 'Premium', price: Math.round(service.priceNumber * 1.5), duration: '4-5 jam', durationHours: 4.5, features: ['Pembersihan premium dengan perawatan khusus', 'Produk premium', 'Garansi kepuasan'] },
      ]

  const reviews = [
    { name: 'Budi Santoso', rating: 5, comment: 'Pelayanan sangat memuaskan!', date: '2024-01-10' },
    { name: 'Sarah Wilson', rating: 5, comment: 'Cleaner sangat profesional dan rapi.', date: '2024-01-08' },
    { name: 'Michael Brown', rating: 4, comment: 'Hasilnya bagus, harga juga reasonable.', date: '2024-01-05' },
  ]

  return (
    <UserLayout>
      <div className="space-y-6">
        <div>
          <Link to="/user/services" className="text-emerald-600 hover:text-emerald-700 text-sm mb-2 inline-block">
            ← Kembali ke Layanan
          </Link>
          <h1 className="text-2xl font-bold text-gray-900">{service.name}</h1>
          <p className="text-gray-600">{service.category} Cleaning</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Service Image/Icon */}
            <Card>
              <CardContent className="p-8">
                <div className={`w-full h-64 bg-gradient-to-br ${bgColor} rounded-xl flex items-center justify-center mb-6`}>
                  <CategoryIcon className={`w-32 h-32 ${iconColor}`} />
                </div>
                <div className="flex items-center gap-4 mb-4">
                  <div className="flex items-center gap-1">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-5 h-5 ${
                          i < Math.floor(service.rating || 4.8)
                            ? 'fill-amber-400 text-amber-400'
                            : 'fill-gray-200 text-gray-200'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-gray-600">
                    {service.rating || 4.8} ({service.reviews || 0} reviews)
                  </span>
                </div>
                <p className="text-gray-700 leading-relaxed">
                  {service.description || 'Layanan kebersihan profesional dengan standar tinggi.'}
                </p>
              </CardContent>
            </Card>

            {/* Features */}
            {service.features && service.features.length > 0 && (
              <Card>
                <CardContent className="p-6">
                  <h2 className="text-lg font-bold text-gray-900 mb-4">Yang Termasuk</h2>
                  <div className="grid md:grid-cols-2 gap-3">
                    {service.features.map((feature, index) => (
                      <div key={index} className="flex items-center gap-3">
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                        <span className="text-gray-700">{feature}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Reviews */}
            <Card>
              <CardContent className="p-6">
                <h2 className="text-lg font-bold text-gray-900 mb-4">Ulasan Pelanggan</h2>
                <div className="space-y-4">
                  {reviews.map((review, index) => (
                    <div key={index} className="border-b border-gray-200 pb-4 last:border-0 last:pb-0">
                      <div className="flex items-center justify-between mb-2">
                        <div>
                          <p className="font-medium text-gray-900">{review.name}</p>
                          <div className="flex items-center gap-1 mt-1">
                            {[...Array(5)].map((_, i) => (
                              <Star
                                key={i}
                                className={`w-4 h-4 ${
                                  i < review.rating
                                    ? 'fill-amber-400 text-amber-400'
                                    : 'fill-gray-200 text-gray-200'
                                }`}
                              />
                            ))}
                          </div>
                        </div>
                        <span className="text-sm text-gray-500">{review.date}</span>
                      </div>
                      <p className="text-gray-700">{review.comment}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Pricing Tiers with Tabs */}
            <Card>
              <CardContent className="p-6">
                <h2 className="text-lg font-bold text-gray-900 mb-4">Pilih Paket</h2>
                {sortedPackages.length > 0 ? (
                  <div className="space-y-3">
                    {sortedPackages.map((pkg, index) => {
                      const isSelected = selectedPackage?.name === pkg.name
                      return (
                        <div
                          key={index}
                          onClick={() => setSelectedPackage(pkg)}
                          className={`p-4 rounded-xl border-2 transition cursor-pointer ${
                            isSelected
                              ? 'border-emerald-500 bg-emerald-50'
                              : pkg.popular
                              ? 'border-emerald-300 bg-emerald-50/50'
                              : 'border-gray-200 hover:border-gray-300'
                          }`}
                        >
                          <div className="flex items-start justify-between mb-2">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <h3 className="font-semibold text-gray-900">{pkg.name}</h3>
                                {pkg.popular && (
                                  <Badge className="bg-emerald-600 text-white text-xs">POPULER</Badge>
                                )}
                              </div>
                              {pkg.features && pkg.features.length > 0 && (
                                <ul className="text-xs text-gray-600 mt-1 space-y-1">
                                  {pkg.features.map((feature, idx) => (
                                    <li key={idx} className="flex items-start gap-1">
                                      <span className="text-emerald-600">•</span>
                                      <span>{feature}</span>
                                    </li>
                                  ))}
                                </ul>
                              )}
                            </div>
                            <div className="text-right ml-3">
                              <p className="text-lg font-bold text-emerald-600">
                                {formatCurrency(pkg.price)}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 text-sm text-gray-600 mt-2">
                            <Clock className="w-4 h-4" />
                            <span>{pkg.duration}</span>
                            {pkg.durationHours < 2 && (
                              <Badge variant="outline" className="ml-2 text-xs border-orange-300 text-orange-600">
                                Cepat
                              </Badge>
                            )}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                ) : (
                  <div className="text-center py-4">
                    <p className="text-gray-500 text-sm">Paket tidak tersedia</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* CTA Button */}
            <Button 
              onClick={handleBookNow}
              disabled={!selectedPackage}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-3 text-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Pesan Sekarang
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>

            {/* Service Info */}
            <Card>
              <CardContent className="p-6">
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <Clock className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="text-sm font-medium text-gray-900">Durasi</p>
                      <p className="text-sm text-gray-600">
                        {selectedPackage?.duration || service.duration}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Star className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="text-sm font-medium text-gray-900">Rating</p>
                      <p className="text-sm text-gray-600">
                        {service.rating || 4.8} dari {service.reviews || 0} ulasan
                      </p>
                    </div>
                  </div>
                  {selectedPackage && (
                    <div className="pt-3 border-t border-gray-200">
                      <p className="text-sm font-medium text-gray-900 mb-1">Paket Terpilih</p>
                      <p className="text-sm text-emerald-600 font-semibold">
                        {selectedPackage.name} - {formatCurrency(selectedPackage.price)}
                      </p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </UserLayout>
  )
}

export default ServiceDetails
