// Shared storage for users data (combines AuthContext, cleanersStorage, and admin)
// In production, this would be replaced with API calls

import { getCleaners } from './cleanersStorage'

const STORAGE_KEY = 'bebersih_users'

export interface UserSummary {
  id: string
  name: string
  email: string
  role: 'user' | 'cleaner' | 'admin'
  status: boolean // Active/Inactive
  joinDate: string
  phone?: string
  address?: string
  avatar?: string
}

// Admin credentials (from AuthContext)
const adminCredentials = [
  { email: 'admin@bebersih.com', password: 'admin123', name: 'Admin BEBERSIH' },
  { email: 'admin1@bebersih.com', password: 'admin123', name: 'Admin 1' },
  { email: 'admin2@bebersih.com', password: 'admin123', name: 'Admin 2' },
  { email: 'superadmin@bebersih.com', password: 'superadmin123', name: 'Super Admin' },
]

// User credentials (from AuthContext)
const userCredentials = [
  { email: 'user@email.com', password: 'user123', name: 'John Doe', phone: '+62 812 3456 7890' },
  { email: 'user1@email.com', password: 'user123', name: 'Jane Doe', phone: '+62 812 3456 7891' },
]

// Cleaner credentials (from AuthContext)
const cleanerCredentials = [
  { email: 'cleaner@email.com', password: 'cleaner123', name: 'Maria Santos', phone: '+62 812 3456 7892' },
  { email: 'cleaner1@email.com', password: 'cleaner123', name: 'Robert Kim', phone: '+62 812 3456 7893' },
]

// Initialize users from various sources
const initializeUsers = (): UserSummary[] => {
  const users: UserSummary[] = []

  // Add admins
  adminCredentials.forEach((admin, index) => {
    users.push({
      id: `admin-${admin.email.replace(/[^a-zA-Z0-9]/g, '-')}`,
      name: admin.name,
      email: admin.email,
      role: 'admin',
      status: true,
      joinDate: '2023-01-01',
      avatar: admin.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase(),
    })
  })

  // Add users from credentials
  userCredentials.forEach((user) => {
    users.push({
      id: `user-${user.email.replace(/[^a-zA-Z0-9]/g, '-')}`,
      name: user.name,
      email: user.email,
      role: 'user',
      status: true,
      joinDate: '2023-05-15',
      phone: user.phone,
      avatar: user.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase(),
    })
  })

  // Add cleaners from cleanersStorage
  const cleaners = getCleaners()
  cleaners.forEach((cleaner) => {
    // Check if cleaner already exists (from credentials)
    const existingIndex = users.findIndex(u => u.email === cleaner.email)
    if (existingIndex >= 0) {
      // Update existing cleaner with data from cleanersStorage
      users[existingIndex] = {
        ...users[existingIndex],
        phone: cleaner.phone,
        address: cleaner.address,
        status: cleaner.status === 'Available' || cleaner.status === 'Busy',
      }
    } else {
      // Add new cleaner from cleanersStorage
      users.push({
        id: `cleaner-${cleaner.id}`,
        name: cleaner.name,
        email: cleaner.email,
        role: 'cleaner',
        status: cleaner.status === 'Available' || cleaner.status === 'Busy',
        joinDate: cleaner.joinDate || '2023-04-05',
        phone: cleaner.phone,
        address: cleaner.address,
        avatar: cleaner.avatar || cleaner.name.charAt(0).toUpperCase(),
      })
    }
  })

  // Add cleaners from credentials that might not be in cleanersStorage
  cleanerCredentials.forEach((cleaner) => {
    const existingIndex = users.findIndex(u => u.email === cleaner.email)
    if (existingIndex < 0) {
      users.push({
        id: `cleaner-${cleaner.email.replace(/[^a-zA-Z0-9]/g, '-')}`,
        name: cleaner.name,
        email: cleaner.email,
        role: 'cleaner',
        status: true,
        joinDate: '2023-04-05',
        phone: cleaner.phone,
        avatar: cleaner.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase(),
      })
    }
  })

  return users
}

// Get all users from storage
export const getUsers = (): UserSummary[] => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) {
      return JSON.parse(stored)
    }
    // Initialize with data from various sources
    const initialUsers = initializeUsers()
    setUsers(initialUsers)
    return initialUsers
  } catch (error) {
    console.error('Error reading users from storage:', error)
    return initializeUsers()
  }
}

// Save users to storage
export const setUsers = (users: UserSummary[]): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(users))
    // Trigger event for real-time updates
    window.dispatchEvent(new Event('usersUpdated'))
    window.dispatchEvent(new Event('storage'))
  } catch (error) {
    console.error('Error saving users to storage:', error)
  }
}

// Add a new user
export const addUser = (user: Omit<UserSummary, 'id' | 'joinDate'>): UserSummary => {
  const users = getUsers()
  const newUser: UserSummary = {
    ...user,
    id: `${user.role}-${Date.now()}`,
    joinDate: new Date().toISOString().split('T')[0],
    avatar: user.avatar || user.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase(),
  }
  const updatedUsers = [...users, newUser]
  setUsers(updatedUsers)
  return newUser
}

// Update a user
export const updateUser = (userId: string, updates: Partial<UserSummary>): void => {
  const users = getUsers()
  const updatedUsers = users.map(user =>
    user.id === userId
      ? { ...user, ...updates }
      : user
  )
  setUsers(updatedUsers)
}

// Delete a user
export const deleteUser = (userId: string): void => {
  const users = getUsers()
  const updatedUsers = users.filter(user => user.id !== userId)
  setUsers(updatedUsers)
}

// Get user by ID
export const getUserById = (userId: string): UserSummary | null => {
  const users = getUsers()
  return users.find(user => user.id === userId) || null
}

// Get user by email
export const getUserByEmail = (email: string): UserSummary | null => {
  const users = getUsers()
  return users.find(user => user.email === email) || null
}

// Refresh users from sources (useful when cleanersStorage is updated)
export const refreshUsers = (): void => {
  const refreshedUsers = initializeUsers()
  setUsers(refreshedUsers)
}
