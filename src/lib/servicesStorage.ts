// Shared storage for services data
// In production, this would be replaced with API calls

const STORAGE_KEY = 'bebersih_admin_services'

export interface ServicePackage {
  name: string
  price: number
  duration: string // e.g., "1-2 jam", "2-3 jam"
  durationHours: number // For sorting: lower = faster = more expensive
  popular?: boolean
  features?: string[]
}

export interface ServiceSummary {
  id: number
  name: string
  category: 'Home' | 'Commercial' | 'Vehicle' | 'Specialty'
  price: string
  priceNumber: number // For sorting/filtering (base price)
  duration: string
  status: boolean // Active/Inactive
  description?: string
  icon?: string
  packages?: ServicePackage[] // Multiple pricing tiers
  rating?: number
  reviews?: number
  features?: string[] // What's included
}

// Initial services data
const initialServices: ServiceSummary[] = [
  { 
    id: 1, 
    name: 'Regular Cleaning', 
    category: 'Home', 
    price: 'Rp 280,000', 
    priceNumber: 280000, 
    duration: '2-3 hours', 
    status: true, 
    description: 'Layanan kebersihan rumah profesional dengan standar tinggi. Membersihkan seluruh area rumah termasuk ruang tamu, kamar tidur, dapur, dan kamar mandi.',
    rating: 4.8,
    reviews: 234,
    features: [
      'Pembersihan menyeluruh semua ruangan',
      'Pembersihan jendela dan kaca',
      'Pembersihan debu dan perabotan',
      'Pembersihan kamar mandi dan dapur',
      'Pembersihan lantai dan vacuum',
      'Penggunaan produk ramah lingkungan',
    ],
    packages: [
      // Express: Fastest = Most Expensive (1.8x base = Rp 504.000)
      { name: 'Express', price: 504000, duration: '1-2 jam', durationHours: 1.5, features: ['Pembersihan cepat dengan hasil maksimal', 'Prioritas tinggi'] },
      // Standard: Normal = Base price (Rp 280.000)
      { name: 'Standard', price: 280000, duration: '2-3 jam', durationHours: 2.5, popular: true, features: ['Pembersihan standar lengkap'] },
      // Thorough: Slower but thorough (1.2x base = Rp 336.000)
      { name: 'Thorough', price: 336000, duration: '3-4 jam', durationHours: 3.5, features: ['Pembersihan menyeluruh dan detail', 'Termasuk area tersembunyi'] },
      // Premium: Longest = Comprehensive (1.5x base = Rp 420.000)
      { name: 'Premium', price: 420000, duration: '4-5 jam', durationHours: 4.5, features: ['Pembersihan premium dengan perawatan khusus', 'Produk premium', 'Garansi kepuasan'] },
    ]
  },
  { 
    id: 2, 
    name: 'Deep Cleaning', 
    category: 'Home', 
    price: 'Rp 450,000', 
    priceNumber: 450000, 
    duration: '4-5 hours', 
    status: true, 
    description: 'Pembersihan menyeluruh untuk rumah Anda dengan perhatian detail pada setiap sudut.',
    rating: 4.9,
    reviews: 156,
    features: [
      'Pembersihan menyeluruh semua ruangan',
      'Pembersihan area tersembunyi',
      'Pembersihan jendela dan kaca',
      'Pembersihan debu dan perabotan',
      'Pembersihan kamar mandi dan dapur',
      'Pembersihan lantai dan vacuum',
      'Penggunaan produk premium',
    ],
    packages: [
      // Express: Fastest = Most Expensive (1.8x base = Rp 810.000)
      { name: 'Express', price: 810000, duration: '2-3 jam', durationHours: 2.5, features: ['Deep cleaning cepat dengan hasil maksimal', 'Prioritas tinggi'] },
      // Standard: Normal = Base price (Rp 450.000)
      { name: 'Standard', price: 450000, duration: '4-5 jam', durationHours: 4.5, popular: true, features: ['Deep cleaning standar lengkap'] },
      // Premium: Longest = Comprehensive (1.5x base = Rp 675.000)
      { name: 'Premium', price: 675000, duration: '6-7 jam', durationHours: 6.5, features: ['Deep cleaning premium dengan perawatan khusus', 'Produk premium', 'Garansi kepuasan'] },
    ]
  },
  { 
    id: 3, 
    name: 'Office Cleaning', 
    category: 'Commercial', 
    price: 'Rp 680,000', 
    priceNumber: 680000, 
    duration: '3-4 hours', 
    status: true, 
    description: 'Pembersihan untuk kantor dan ruang komersial dengan standar profesional.',
    rating: 4.7,
    reviews: 89,
    features: [
      'Pembersihan area kerja',
      'Pembersihan ruang meeting',
      'Pembersihan toilet dan pantry',
      'Pembersihan lantai dan karpet',
      'Penggunaan produk ramah lingkungan',
    ],
    packages: [
      // Express: Fastest = Most Expensive (1.8x base = Rp 1.224.000)
      { name: 'Express', price: 1224000, duration: '2-3 jam', durationHours: 2.5, features: ['Pembersihan cepat untuk kantor', 'Prioritas tinggi'] },
      // Standard: Normal = Base price (Rp 680.000)
      { name: 'Standard', price: 680000, duration: '3-4 jam', durationHours: 3.5, popular: true, features: ['Pembersihan standar lengkap'] },
      // Premium: Longest = Comprehensive (1.5x base = Rp 1.020.000)
      { name: 'Premium', price: 1020000, duration: '5-6 jam', durationHours: 5.5, features: ['Pembersihan premium dengan perawatan khusus', 'Produk premium', 'Garansi kepuasan'] },
    ]
  },
  { 
    id: 4, 
    name: 'Car Wash', 
    category: 'Vehicle', 
    price: 'Rp 150,000', 
    priceNumber: 150000, 
    duration: '1-2 hours', 
    status: true, 
    description: 'Cuci mobil lengkap dalam dan luar dengan hasil mengkilap.',
    rating: 4.8,
    reviews: 312,
    features: [
      'Cuci eksterior lengkap',
      'Cuci interior dan vacuum',
      'Pembersihan dashboard',
      'Pembersihan kaca',
      'Wax dan polish',
    ],
    packages: [
      // Express: Fastest = Most Expensive (1.8x base = Rp 270.000)
      { name: 'Express', price: 270000, duration: '30-45 menit', durationHours: 0.75, features: ['Cuci cepat eksterior dan interior', 'Prioritas tinggi'] },
      // Standard: Normal = Base price (Rp 150.000)
      { name: 'Standard', price: 150000, duration: '1-2 jam', durationHours: 1.5, popular: true, features: ['Cuci standar lengkap'] },
      // Premium: Longest = Comprehensive (1.5x base = Rp 225.000)
      { name: 'Premium', price: 225000, duration: '2-3 jam', durationHours: 2.5, features: ['Cuci premium dengan wax dan polish', 'Produk premium', 'Garansi kepuasan'] },
    ]
  },
  { 
    id: 5, 
    name: 'Carpet Cleaning', 
    category: 'Specialty', 
    price: 'Rp 320,000', 
    priceNumber: 320000, 
    duration: '2-3 hours', 
    status: true, 
    description: 'Pembersihan karpet profesional dengan mesin khusus untuk hasil maksimal.',
    rating: 4.6,
    reviews: 45,
    features: [
      'Pembersihan karpet menyeluruh',
      'Penggunaan mesin khusus',
      'Pengeringan cepat',
      'Perawatan anti noda',
    ],
    packages: [
      // Express: Fastest = Most Expensive (1.8x base = Rp 576.000)
      { name: 'Express', price: 576000, duration: '1-2 jam', durationHours: 1.5, features: ['Pembersihan cepat karpet', 'Prioritas tinggi'] },
      // Standard: Normal = Base price (Rp 320.000)
      { name: 'Standard', price: 320000, duration: '2-3 jam', durationHours: 2.5, popular: true, features: ['Pembersihan standar lengkap'] },
      // Thorough: Slower but thorough (1.2x base = Rp 384.000)
      { name: 'Thorough', price: 384000, duration: '3-4 jam', durationHours: 3.5, features: ['Pembersihan menyeluruh dan detail', 'Termasuk area tersembunyi'] },
      // Premium: Longest = Comprehensive (1.5x base = Rp 480.000)
      { name: 'Premium', price: 480000, duration: '4-5 jam', durationHours: 4.5, features: ['Pembersihan premium dengan perawatan khusus', 'Produk premium', 'Garansi kepuasan'] },
    ]
  },
  { 
    id: 6, 
    name: 'Window Cleaning', 
    category: 'Specialty', 
    price: 'Rp 200,000', 
    priceNumber: 200000, 
    duration: '1-2 hours', 
    status: true, 
    description: 'Pembersihan jendela dan kaca dengan hasil jernih tanpa noda.',
    rating: 4.7,
    reviews: 128,
    features: [
      'Pembersihan jendela dalam dan luar',
      'Pembersihan kaca',
      'Pembersihan bingkai jendela',
      'Penggunaan produk anti noda',
    ],
    packages: [
      // Express: Fastest = Most Expensive (1.8x base = Rp 360.000)
      { name: 'Express', price: 360000, duration: '30-45 menit', durationHours: 0.75, features: ['Pembersihan cepat jendela', 'Prioritas tinggi'] },
      // Standard: Normal = Base price (Rp 200.000)
      { name: 'Standard', price: 200000, duration: '1-2 jam', durationHours: 1.5, popular: true, features: ['Pembersihan standar lengkap'] },
      // Premium: Longest = Comprehensive (1.5x base = Rp 300.000)
      { name: 'Premium', price: 300000, duration: '2-3 jam', durationHours: 2.5, features: ['Pembersihan premium dengan perawatan khusus', 'Produk premium', 'Garansi kepuasan'] },
    ]
  },
]

// Get all services from storage
export const getServices = (): ServiceSummary[] => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) {
      const parsed = JSON.parse(stored)
      // Check if services have packages (new format) - if not, reset to initial data
      const hasNewFormat = parsed.length > 0 && parsed.some((s: ServiceSummary) => s.packages && s.packages.length > 0)
      if (!hasNewFormat) {
        // Old format detected, reset to new format
        setServices(initialServices)
        return initialServices
      }
      return parsed
    }
    // Initialize with default data
    setServices(initialServices)
    return initialServices
  } catch (error) {
    console.error('Error reading services from storage:', error)
    return initialServices
  }
}

// Get only active services (for user/cleaner views)
export const getActiveServices = (): ServiceSummary[] => {
  return getServices().filter(service => service.status === true)
}

// Save services to storage
export const setServices = (services: ServiceSummary[]): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(services))
  } catch (error) {
    console.error('Error saving services to storage:', error)
  }
}

// Update a service's status
export const updateServiceStatus = (serviceId: number, newStatus: boolean): void => {
  const services = getServices()
  const updatedServices = services.map(service => 
    service.id === serviceId 
      ? { ...service, status: newStatus }
      : service
  )
  setServices(updatedServices)
  
  // Trigger storage event for cross-tab synchronization
  window.dispatchEvent(new Event('storage'))
  window.dispatchEvent(new Event('servicesUpdated'))
}

// Update a service's data
export const updateService = (serviceId: number, updatedData: Partial<ServiceSummary>): void => {
  const services = getServices()
  const updatedServices = services.map(service => 
    service.id === serviceId 
      ? { ...service, ...updatedData }
      : service
  )
  setServices(updatedServices)
  
  // Trigger custom event for same-tab updates
  window.dispatchEvent(new Event('servicesUpdated'))
}

// Add a new service
export const addService = (newService: Omit<ServiceSummary, 'id'>): ServiceSummary => {
  const services = getServices()
  const maxId = services.length > 0 ? Math.max(...services.map(s => s.id)) : 0
  const serviceWithId: ServiceSummary = {
    ...newService,
    id: maxId + 1,
  }
  const updatedServices = [...services, serviceWithId]
  setServices(updatedServices)
  
  // Trigger custom event
  window.dispatchEvent(new Event('servicesUpdated'))
  
  return serviceWithId
}

// Delete a service
export const deleteService = (serviceId: number): void => {
  const services = getServices()
  const updatedServices = services.filter(service => service.id !== serviceId)
  setServices(updatedServices)
  
  // Trigger custom event
  window.dispatchEvent(new Event('servicesUpdated'))
}

// Get a single service by ID
export const getServiceById = (serviceId: number): ServiceSummary | undefined => {
  const services = getServices()
  return services.find(service => service.id === serviceId)
}
