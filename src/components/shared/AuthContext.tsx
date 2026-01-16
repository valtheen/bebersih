import { createContext, useContext, useState, ReactNode, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

export type UserRole = 'user' | 'cleaner' | 'admin'

export interface User {
  id: string
  name: string
  email: string
  role: UserRole
  phone?: string
  avatar?: string
}

interface AuthContextType {
  user: User | null
  login: (email: string, password: string, role: UserRole) => Promise<boolean>
  register: (data: RegisterData, role: UserRole) => Promise<boolean>
  logout: () => void
  updateUser: (updates: Partial<User>) => void
  isAuthenticated: boolean
  isLoading: boolean
}

interface RegisterData {
  name: string
  email: string
  password: string
  phone?: string
  address?: string
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const navigate = useNavigate()

  // Load user from localStorage on mount
  useEffect(() => {
    try {
      const savedUser = localStorage.getItem('bebersih_user')
      if (savedUser) {
        const parsedUser = JSON.parse(savedUser)
        // Validate user data structure
        if (parsedUser && parsedUser.email && parsedUser.role) {
          setUser(parsedUser)
        } else {
          // Invalid data, remove it
          localStorage.removeItem('bebersih_user')
        }
      }
    } catch (error) {
      console.error('Error loading user from localStorage:', error)
      localStorage.removeItem('bebersih_user')
    } finally {
      setIsLoading(false)
    }
  }, [])

  const login = async (email: string, password: string, role: UserRole): Promise<boolean> => {
    // Mock login - in production, this would call an API
    // Admin credentials database
    const adminCredentials = [
      { email: 'admin@bebersih.com', password: 'admin123', name: 'Admin BEBERSIH' },
      { email: 'admin1@bebersih.com', password: 'admin123', name: 'Admin 1' },
      { email: 'admin2@bebersih.com', password: 'admin123', name: 'Admin 2' },
      { email: 'superadmin@bebersih.com', password: 'superadmin123', name: 'Super Admin' },
    ]

    const userCredentials = [
      { email: 'user@email.com', password: 'user123', name: 'John Doe', phone: '+62 812 3456 7890' },
      { email: 'user1@email.com', password: 'user123', name: 'Jane Doe', phone: '+62 812 3456 7891' },
    ]

    const cleanerCredentials = [
      { email: 'cleaner@email.com', password: 'cleaner123', name: 'Maria Santos', phone: '+62 812 3456 7892' },
      { email: 'cleaner1@email.com', password: 'cleaner123', name: 'Robert Kim', phone: '+62 812 3456 7893' },
    ]

    let foundUser: User | null = null

    // First, validate credentials
    let isValidCredential = false
    let defaultUserData: { name: string; phone?: string } | null = null

    if (role === 'admin') {
      const admin = adminCredentials.find(cred => cred.email === email && cred.password === password)
      if (admin) {
        isValidCredential = true
        defaultUserData = { name: admin.name }
      }
    } else if (role === 'user') {
      const user = userCredentials.find(cred => cred.email === email && cred.password === password)
      if (user) {
        isValidCredential = true
        defaultUserData = { name: user.name, phone: user.phone }
      }
    } else if (role === 'cleaner') {
      const cleaner = cleanerCredentials.find(cred => cred.email === email && cred.password === password)
      if (cleaner) {
        isValidCredential = true
        defaultUserData = { name: cleaner.name, phone: cleaner.phone }
      }
    }

    if (!isValidCredential) {
      return false
    }

    // Now check if there's existing user data in localStorage with this email
    // This ensures we preserve user updates (name, phone, etc.) across logins
    try {
      // First check persistent storage by email (survives logout)
      const persistentUserKey = `bebersih_user_${email}`
      const persistentUser = localStorage.getItem(persistentUserKey)
      if (persistentUser) {
        const parsedUser = JSON.parse(persistentUser)
        // Check if the saved user matches the login credentials
        if (parsedUser && parsedUser.email === email && parsedUser.role === role) {
          // User exists in persistent storage, use the saved data (preserves updates)
          const consistentId = `${role}-${email.replace(/[^a-zA-Z0-9]/g, '-')}`
          foundUser = {
            ...parsedUser,
            id: consistentId, // Ensure ID is consistent
          }
        }
      } else {
        // Fallback to current session storage
        const savedUser = localStorage.getItem('bebersih_user')
        if (savedUser) {
          const parsedUser = JSON.parse(savedUser)
          if (parsedUser && parsedUser.email === email && parsedUser.role === role) {
            const consistentId = `${role}-${email.replace(/[^a-zA-Z0-9]/g, '-')}`
            foundUser = {
              ...parsedUser,
              id: consistentId,
            }
          }
        }
      }
    } catch (error) {
      console.error('Error loading existing user data:', error)
    }

    // If no existing user found in localStorage, create new one with default data
    if (!foundUser && defaultUserData) {
      foundUser = {
        id: `${role}-${email.replace(/[^a-zA-Z0-9]/g, '-')}`,
        name: defaultUserData.name,
        email: email,
        role: role,
        phone: defaultUserData.phone,
      }
    }

    if (foundUser) {
      setUser(foundUser)
      // Always save to localStorage to ensure data persistence
      localStorage.setItem('bebersih_user', JSON.stringify(foundUser))
      // Also save to persistent storage by email (survives logout)
      if (foundUser.email) {
        localStorage.setItem(`bebersih_user_${foundUser.email}`, JSON.stringify(foundUser))
      }
      
      // Redirect based on role
      if (foundUser.role === 'admin') {
        navigate('/admin')
      } else if (foundUser.role === 'cleaner') {
        navigate('/cleaner')
      } else {
        navigate('/user')
      }
      return true
    }
    return false
  }

  const register = async (data: RegisterData, role: UserRole): Promise<boolean> => {
    // Mock registration - in production, this would call an API
    // Use email-based ID for consistency
    const newUser: User = {
      id: `${role}-${data.email.replace(/[^a-zA-Z0-9]/g, '-')}`,
      name: data.name,
      email: data.email,
      role,
      phone: data.phone,
    }

    setUser(newUser)
    localStorage.setItem('bebersih_user', JSON.stringify(newUser))
    // Also save to persistent storage by email
    localStorage.setItem(`bebersih_user_${newUser.email}`, JSON.stringify(newUser))
    
    // Save to usersStorage for admin dashboard
    try {
      const { addUser } = await import('../../lib/usersStorage')
      addUser({
        name: data.name,
        email: data.email,
        role: role,
        status: true,
        phone: data.phone,
        address: data.address,
      })
      
      // Add notification
      const { addNotification } = await import('../../lib/notificationsStorage')
      addNotification({
        type: 'user',
        title: 'User Baru Terdaftar',
        message: `${data.name} telah mendaftar sebagai ${role === 'cleaner' ? 'Cleaner' : 'Customer'}.`,
        role: 'admin',
      })
    } catch (error) {
      console.error('Error adding user to usersStorage:', error)
    }
    
    // If cleaner, also save to cleanersStorage
    if (role === 'cleaner') {
      try {
        const { addCleaner } = await import('../../lib/cleanersStorage')
        addCleaner({
          name: data.name,
          phone: data.phone || '',
          email: data.email,
          address: data.address,
          status: 'Available',
          rating: 0,
          avatar: data.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase(),
          totalJobs: 0,
          joinDate: new Date().toISOString().split('T')[0],
        })
        // Cleaner is already added to usersStorage above
        // Both usersStorage and cleanersStorage will have the cleaner data
      } catch (error) {
        console.error('Error adding cleaner to cleanersStorage:', error)
      }
    }
    
    // Redirect based on role
    if (role === 'cleaner') {
      navigate('/cleaner')
    } else {
      navigate('/user')
    }
    return true
  }

  const updateUser = (updates: Partial<User>) => {
    if (user) {
      const updatedUser = { ...user, ...updates }
      setUser(updatedUser)
      // Save to both current session and persistent storage (by email)
      localStorage.setItem('bebersih_user', JSON.stringify(updatedUser))
      if (updatedUser.email) {
        // Also save to persistent storage by email so it persists across logouts
        localStorage.setItem(`bebersih_user_${updatedUser.email}`, JSON.stringify(updatedUser))
      }
    }
  }

  const logout = () => {
    const currentUser = user
    setUser(null)
    // Only remove current session storage, keep persistent storage by email
    localStorage.removeItem('bebersih_user')
    // Note: We keep persistent storage (bebersih_user_${email}) so data persists across logouts
    
    // Redirect based on user role
    if (currentUser?.role === 'admin') {
      navigate('/admin/login')
    } else {
      navigate('/login')
    }
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        register,
        logout,
        updateUser,
        isAuthenticated: !!user,
        isLoading,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
