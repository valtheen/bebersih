import { ReactNode, useState, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { 
  LayoutDashboard, 
  Users, 
  ShoppingCart, 
  Sparkles, 
  ClipboardList, 
  Tag, 
  Settings,
  Menu,
  X,
  Search,
  LogOut,
  ChevronDown,
  AlertTriangle,
  DollarSign
} from 'lucide-react'
import Logo from '../Logo'
import NotificationDropdown from '../shared/NotificationDropdown'
import { useAuth } from '../shared/AuthContext'
import { useConfirm } from '../shared/useConfirm'

interface AdminLayoutProps {
  children: ReactNode
}

const AdminLayout = ({ children }: AdminLayoutProps) => {
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()
  const { logout } = useAuth()
  const { confirm, ConfirmDialog } = useConfirm()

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

  const handleLogout = async () => {
    const confirmed = await confirm({
      title: 'Logout',
      message: 'Apakah Anda yakin ingin logout?',
      confirmText: 'Ya, Logout',
      cancelText: 'Batal',
      type: 'warning',
    })
    if (confirmed) {
      logout()
      navigate('/admin/login')
    }
  }

  const menuItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/admin' },
    { icon: Users, label: 'Users', path: '/admin/users' },
    { icon: ShoppingCart, label: 'Orders', path: '/admin/orders' },
    { icon: Sparkles, label: 'Cleaners', path: '/admin/cleaners' },
    { icon: ClipboardList, label: 'Services', path: '/admin/services' },
    { icon: Tag, label: 'Promotions', path: '/admin/promotions' },
    { icon: DollarSign, label: 'Revenue', path: '/admin/revenue' },
    { icon: AlertTriangle, label: 'Complaints', path: '/admin/complaints' },
    { icon: Settings, label: 'Settings', path: '/admin/settings' },
  ]

  const isActive = (path: string) => {
    if (path === '/admin') {
      return location.pathname === '/admin'
    }
    return location.pathname.startsWith(path)
  }

  return (
    <div className="flex h-screen bg-gray-50">
      {ConfirmDialog}
      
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
        bg-gray-900 text-white transition-all duration-300 flex flex-col
        lg:flex
      `}>
        {/* Brand */}
        <div className="p-6 border-b border-gray-800">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              {sidebarOpen ? (
                <>
                  <Logo variant="light" size="md" showText={false} />
                  <div>
                    <h2 className="font-bold text-lg text-white">BEBERSIH</h2>
                    <p className="text-xs text-gray-400">Admin Panel</p>
                  </div>
                </>
              ) : (
                <Logo variant="light" size="md" showText={false} />
              )}
            </div>
            {/* Close button for mobile */}
            <button
              onClick={() => setMobileMenuOpen(false)}
              className="lg:hidden p-2 hover:bg-gray-800 rounded-lg transition"
            >
              <X className="w-5 h-5 text-white" />
            </button>
          </div>
        </div>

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
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition relative ${
                      active
                        ? 'bg-green-600 text-white'
                        : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    {sidebarOpen && <span>{item.label}</span>}
                    {active && sidebarOpen && (
                      <div className="absolute right-3 w-2 h-2 bg-white rounded-full"></div>
                    )}
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>

        {/* User Info */}
        <div className="p-4 border-t border-gray-800">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center font-bold">
              AD
            </div>
            {sidebarOpen && (
              <div className="flex-1">
                <p className="text-sm font-medium">Admin User</p>
                <p className="text-xs text-gray-400">admin@bebersih.com</p>
              </div>
            )}
          </div>
          {sidebarOpen && (
            <button 
              onClick={handleLogout}
              className="w-full flex items-center gap-2 px-3 py-2 text-gray-300 hover:text-white hover:bg-gray-800 rounded-lg transition"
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
            <div className="flex items-center gap-4">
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
            </div>

            <div className="flex items-center gap-2 lg:gap-4">
              {/* Search - Hidden on mobile, visible on desktop */}
              <div className="hidden md:block relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search..."
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 w-64"
                />
              </div>
              <NotificationDropdown role="admin" />
              <div className="flex items-center gap-2 lg:gap-3">
                <div className="w-8 h-8 lg:w-10 lg:h-10 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold text-sm lg:text-base">
                  AD
                </div>
                <div className="hidden lg:block">
                  <p className="text-sm font-medium text-gray-900">Admin User</p>
                  <p className="text-xs text-gray-500">Administrator</p>
                </div>
                <ChevronDown className="hidden lg:block w-5 h-5 text-gray-600" />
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

export default AdminLayout
