import { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth, UserRole } from './AuthContext'

interface ProtectedRouteProps {
  children: ReactNode
  allowedRoles?: UserRole[]
}

const ProtectedRoute = ({ children, allowedRoles }: ProtectedRouteProps) => {
  const { isAuthenticated, user, isLoading } = useAuth()
  const location = useLocation()

  // Wait for auth to finish loading before checking authentication
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Memuat...</p>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    // If trying to access admin routes, redirect to admin login
    if (allowedRoles?.includes('admin')) {
      return <Navigate to="/admin/login" state={{ from: location }} replace />
    }
    // Otherwise redirect to regular login
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  if (allowedRoles && user && !allowedRoles.includes(user.role)) {
    // If trying to access admin routes but user is not admin, redirect to admin login
    if (allowedRoles.includes('admin')) {
      return <Navigate to="/admin/login" state={{ from: location }} replace />
    }
    // Otherwise redirect to appropriate dashboard based on user role
    if (user.role === 'admin') {
      return <Navigate to="/admin" replace />
    } else if (user.role === 'cleaner') {
      return <Navigate to="/cleaner" replace />
    } else {
      return <Navigate to="/user" replace />
    }
  }

  return <>{children}</>
}

export default ProtectedRoute
