// Shared storage for revenue tracking
// In production, this would be replaced with API calls

const STORAGE_KEY = 'bebersih_revenue'

export type RevenueCategory = 
  | 'service_fee'
  | 'subscription'
  | 'boost'
  | 'rush_order'
  | 'insurance'
  | 'withdrawal_fee'
  | 'verification'

export interface RevenueEntry {
  id: string
  category: RevenueCategory
  amount: number
  description: string
  userId?: string // User/cleaner who paid
  orderId?: string // Related order/request ID
  transactionId?: string
  timestamp: string // ISO date string
  metadata?: {
    subscriptionTier?: 'basic' | 'premium'
    userRole?: 'user' | 'cleaner'
    [key: string]: any
  }
}

// Get all revenue entries
export const getRevenue = (): RevenueEntry[] => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) {
      return JSON.parse(stored) as RevenueEntry[]
    }
    return []
  } catch (error) {
    console.error('Error reading revenue from storage:', error)
    return []
  }
}

// Save revenue entries
const setRevenue = (revenue: RevenueEntry[]): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(revenue))
    window.dispatchEvent(new Event('revenueUpdated'))
  } catch (error) {
    console.error('Error saving revenue to storage:', error)
  }
}

// Add revenue entry
export const addRevenue = (
  category: RevenueCategory,
  amount: number,
  description: string,
  userId?: string,
  orderId?: string,
  transactionId?: string,
  metadata?: RevenueEntry['metadata']
): RevenueEntry => {
  const entry: RevenueEntry = {
    id: `REV-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    category,
    amount,
    description,
    userId,
    orderId,
    transactionId,
    timestamp: new Date().toISOString(),
    metadata,
  }

  const revenue = getRevenue()
  revenue.push(entry)
  setRevenue(revenue)

  return entry
}

// Get revenue by period
export const getRevenueByPeriod = (
  startDate: Date,
  endDate: Date
): RevenueEntry[] => {
  const revenue = getRevenue()
  return revenue.filter(entry => {
    const entryDate = new Date(entry.timestamp)
    return entryDate >= startDate && entryDate <= endDate
  })
}

// Get revenue by category
export const getRevenueByCategory = (category: RevenueCategory): RevenueEntry[] => {
  const revenue = getRevenue()
  return revenue.filter(entry => entry.category === category)
}

// Get total revenue
export const getTotalRevenue = (startDate?: Date, endDate?: Date): number => {
  let revenue = getRevenue()
  
  if (startDate && endDate) {
    revenue = getRevenueByPeriod(startDate, endDate)
  }

  return revenue.reduce((sum, entry) => sum + entry.amount, 0)
}

// Get revenue by category total
export const getRevenueByCategoryTotal = (
  category: RevenueCategory,
  startDate?: Date,
  endDate?: Date
): number => {
  let entries = getRevenueByCategory(category)
  
  if (startDate && endDate) {
    entries = entries.filter(entry => {
      const entryDate = new Date(entry.timestamp)
      return entryDate >= startDate && entryDate <= endDate
    })
  }

  return entries.reduce((sum, entry) => sum + entry.amount, 0)
}

// Get revenue statistics
export const getRevenueStats = (startDate?: Date, endDate?: Date) => {
  const revenue = startDate && endDate 
    ? getRevenueByPeriod(startDate, endDate)
    : getRevenue()

  const stats = {
    total: 0,
    byCategory: {} as Record<RevenueCategory, number>,
    count: revenue.length,
  }

  revenue.forEach(entry => {
    stats.total += entry.amount
    stats.byCategory[entry.category] = (stats.byCategory[entry.category] || 0) + entry.amount
  })

  return stats
}
