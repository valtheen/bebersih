import { ReactNode, useState, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { 
  LayoutDashboard, 
  Briefcase,
  Calendar,
  DollarSign,
  User,
  Settings,
  Menu,
  X,
  LogOut,
  Circle,
  Wallet,
  MessageCircle
} from 'lucide-react'
import Logo from '../Logo'
import { useAuth } from '../shared/AuthContext'
import NotificationDropdown from '../shared/NotificationDropdown'

interface CleanerLayoutProps {
  children: ReactNode
}

const CleanerLayout = ({ children }: CleanerLayoutProps) => {
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [status, setStatus] = useState<'available' | 'busy' | 'offline'>('available')
  const location = useLocation()
  const navigate = useNavigate()
  const { user, logout } = useAuth()

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false)
  }, [location.pathname])

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [mobileMenuOpen])

  const menuItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/cleaner' },
    { icon: Briefcase, label: 'Job Requests', path: '/cleaner/jobs/requests' },
    { icon: Calendar, label: 'My Jobs', path: '/cleaner/jobs' },
    { icon: DollarSign, label: 'Earnings', path: '/cleaner/earnings' },
    { icon: MessageCircle, label: 'Chat', path: '/cleaner/chat' },
    { icon: Wallet, label: 'Wallet', path: '/cleaner/wallet' },
    { icon: User, label: 'Profil', path: '/cleaner/profile' },
    { icon: Settings, label: 'Pengaturan', path: '/cleaner/settings' },
  ]

  const isActive = (path: string) => {
    // Exact match for dashboard
    if (path === '/cleaner') {
      return location.pathname === '/cleaner'
    }
    
    // Exact match
    if (location.pathname === path) {
      return true
    }
    
    // Check if pathname starts with path, but exclude if there's a more specific matching path
    // For example: /cleaner/jobs should not be active when on /cleaner/jobs/requests
    if (location.pathname.startsWith(path)) {
      // Check if there's a more specific path that also matches
      const moreSpecificPath = menuItems.find(
        item => item.path !== path && 
        item.path.startsWith(path) && 
        location.pathname.startsWith(item.path)
      )
      
      // If there's a more specific path, this one shouldn't be active
      return !moreSpecificPath
    }
    
    return false
  }

  const handleLogout = () => {
    logout()
  }

  const getStatusColor = () => {
    switch (status) {
      case 'available':
        return 'bg-emerald-500'
      case 'busy':
        return 'bg-amber-500'
      case 'offline':
        return 'bg-gray-400'
      default:
        return 'bg-gray-400'
    }
  }

  const getStatusLabel = () => {
    switch (status) {
      case 'available':
        return 'Available'
      case 'busy':
        return 'Busy'
      case 'offline':
        return 'Offline'
      default:
        return 'Offline'
    }
  }

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Mobile Menu Backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[9998] lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar - Desktop: Always visible, Mobile: Drawer */}
      <aside className={`
        fixed lg:static inset-y-0 left-0 z-[9999]
        ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        ${sidebarOpen ? 'w-64' : 'w-20 lg:w-20'}
        bg-white border-r border-gray-200 transition-all duration-300 flex flex-col shadow-sm
        lg:flex
      `}>
        {/* Brand */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              {sidebarOpen ? (
                <>
                  <Logo variant="dark" size="md" showText={false} />
                  <div>
                    <h2 className="font-bold text-lg text-gray-900">BEBERSIH</h2>
                    <p className="text-xs text-gray-500">Cleaner Panel</p>
                  </div>
                </>
              ) : (
                <Logo variant="dark" size="md" showText={false} />
              )}
            </div>
            {/* Close button for mobile */}
            <button
              onClick={() => setMobileMenuOpen(false)}
              className="lg:hidden p-2 hover:bg-gray-100 rounded-lg transition"
            >
              <X className="w-5 h-5 text-gray-600" />
            </button>
          </div>
        </div>

        {/* Status Toggle */}
        {sidebarOpen && (
          <div className="px-4 py-3 border-b border-gray-200">
            <div className="flex items-center gap-2 mb-2">
              <div className={`w-3 h-3 rounded-full ${getStatusColor()}`}></div>
              <span className="text-sm font-medium text-gray-700">{getStatusLabel()}</span>
            </div>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as 'available' | 'busy' | 'offline')}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="available">Available</option>
              <option value="busy">Busy</option>
              <option value="offline">Offline</option>
            </select>
          </div>
        )}

        {/* Menu */}
        <nav className="flex-1 p-4">
          {sidebarOpen && (
            <p className="text-xs text-gray-400 uppercase tracking-wider mb-4 px-3">MENU</p>
          )}
          <ul className="space-y-2">
            {menuItems.map((item, index) => {
              const Icon = item.icon
              const active = isActive(item.path)
              return (
                <li key={index}>
                  <Link
                    to={item.path}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition ${
                      active
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    {sidebarOpen && <span>{item.label}</span>}
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>

        {/* User Info */}
        <div className="p-4 border-t border-gray-200">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-emerald-500 rounded-full flex items-center justify-center text-white font-bold">
              {user?.name.charAt(0).toUpperCase() || 'C'}
            </div>
            {sidebarOpen && (
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900">{user?.name || 'Cleaner'}</p>
                <p className="text-xs text-gray-500">{user?.email || ''}</p>
              </div>
            )}
          </div>
          {sidebarOpen && (
            <button 
              onClick={handleLogout}
              className="w-full flex items-center gap-2 px-3 py-2 text-gray-700 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </button>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden lg:ml-0">
        {/* Header */}
        <header className="bg-white border-b border-gray-200 px-4 lg:px-6 py-4">
          <div className="flex items-center justify-between">
            {/* Mobile menu button */}
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 hover:bg-gray-100 rounded-lg transition"
            >
              <Menu className="w-5 h-5 text-gray-600" />
            </button>
            {/* Desktop sidebar toggle */}
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="hidden lg:flex p-2 hover:bg-gray-100 rounded-lg transition"
            >
              <Menu className="w-5 h-5 text-gray-600" />
            </button>
            <div className="flex items-center gap-2 lg:gap-4">
              <NotificationDropdown role="cleaner" />
              <div className="flex items-center gap-2 lg:gap-3">
                <div className="w-8 h-8 lg:w-10 lg:h-10 bg-emerald-500 rounded-full flex items-center justify-center text-white font-bold text-sm lg:text-base">
                  {user?.name.charAt(0).toUpperCase() || 'C'}
                </div>
                <div className="hidden lg:block">
                  <p className="text-sm font-medium text-gray-900">{user?.name || 'Cleaner'}</p>
                  <p className="text-xs text-gray-500">Professional Cleaner</p>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          {children}
        </main>
      </div>
    </div>
  )
}

export default CleanerLayout
