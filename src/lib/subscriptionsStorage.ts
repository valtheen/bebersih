// Shared storage for subscription system
// In production, this would be replaced with API calls

const STORAGE_KEY_PREFIX = 'bebersih_subscription'

export type SubscriptionTier = 'basic' | 'premium'
export type UserRole = 'user' | 'cleaner'

export interface UserSubscription {
  userId: string
  userEmail?: string
  tier: SubscriptionTier
  status: 'active' | 'expired' | 'cancelled'
  startDate: string // ISO date string
  endDate: string // ISO date string
  autoRenew: boolean
  paymentMethod?: string
  transactionId?: string
}

export interface CleanerSubscription {
  userId: string
  userEmail?: string
  tier: SubscriptionTier
  status: 'active' | 'expired' | 'cancelled'
  startDate: string // ISO date string
  endDate: string // ISO date string
  autoRenew: boolean
  paymentMethod?: string
  transactionId?: string
}

// Pricing
export const SUBSCRIPTION_PRICES = {
  user: {
    basic: 75000, // Rp 75.000/bulan
    premium: 150000, // Rp 150.000/bulan
  },
  cleaner: {
    basic: 50000, // Rp 50.000/bulan
    premium: 100000, // Rp 100.000/bulan
  },
}

// Benefits
export const USER_BENEFITS = {
  basic: [
    'Gratis service fee',
    'Diskon 5% semua service',
    'Standard booking',
  ],
  premium: [
    'Gratis service fee',
    'Diskon 10% semua service',
    'Prioritas booking',
    'Free cancellation',
    'Diskon 50% rush order & insurance',
  ],
}

export const CLEANER_BENEFITS = {
  basic: [
    'Prioritas listing (medium)',
    'Analytics dasar',
    'Standard support',
  ],
  premium: [
    'Prioritas tinggi listing',
    'Badge "Premium"',
    'Analytics lengkap',
    'Support prioritas',
    'Diskon 50% boost & verification',
  ],
}

// Get storage key
const getStorageKey = (userId: string, userEmail?: string, role: UserRole = 'user'): string => {
  const identifier = userEmail || userId
  return `${STORAGE_KEY_PREFIX}_${role}_${identifier}`
}

// Get subscription for user
export const getSubscription = (userId: string, role: UserRole, userEmail?: string): UserSubscription | CleanerSubscription | null => {
  try {
    const storageKey = getStorageKey(userId, userEmail, role)
    const stored = localStorage.getItem(storageKey)
    if (stored) {
      const subscription = JSON.parse(stored)
      // Check if expired
      const now = new Date()
      const endDate = new Date(subscription.endDate)
      if (endDate < now && subscription.status === 'active') {
        subscription.status = 'expired'
        setSubscription(subscription, role, userEmail)
      }
      return subscription
    }
    return null
  } catch (error) {
    console.error('Error reading subscription from storage:', error)
    return null
  }
}

// Set subscription
export const setSubscription = (
  subscription: UserSubscription | CleanerSubscription,
  role: UserRole,
  userEmail?: string
): void => {
  try {
    const storageKey = getStorageKey(subscription.userId, userEmail, role)
    localStorage.setItem(storageKey, JSON.stringify(subscription))
    window.dispatchEvent(new Event(`subscriptionUpdated_${subscription.userId}`))
    window.dispatchEvent(new Event('subscriptionUpdated'))
  } catch (error) {
    console.error('Error saving subscription to storage:', error)
  }
}

// Create new subscription
export const createSubscription = (
  userId: string,
  tier: SubscriptionTier,
  role: UserRole,
  userEmail?: string,
  autoRenew: boolean = true,
  paymentMethod?: string,
  transactionId?: string
): UserSubscription | CleanerSubscription => {
  const now = new Date()
  const endDate = new Date(now)
  endDate.setMonth(endDate.getMonth() + 1) // 1 month subscription

  const subscription: UserSubscription | CleanerSubscription = {
    userId,
    userEmail,
    tier,
    status: 'active',
    startDate: now.toISOString(),
    endDate: endDate.toISOString(),
    autoRenew,
    paymentMethod,
    transactionId,
  }

  setSubscription(subscription, role, userEmail)
  return subscription
}

// Check if user has active subscription
export const hasActiveSubscription = (userId: string, role: UserRole, userEmail?: string): boolean => {
  const subscription = getSubscription(userId, role, userEmail)
  if (!subscription) return false
  
  const now = new Date()
  const endDate = new Date(subscription.endDate)
  return subscription.status === 'active' && endDate >= now
}

// Check if user is premium
export const isPremium = (userId: string, role: UserRole, userEmail?: string): boolean => {
  const subscription = getSubscription(userId, role, userEmail)
  if (!subscription) return false
  
  const now = new Date()
  const endDate = new Date(subscription.endDate)
  return subscription.tier === 'premium' && subscription.status === 'active' && endDate >= now
}

// Cancel subscription
export const cancelSubscription = (userId: string, role: UserRole, userEmail?: string): boolean => {
  const subscription = getSubscription(userId, role, userEmail)
  if (!subscription) return false

  subscription.status = 'cancelled'
  subscription.autoRenew = false
  setSubscription(subscription, role, userEmail)
  return true
}

// Renew subscription (extend by 1 month)
export const renewSubscription = (userId: string, role: UserRole, userEmail?: string): boolean => {
  const subscription = getSubscription(userId, role, userEmail)
  if (!subscription) return false

  const currentEndDate = new Date(subscription.endDate)
  const now = new Date()
  const newEndDate = currentEndDate > now ? currentEndDate : now
  newEndDate.setMonth(newEndDate.getMonth() + 1)

  subscription.endDate = newEndDate.toISOString()
  subscription.status = 'active'
  setSubscription(subscription, role, userEmail)
  return true
}

// Get subscription price
export const getSubscriptionPrice = (tier: SubscriptionTier, role: UserRole): number => {
  return SUBSCRIPTION_PRICES[role][tier]
}

// Get subscription benefits
export const getSubscriptionBenefits = (tier: SubscriptionTier, role: UserRole): string[] => {
  if (role === 'user') {
    return USER_BENEFITS[tier]
  } else {
    return CLEANER_BENEFITS[tier]
  }
}
