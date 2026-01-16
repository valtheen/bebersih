// Shared storage for promotions data
// In production, this would be replaced with API calls

import { formatCurrency } from './settingsStorage'

const STORAGE_KEY = 'bebersih_admin_promotions'

export interface Promotion {
  id: number
  code: string
  discountType: 'percentage' | 'fixed' // percentage or fixed amount
  discountValue: number // percentage (0-100) or fixed amount in rupiah
  startDate: string // ISO date string
  endDate: string | null // ISO date string or null for ongoing
  usageCount: number
  maxUsage?: number // Optional: maximum usage limit
  status: 'Active' | 'Expired' | 'Inactive'
  description?: string
}

// Initial promotions data
const initialPromotions: Promotion[] = [
  { 
    id: 1, 
    code: 'WELCOME2024', 
    discountType: 'percentage', 
    discountValue: 20, 
    startDate: '2024-01-01', 
    endDate: '2024-01-31', 
    usageCount: 456, 
    status: 'Active',
    description: 'Welcome discount for new users'
  },
  { 
    id: 2, 
    code: 'FIRSTCLEAN', 
    discountType: 'fixed', 
    discountValue: 50000, 
    startDate: '2024-01-01', 
    endDate: null, 
    usageCount: 1234, 
    status: 'Active',
    description: 'First cleaning discount'
  },
  { 
    id: 3, 
    code: 'NEWYEAR50', 
    discountType: 'percentage', 
    discountValue: 50, 
    startDate: '2024-01-01', 
    endDate: '2024-01-07', 
    usageCount: 89, 
    status: 'Expired',
    description: 'New Year special discount'
  },
  { 
    id: 4, 
    code: 'DEEPCLEAN30', 
    discountType: 'percentage', 
    discountValue: 30, 
    startDate: '2024-01-15', 
    endDate: '2024-02-15', 
    usageCount: 234, 
    status: 'Active',
    description: 'Deep cleaning discount'
  },
  { 
    id: 5, 
    code: 'CARWASH20', 
    discountType: 'percentage', 
    discountValue: 20, 
    startDate: '2024-02-01', 
    endDate: '2024-02-28', 
    usageCount: 178, 
    status: 'Active',
    description: 'Car wash discount'
  },
]

// Get all promotions from storage
export const getPromotions = (): Promotion[] => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) {
      const promotions = JSON.parse(stored)
      // Auto-update status based on dates
      return promotions.map((promo: Promotion) => {
        const now = new Date()
        const startDate = new Date(promo.startDate)
        const endDate = promo.endDate ? new Date(promo.endDate) : null
        
        if (promo.status === 'Inactive') {
          return promo
        }
        
        if (now < startDate) {
          return { ...promo, status: 'Inactive' }
        }
        
        if (endDate && now > endDate) {
          return { ...promo, status: 'Expired' }
        }
        
        return promo
      })
    }
    // Initialize with default data
    setPromotions(initialPromotions)
    return initialPromotions
  } catch (error) {
    console.error('Error reading promotions from storage:', error)
    return initialPromotions
  }
}

// Get only active promotions (for user/cleaner views)
export const getActivePromotions = (): Promotion[] => {
  const promotions = getPromotions()
  const now = new Date()
  
  return promotions.filter(promo => {
    if (promo.status !== 'Active') return false
    
    const startDate = new Date(promo.startDate)
    const endDate = promo.endDate ? new Date(promo.endDate) : null
    
    if (now < startDate) return false
    if (endDate && now > endDate) return false
    if (promo.maxUsage && promo.usageCount >= promo.maxUsage) return false
    
    return true
  })
}

// Validate and get promo by code
export const validatePromoCode = (code: string): Promotion | null => {
  const activePromos = getActivePromotions()
  const promo = activePromos.find(p => p.code.toUpperCase() === code.toUpperCase())
  return promo || null
}

// Calculate discount amount
export const calculateDiscount = (promo: Promotion, basePrice: number): number => {
  if (promo.discountType === 'percentage') {
    return Math.round((basePrice * promo.discountValue) / 100)
  } else {
    return promo.discountValue
  }
}

// Increment usage count
export const incrementPromoUsage = (promoId: number): void => {
  const promotions = getPromotions()
  const updatedPromotions = promotions.map(promo => 
    promo.id === promoId 
      ? { ...promo, usageCount: promo.usageCount + 1 }
      : promo
  )
  setPromotions(updatedPromotions)
  
  // Trigger custom event
  window.dispatchEvent(new Event('promotionsUpdated'))
}

// Save promotions to storage
export const setPromotions = (promotions: Promotion[]): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(promotions))
  } catch (error) {
    console.error('Error saving promotions to storage:', error)
  }
}

// Update a promotion's status
export const updatePromotionStatus = (promoId: number, newStatus: 'Active' | 'Expired' | 'Inactive'): void => {
  const promotions = getPromotions()
  const updatedPromotions = promotions.map(promo => 
    promo.id === promoId 
      ? { ...promo, status: newStatus }
      : promo
  )
  setPromotions(updatedPromotions)
  
  // Trigger storage event for cross-tab synchronization
  window.dispatchEvent(new Event('storage'))
  window.dispatchEvent(new Event('promotionsUpdated'))
}

// Update a promotion's data
export const updatePromotion = (promoId: number, updatedData: Partial<Promotion>): void => {
  const promotions = getPromotions()
  const updatedPromotions = promotions.map(promo => 
    promo.id === promoId 
      ? { ...promo, ...updatedData }
      : promo
  )
  setPromotions(updatedPromotions)
  
  // Trigger custom event for same-tab updates
  window.dispatchEvent(new Event('promotionsUpdated'))
}

// Add a new promotion
export const addPromotion = (newPromo: Omit<Promotion, 'id' | 'usageCount'>): Promotion => {
  const promotions = getPromotions()
  const maxId = promotions.length > 0 ? Math.max(...promotions.map(p => p.id)) : 0
  const promoWithId: Promotion = {
    ...newPromo,
    id: maxId + 1,
    usageCount: 0,
  }
  const updatedPromotions = [...promotions, promoWithId]
  setPromotions(updatedPromotions)
  
  // Trigger custom event
  window.dispatchEvent(new Event('promotionsUpdated'))
  
  return promoWithId
}

// Delete a promotion
export const deletePromotion = (promoId: number): void => {
  const promotions = getPromotions()
  const updatedPromotions = promotions.filter(promo => promo.id !== promoId)
  setPromotions(updatedPromotions)
  
  // Trigger custom event
  window.dispatchEvent(new Event('promotionsUpdated'))
}

// Get a single promotion by ID
export const getPromotionById = (promoId: number): Promotion | undefined => {
  const promotions = getPromotions()
  return promotions.find(promo => promo.id === promoId)
}

// Format discount display
export const formatDiscount = (promo: Promotion): string => {
  if (promo.discountType === 'percentage') {
    return `${promo.discountValue}%`
  } else {
    return formatCurrency(promo.discountValue)
  }
}

// Format valid period
export const formatValidPeriod = (promo: Promotion): string => {
  const startDate = new Date(promo.startDate)
  const endDate = promo.endDate ? new Date(promo.endDate) : null
  
  const formatDate = (date: Date) => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
    return `${months[date.getMonth()]} ${date.getDate()}`
  }
  
  if (!endDate) {
    return 'Ongoing'
  }
  
  return `${formatDate(startDate)} - ${formatDate(endDate)}`
}
