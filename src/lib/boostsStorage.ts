// Shared storage for boost/featured listing system
// In production, this would be replaced with API calls

const STORAGE_KEY = 'bebersih_boosts'

export interface Boost {
  id: string
  cleanerId: string
  cleanerEmail?: string
  duration: number // in days
  startDate: string // ISO date string
  endDate: string // ISO date string
  price: number
  status: 'active' | 'expired' | 'cancelled'
  transactionId?: string
  createdAt: string // ISO date string
}

// Pricing based on subscription tier
export const BOOST_PRICES = {
  basic: {
    3: 15000, // Rp 15.000 for 3 days (Basic tier)
    7: 25000, // Rp 25.000 for 7 days (Basic tier)
  },
  premium: {
    3: 30000, // Rp 30.000 for 3 days (Premium tier - 50% discount)
    7: 50000, // Rp 50.000 for 7 days (Premium tier - 50% discount)
  },
}

// Get all boosts
export const getBoosts = (): Boost[] => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) {
      const boosts = JSON.parse(stored) as Boost[]
      // Filter out expired boosts and update status
      const now = new Date()
      const updatedBoosts = boosts.map(boost => {
        const endDate = new Date(boost.endDate)
        if (endDate < now && boost.status === 'active') {
          return { ...boost, status: 'expired' as const }
        }
        return boost
      })
      // Save updated boosts
      if (JSON.stringify(updatedBoosts) !== JSON.stringify(boosts)) {
        setBoosts(updatedBoosts)
      }
      return updatedBoosts
    }
    return []
  } catch (error) {
    console.error('Error reading boosts from storage:', error)
    return []
  }
}

// Save boosts
const setBoosts = (boosts: Boost[]): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(boosts))
    window.dispatchEvent(new Event('boostsUpdated'))
  } catch (error) {
    console.error('Error saving boosts to storage:', error)
  }
}

// Create new boost
export const createBoost = (
  cleanerId: string,
  duration: number,
  subscriptionTier: 'basic' | 'premium',
  cleanerEmail?: string,
  transactionId?: string
): Boost => {
  const now = new Date()
  const endDate = new Date(now)
  endDate.setDate(endDate.getDate() + duration)

  const price = BOOST_PRICES[subscriptionTier][duration as 3 | 7] || BOOST_PRICES.basic[7]

  const boost: Boost = {
    id: `BOOST-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    cleanerId,
    cleanerEmail,
    duration,
    startDate: now.toISOString(),
    endDate: endDate.toISOString(),
    price,
    status: 'active',
    transactionId,
    createdAt: now.toISOString(),
  }

  const boosts = getBoosts()
  boosts.push(boost)
  setBoosts(boosts)

  return boost
}

// Get active boosts
export const getActiveBoosts = (): Boost[] => {
  const boosts = getBoosts()
  const now = new Date()
  return boosts.filter(boost => {
    const endDate = new Date(boost.endDate)
    return boost.status === 'active' && endDate >= now
  })
}

// Get boost by cleaner ID
export const getBoostByCleanerId = (cleanerId: string, cleanerEmail?: string): Boost | null => {
  const activeBoosts = getActiveBoosts()
  return activeBoosts.find(
    boost => boost.cleanerId === cleanerId || boost.cleanerEmail === cleanerEmail
  ) || null
}

// Get boosts by cleaner ID (all boosts, including expired)
export const getBoostsByCleanerId = (cleanerId: string, cleanerEmail?: string): Boost[] => {
  const boosts = getBoosts()
  return boosts.filter(
    boost => boost.cleanerId === cleanerId || boost.cleanerEmail === cleanerEmail
  )
}

// Cancel boost
export const cancelBoost = (boostId: string): boolean => {
  const boosts = getBoosts()
  const boostIndex = boosts.findIndex(b => b.id === boostId)
  if (boostIndex === -1) return false

  boosts[boostIndex].status = 'cancelled'
  setBoosts(boosts)
  return true
}

// Get boost price
export const getBoostPrice = (duration: number, subscriptionTier: 'basic' | 'premium'): number => {
  return BOOST_PRICES[subscriptionTier][duration as 3 | 7] || BOOST_PRICES.basic[7]
}
