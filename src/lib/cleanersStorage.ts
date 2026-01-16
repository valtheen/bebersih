// Shared storage for cleaners data
// In production, this would be replaced with API calls

const STORAGE_KEY = 'bebersih_admin_cleaners'

export interface CleanerSummary {
  id: number
  name: string
  phone: string
  email?: string
  rating: number
  totalJobs: number
  status: 'Available' | 'Busy' | 'Offline'
  avatar: string
  address?: string
  joinDate?: string
  isVerified?: boolean
  verifiedAt?: string | null
}

// Initial cleaners data
const initialCleaners: CleanerSummary[] = [
  { id: 1, name: 'Maria Santos', phone: '+62 812 3456 7890', email: 'maria.santos@email.com', rating: 4.9, totalJobs: 234, status: 'Available', avatar: 'MS', address: 'Jakarta Pusat', joinDate: '2023-01-15' },
  { id: 2, name: 'Linda Chen', phone: '+62 812 3456 7891', email: 'linda.chen@email.com', rating: 4.8, totalJobs: 189, status: 'Busy', avatar: 'LC', address: 'Jakarta Selatan', joinDate: '2023-03-20' },
  { id: 3, name: 'Robert Kim', phone: '+62 812 3456 7892', email: 'robert.kim@email.com', rating: 4.7, totalJobs: 156, status: 'Available', avatar: 'RK', address: 'Jakarta Barat', joinDate: '2023-05-10' },
  { id: 4, name: 'Ana Martinez', phone: '+62 812 3456 7893', email: 'ana.martinez@email.com', rating: 4.9, totalJobs: 278, status: 'Available', avatar: 'AM', address: 'Jakarta Utara', joinDate: '2022-11-05' },
  { id: 5, name: 'James Taylor', phone: '+62 812 3456 7894', email: 'james.taylor@email.com', rating: 4.6, totalJobs: 142, status: 'Offline', avatar: 'JT', address: 'Jakarta Timur', joinDate: '2023-07-18' },
  { id: 6, name: 'Sarah Kim', phone: '+62 812 3456 7895', email: 'sarah.kim@email.com', rating: 4.8, totalJobs: 201, status: 'Available', avatar: 'SK', address: 'Jakarta Pusat', joinDate: '2023-02-28' },
]

// Get all cleaners from storage
export const getCleaners = (): CleanerSummary[] => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) {
      return JSON.parse(stored)
    }
    // Initialize with default data
    setCleaners(initialCleaners)
    return initialCleaners
  } catch (error) {
    console.error('Error reading cleaners from storage:', error)
    return initialCleaners
  }
}

// Save cleaners to storage
export const setCleaners = (cleaners: CleanerSummary[]): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cleaners))
  } catch (error) {
    console.error('Error saving cleaners to storage:', error)
  }
}

// Update a single cleaner's status
export const updateCleanerStatus = (cleanerId: number, newStatus: CleanerSummary['status']): void => {
  const cleaners = getCleaners()
  const updatedCleaners = cleaners.map(cleaner => 
    cleaner.id === cleanerId 
      ? { ...cleaner, status: newStatus }
      : cleaner
  )
  setCleaners(updatedCleaners)
  
  // Trigger storage event for cross-tab synchronization
  window.dispatchEvent(new Event('storage'))
}

// Update a cleaner's data
export const updateCleaner = (cleanerId: number, updatedData: Partial<CleanerSummary>): void => {
  const cleaners = getCleaners()
  const updatedCleaners = cleaners.map(cleaner => 
    cleaner.id === cleanerId 
      ? { ...cleaner, ...updatedData }
      : cleaner
  )
  setCleaners(updatedCleaners)
  
  // Trigger custom event for same-tab updates
  window.dispatchEvent(new Event('cleanersUpdated'))
}

// Add a new cleaner
export const addCleaner = (newCleaner: Omit<CleanerSummary, 'id'>): CleanerSummary => {
  const cleaners = getCleaners()
  const maxId = cleaners.length > 0 ? Math.max(...cleaners.map(c => c.id)) : 0
  const cleanerWithId: CleanerSummary = {
    ...newCleaner,
    id: maxId + 1,
  }
  const updatedCleaners = [...cleaners, cleanerWithId]
  setCleaners(updatedCleaners)
  
  // Trigger custom event
  window.dispatchEvent(new Event('cleanersUpdated'))
  
  return cleanerWithId
}

// Delete a cleaner
export const deleteCleaner = (cleanerId: number): void => {
  const cleaners = getCleaners()
  const updatedCleaners = cleaners.filter(cleaner => cleaner.id !== cleanerId)
  setCleaners(updatedCleaners)
  
  // Trigger custom event
  window.dispatchEvent(new Event('cleanersUpdated'))
}

// Get a single cleaner by ID
export const getCleanerById = (cleanerId: number): CleanerSummary | undefined => {
  const cleaners = getCleaners()
  return cleaners.find(cleaner => cleaner.id === cleanerId)
}

// Get cleaner by name (for order matching)
export const getCleanerByName = (cleanerName: string): CleanerSummary | undefined => {
  const cleaners = getCleaners()
  return cleaners.find(cleaner => cleaner.name === cleanerName)
}

// Increment totalJobs for a cleaner when order is completed
// Returns true if increment was successful, false if already counted
export const incrementCleanerJobs = (cleanerName: string, orderId: string): boolean => {
  const cleaner = getCleanerByName(cleanerName)
  if (!cleaner) {
    console.warn(`Cleaner not found: ${cleanerName}`)
    return false
  }

  // Check if this order has already been counted
  // We'll use a separate tracking mechanism
  const countedOrdersKey = 'bebersih_counted_orders'
  let countedOrders: string[] = []
  try {
    const stored = localStorage.getItem(countedOrdersKey)
    if (stored) {
      countedOrders = JSON.parse(stored)
    }
  } catch (error) {
    console.error('Error reading counted orders:', error)
  }

  // If already counted, don't increment again
  if (countedOrders.includes(orderId)) {
    return false
  }

  // Increment totalJobs
  const updatedCleaners = getCleaners().map(c => 
    c.id === cleaner.id 
      ? { ...c, totalJobs: c.totalJobs + 1 }
      : c
  )
  setCleaners(updatedCleaners)
  
  // Mark this order as counted
  countedOrders.push(orderId)
  try {
    localStorage.setItem(countedOrdersKey, JSON.stringify(countedOrders))
  } catch (error) {
    console.error('Error saving counted orders:', error)
  }
  
  // Trigger custom event for same-tab updates
  window.dispatchEvent(new Event('cleanersUpdated'))
  
  return true
}
