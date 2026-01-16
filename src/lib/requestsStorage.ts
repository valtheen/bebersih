// Shared storage for user requests
// In production, this would be replaced with API calls

import { processPayment, initializeWallet, getWallet } from './walletStorage'

const STORAGE_KEY = 'bebersih_requests'

export interface Coordinates {
  lat: number
  lng: number
}

export interface UserRequest {
  id: string
  userId: string
  userName: string
  userEmail: string
  serviceType: string
  date: string
  time: string
  address: string
  coordinates?: Coordinates // Added for geolocation
  notes?: string
  budget: string
  images?: string[] // Array of base64 image URLs
  status: 'pending' | 'accepted' | 'in-progress' | 'completed' | 'cancelled'
  cleaningItems?: string[]
  interestedCleaners?: string[] // Array of cleaner IDs who showed interest
  acceptedCleanerId?: string
  acceptedCleanerName?: string
  acceptedCleanerEmail?: string // Added for wallet consistency
  paymentStatus?: 'pending' | 'paid' | 'refunded' // Added for payment tracking
  rushOrder?: boolean // Rush order flag
  rushOrderFee?: number // Rush order fee amount
  createdAt: string
  updatedAt: string
}

// Get all requests from storage
export const getRequests = (): UserRequest[] => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) {
      return JSON.parse(stored)
    }
    return []
  } catch (error) {
    console.error('Error reading requests from storage:', error)
    return []
  }
}

// Save requests to storage
export const setRequests = (requests: UserRequest[]): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(requests))
    // Trigger custom event for same-tab updates
    window.dispatchEvent(new Event('requestsUpdated'))
    window.dispatchEvent(new Event('storage'))
  } catch (error) {
    console.error('Error saving requests to storage:', error)
  }
}

// Add a new request
export const addRequest = (request: Omit<UserRequest, 'id' | 'createdAt' | 'updatedAt' | 'status' | 'interestedCleaners'>): UserRequest => {
  const requests = getRequests()
  const newRequest: UserRequest = {
    ...request,
    id: `REQ-${Date.now()}`,
    status: 'pending',
    interestedCleaners: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
  const updatedRequests = [newRequest, ...requests]
  setRequests(updatedRequests)
  return newRequest
}

// Get request by ID
export const getRequestById = (id: string): UserRequest | null => {
  const requests = getRequests()
  return requests.find(req => req.id === id) || null
}

// Update request status
export const updateRequestStatus = (requestId: string, newStatus: UserRequest['status']): void => {
  const requests = getRequests()
  const updatedRequests = requests.map(req =>
    req.id === requestId
      ? { ...req, status: newStatus, updatedAt: new Date().toISOString() }
      : req
  )
  setRequests(updatedRequests)
}

// Cleaner shows interest in a request
export const addInterestedCleaner = (requestId: string, cleanerId: string): void => {
  const requests = getRequests()
  const updatedRequests = requests.map(req => {
    if (req.id === requestId) {
      const interestedCleaners = req.interestedCleaners || []
      if (!interestedCleaners.includes(cleanerId)) {
        return {
          ...req,
          interestedCleaners: [...interestedCleaners, cleanerId],
          updatedAt: new Date().toISOString(),
        }
      }
    }
    return req
  })
  setRequests(updatedRequests)
}

// Cleaner accepts a request
export const acceptRequest = (requestId: string, cleanerId: string, cleanerName: string, cleanerEmail?: string): void => {
  const requests = getRequests()
  const updatedRequests = requests.map(req =>
    req.id === requestId
      ? {
          ...req,
          status: 'accepted',
          acceptedCleanerId: cleanerId,
          acceptedCleanerName: cleanerName,
          acceptedCleanerEmail: cleanerEmail,
          updatedAt: new Date().toISOString(),
        }
      : req
  )
  setRequests(updatedRequests)
}

// Update request status
export const updateRequest = (requestId: string, updates: Partial<UserRequest>): void => {
  const requests = getRequests()
  const updatedRequests = requests.map(req =>
    req.id === requestId
      ? {
          ...req,
          ...updates,
          updatedAt: new Date().toISOString(),
        }
      : req
  )
  setRequests(updatedRequests)
}

// Mark request as completed and process auto payment
export const completeRequest = (requestId: string): { success: boolean; error?: string } => {
  const requests = getRequests()
  const request = requests.find(req => req.id === requestId)
  
  if (!request) {
    return { success: false, error: 'Request not found' }
  }

  if (request.status !== 'in-progress') {
    return { success: false, error: 'Request is not in progress' }
  }

  if (!request.acceptedCleanerId) {
    return { success: false, error: 'No cleaner assigned' }
  }

  try {
    // Get user and cleaner emails from request
    const userEmail = request.userEmail
    const cleanerEmail = request.acceptedCleanerEmail
    
    // Initialize wallets if they don't exist (using email for consistency)
    initializeWallet(request.userId, 'user', 0, userEmail)
    initializeWallet(request.acceptedCleanerId, 'cleaner', 0, cleanerEmail)
    
    // Process auto payment
    const amount = parseInt(request.budget) || 0
    processPayment(request.userId, request.acceptedCleanerId, amount, requestId, requestId, userEmail, cleanerEmail)
    
    // Update request status
    updateRequest(requestId, {
      status: 'completed',
      paymentStatus: 'paid',
    })
    
    return { success: true }
  } catch (error: any) {
    console.error('Error processing payment:', error)
    return { success: false, error: error.message || 'Payment processing failed' }
  }
}

// Get pending requests (for cleaners to see)
export const getPendingRequests = (): UserRequest[] => {
  const requests = getRequests()
  return requests.filter(req => req.status === 'pending')
}

// Get requests by user ID (with email fallback for persistence)
export const getRequestsByUserId = (userId: string, userEmail?: string): UserRequest[] => {
  try {
    const requests = getRequests()
    if (!requests || !Array.isArray(requests)) {
      return []
    }
    
    // First, try to find by userId
    let userRequests = requests.filter(req => req && req.userId === userId)
    
    // If email provided and no requests found by userId, try by email
    if (userEmail && userRequests.length === 0) {
      userRequests = requests.filter(req => req && req.userEmail === userEmail)
      
      // Update userId in found requests to match current userId (migration)
      if (userRequests.length > 0) {
        const updatedRequests = requests.map(req => {
          if (req && req.userEmail === userEmail && req.userId !== userId) {
            return { ...req, userId }
          }
          return req
        })
        setRequests(updatedRequests)
        // Return updated requests
        return updatedRequests.filter(req => req && req.userId === userId)
      }
    }
    
    // If found by email, also update userId in those requests
    if (userEmail && userRequests.length > 0) {
      const needsUpdate = userRequests.some(req => req && req.userId !== userId)
      if (needsUpdate) {
        const updatedRequests = requests.map(req => {
          if (req && req.userEmail === userEmail && req.userId !== userId) {
            return { ...req, userId }
          }
          return req
        })
        setRequests(updatedRequests)
        return updatedRequests.filter(req => req && req.userId === userId)
      }
    }
    
    return userRequests
  } catch (error) {
    console.error('Error in getRequestsByUserId:', error)
    return []
  }
}

// Get requests by cleaner ID (with email fallback for persistence)
export const getRequestsByCleanerId = (cleanerId: string, cleanerEmail?: string): UserRequest[] => {
  const requests = getRequests()
  
  // First, try to find by acceptedCleanerId
  let cleanerRequests = requests.filter(req => req.acceptedCleanerId === cleanerId)
  
  // If email provided and no requests found by cleanerId, try by email
  if (cleanerEmail && cleanerRequests.length === 0) {
    cleanerRequests = requests.filter(req => req.acceptedCleanerEmail === cleanerEmail)
    
    // Update acceptedCleanerId in found requests to match current cleanerId (migration)
    if (cleanerRequests.length > 0) {
      const updatedRequests = requests.map(req => {
        if (req.acceptedCleanerEmail === cleanerEmail && req.acceptedCleanerId !== cleanerId) {
          return { ...req, acceptedCleanerId: cleanerId }
        }
        return req
      })
      setRequests(updatedRequests)
      // Return updated requests
      return updatedRequests.filter(req => req.acceptedCleanerId === cleanerId)
    }
  }
  
  // If found by email, also update acceptedCleanerId in those requests
  if (cleanerEmail && cleanerRequests.length > 0) {
    const needsUpdate = cleanerRequests.some(req => req.acceptedCleanerId !== cleanerId)
    if (needsUpdate) {
      const updatedRequests = requests.map(req => {
        if (req.acceptedCleanerEmail === cleanerEmail && req.acceptedCleanerId !== cleanerId) {
          return { ...req, acceptedCleanerId: cleanerId }
        }
        return req
      })
      setRequests(updatedRequests)
      return updatedRequests.filter(req => req.acceptedCleanerId === cleanerId)
    }
  }
  
  return cleanerRequests
}
