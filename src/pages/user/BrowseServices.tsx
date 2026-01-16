import { useState, useEffect } from 'react'
import UserLayout from '../../components/user/UserLayout'
import ServiceCard from '../../components/user/ServiceCard'
import { Search, Home, Car, Building, Sparkles } from 'lucide-react'
import { getActiveServices } from '../../lib/servicesStorage'
import { formatCurrency } from '../../lib/settingsStorage'

const BrowseServices = () => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [services, setServices] = useState(getActiveServices())

  // Listen for service updates
  useEffect(() => {
    const handleServiceUpdate = () => {
      setServices(getActiveServices())
    }

    window.addEventListener('servicesUpdated', handleServiceUpdate)
    window.addEventListener('storage', handleServiceUpdate)

    setServices(getActiveServices())

    return () => {
      window.removeEventListener('servicesUpdated', handleServiceUpdate)
      window.removeEventListener('storage', handleServiceUpdate)
    }
  }, [])

  const categories = [
    { id: 'all', label: 'Semua', icon: Sparkles },
    { id: 'home', label: 'Home', icon: Home },
    { id: 'vehicle', label: 'Vehicle', icon: Car },
    { id: 'commercial', label: 'Commercial', icon: Building },
    { id: 'specialty', label: 'Specialty', icon: Sparkles },
  ]

  // Map service category to icon and colors
  const getServiceIcon = (category: string) => {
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
        return { icon: Sparkles, iconColor: 'text-gray-600', bgColor: 'bg-gray-100' }
    }
  }

  // Transform services from storage to ServiceCard format
  const transformedServices = services.map(service => {
    const { icon, iconColor, bgColor } = getServiceIcon(service.category)
    return {
      id: service.id.toString(),
      name: service.name,
      category: service.category,
      price: formatCurrency(service.priceNumber),
      rating: 4.8, // Default rating, can be enhanced later
      reviews: 0, // Default reviews, can be enhanced later
      icon,
      iconColor,
      bgColor,
    }
  })

  const filteredServices = transformedServices.filter((service) => {
    const matchesCategory = selectedCategory === 'all' || service.category.toLowerCase() === selectedCategory.toLowerCase()
    const matchesSearch = service.name.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesCategory && matchesSearch
  })

  return (
    <UserLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Layanan</h1>
          <p className="text-gray-600">Pilih layanan kebersihan yang Anda butuhkan</p>
        </div>

        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Cari layanan..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        {/* Category Filters */}
        <div className="flex gap-3 overflow-x-auto pb-2">
          {categories.map((category) => {
            const Icon = category.icon
            return (
              <button
                key={category.id}
                onClick={() => setSelectedCategory(category.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition whitespace-nowrap ${
                  selectedCategory === category.id
                    ? 'bg-emerald-600 text-white'
                    : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
                }`}
              >
                <Icon className="w-5 h-5" />
                {category.label}
              </button>
            )
          })}
        </div>

        {/* Services Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredServices.map((service) => (
            <ServiceCard key={service.id} {...service} />
          ))}
        </div>

        {filteredServices.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500">Tidak ada layanan yang ditemukan</p>
          </div>
        )}
      </div>
    </UserLayout>
  )
}

export default BrowseServices
