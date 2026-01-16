import { useState, useEffect } from 'react'
import AdminLayout from '../../components/admin/AdminLayout'
import { Search, Plus, Eye, Edit, Trash2, X } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { getUsers, updateUser, deleteUser, addUser, refreshUsers, type UserSummary } from '../../lib/usersStorage'
import { useToast } from '../../components/shared/ToastProvider'
import { useConfirm } from '../../components/shared/useConfirm'
import { addNotification } from '../../lib/notificationsStorage'
import { Button } from '../../components/ui/button'
import { Card, CardContent } from '../../components/ui/card'

const UsersManagement = () => {
  const navigate = useNavigate()
  const { showSuccess, showError } = useToast()
  const { confirm, ConfirmDialog } = useConfirm()
  const [activeTab, setActiveTab] = useState('all')
  const [roleFilter, setRoleFilter] = useState('All Roles')
  const [searchQuery, setSearchQuery] = useState('')
  const [users, setUsers] = useState<UserSummary[]>([])
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [editingUser, setEditingUser] = useState<UserSummary | null>(null)
  const [newUser, setNewUser] = useState({
    name: '',
    email: '',
    role: 'user' as 'user' | 'cleaner' | 'admin',
    phone: '',
    address: '',
  })

  useEffect(() => {
    const loadUsers = () => {
      // Get users from storage (don't refresh to preserve manually added users)
      const allUsers = getUsers()
      // If no users in storage, initialize with default users
      if (allUsers.length === 0) {
        refreshUsers()
        setUsers(getUsers())
      } else {
        setUsers(allUsers)
      }
    }

    loadUsers()

    // Listen for updates
    const handleUpdate = () => {
      const allUsers = getUsers()
      setUsers(allUsers)
    }
    window.addEventListener('usersUpdated', handleUpdate)
    window.addEventListener('cleanersUpdated', handleUpdate) // Refresh when cleaners are updated
    window.addEventListener('storage', handleUpdate)

    return () => {
      window.removeEventListener('usersUpdated', handleUpdate)
      window.removeEventListener('cleanersUpdated', handleUpdate)
      window.removeEventListener('storage', handleUpdate)
    }
  }, [])

  const getFilteredUsers = () => {
    let filtered = users

    // Filter by tab
    if (activeTab === 'customers') filtered = filtered.filter(u => u.role === 'user')
    else if (activeTab === 'cleaners') filtered = filtered.filter(u => u.role === 'cleaner')
    else if (activeTab === 'admins') filtered = filtered.filter(u => u.role === 'admin')

    // Filter by role filter dropdown
    if (roleFilter !== 'All Roles') {
      const roleMap: Record<string, 'user' | 'cleaner' | 'admin'> = {
        'Customer': 'user',
        'Cleaner': 'cleaner',
        'Admin': 'admin',
      }
      const targetRole = roleMap[roleFilter]
      if (targetRole) {
        filtered = filtered.filter(u => u.role === targetRole)
      }
    }

    // Filter by search query
    if (searchQuery) {
      filtered = filtered.filter(u =>
        u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        u.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        u.id.toLowerCase().includes(searchQuery.toLowerCase())
      )
    }

    return filtered
  }

  const getAvatarColor = (name: string) => {
    const colors = ['bg-blue-500', 'bg-green-500', 'bg-purple-500', 'bg-pink-500', 'bg-orange-500', 'bg-teal-500']
    return colors[name.charCodeAt(0) % colors.length]
  }

  const handleStatusToggle = async (userId: string, currentStatus: boolean) => {
    const user = users.find(u => u.id === userId)
    if (!user) return

    const confirmed = await confirm({
      title: currentStatus ? 'Nonaktifkan User?' : 'Aktifkan User?',
      message: `Apakah Anda yakin ingin ${currentStatus ? 'menonaktifkan' : 'mengaktifkan'} user ${user.name}?`,
      confirmText: 'Ya',
      cancelText: 'Batal',
      type: 'info',
    })

    if (confirmed) {
      updateUser(userId, { status: !currentStatus })
      
      addNotification({
        type: 'user',
        title: `User ${!currentStatus ? 'Diaktifkan' : 'Dinonaktifkan'}`,
        message: `User ${user.name} telah ${!currentStatus ? 'diaktifkan' : 'dinonaktifkan'}.`,
        role: 'admin',
      })

      showSuccess(`User ${!currentStatus ? 'diaktifkan' : 'dinonaktifkan'}`)
      setUsers(getUsers())
    }
  }

  const handleDeleteUser = async (userId: string) => {
    const user = users.find(u => u.id === userId)
    if (!user) return

    const confirmed = await confirm({
      title: 'Hapus User',
      message: `Apakah Anda yakin ingin menghapus user ${user.name}? Tindakan ini tidak dapat dibatalkan.`,
      confirmText: 'Ya, Hapus',
      cancelText: 'Batal',
      type: 'warning',
    })

    if (confirmed) {
      deleteUser(userId)
      
      addNotification({
        type: 'user',
        title: 'User Dihapus',
        message: `User ${user.name} telah dihapus dari sistem.`,
        role: 'admin',
      })

      showSuccess('User berhasil dihapus')
      setUsers(getUsers())
    }
  }

  const handleAddUser = () => {
    if (!newUser.name.trim() || !newUser.email.trim()) {
      showError('Nama dan email harus diisi')
      return
    }

    // Check if email already exists
    const existingUser = users.find(u => u.email === newUser.email.trim())
    if (existingUser) {
      showError('Email sudah terdaftar')
      return
    }

    // Add user with proper data structure
    const addedUser = addUser({
      name: newUser.name.trim(),
      email: newUser.email.trim(),
      role: newUser.role,
      status: true,
      phone: newUser.phone.trim() || undefined,
      address: newUser.address.trim() || undefined,
    })
    
    addNotification({
      type: 'user',
      title: 'User Ditambahkan',
      message: `User ${addedUser.name} telah ditambahkan ke sistem.`,
      role: 'admin',
    })

    showSuccess('User berhasil ditambahkan')
    setIsAddModalOpen(false)
    setNewUser({ name: '', email: '', role: 'user', phone: '', address: '' })
    // Refresh users list from storage
    setUsers(getUsers())
  }

  const handleEditUser = (user: UserSummary) => {
    setEditingUser(user)
    setNewUser({
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone || '',
      address: user.address || '',
    })
    setIsAddModalOpen(true)
  }

  const handleUpdateUser = () => {
    if (!editingUser) return

    if (!newUser.name.trim() || !newUser.email.trim()) {
      showError('Nama dan email harus diisi')
      return
    }

    // Check if email already exists (excluding current user)
    const existingUser = users.find(u => u.email === newUser.email && u.id !== editingUser.id)
    if (existingUser) {
      showError('Email sudah terdaftar')
      return
    }

    updateUser(editingUser.id, {
      name: newUser.name,
      email: newUser.email,
      role: newUser.role,
      phone: newUser.phone || undefined,
      address: newUser.address || undefined,
    })
    
    addNotification({
      type: 'user',
      title: 'User Diperbarui',
      message: `Data user ${newUser.name} telah diperbarui.`,
      role: 'admin',
    })

    showSuccess('User berhasil diperbarui')
    setIsAddModalOpen(false)
    setEditingUser(null)
    setNewUser({ name: '', email: '', role: 'user', phone: '', address: '' })
    setUsers(getUsers())
  }

  const handleViewUser = (user: UserSummary) => {
    // Navigate based on role
    if (user.role === 'cleaner') {
      // Find cleaner ID from cleanersStorage
      navigate(`/admin/cleaners`)
    } else {
      // For user/admin, just show info or navigate to profile
      showSuccess(`Viewing ${user.name}`)
    }
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">User Management</h1>
          <p className="text-gray-600">Welcome back, Admin</p>
        </div>

        {/* Action Bar */}
        <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
          <div className="relative flex-1 max-w-md w-full">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search users..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
            />
          </div>
          <div className="flex gap-3">
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              <option>All Roles</option>
              <option>Customer</option>
              <option>Cleaner</option>
              <option>Admin</option>
            </select>
            <button 
              onClick={() => {
                setEditingUser(null)
                setNewUser({ name: '', email: '', role: 'user', phone: '', address: '' })
                setIsAddModalOpen(true)
              }}
              className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg font-medium flex items-center gap-2 transition"
            >
              <Plus className="w-5 h-5" />
              Add User
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 border-b border-gray-200">
          {[
            { id: 'all', label: 'All Users' },
            { id: 'customers', label: 'Customers' },
            { id: 'cleaners', label: 'Cleaners' },
            { id: 'admins', label: 'Admins' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-6 py-3 font-medium transition ${
                activeTab === tab.id
                  ? 'text-green-600 border-b-2 border-green-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Desktop Table View */}
        <div className="hidden lg:block bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">ID</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Name</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Email</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Role</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Join Date</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {getFilteredUsers().map((user) => (
                  <tr key={user.id} className="hover:bg-gray-50 transition">
                    <td className="px-6 py-4 text-sm text-gray-900">{user.id}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 ${getAvatarColor(user.name)} rounded-full flex items-center justify-center text-white font-bold`}>
                          {user.avatar || user.name.charAt(0).toUpperCase()}
                        </div>
                        <span className="text-sm font-medium text-gray-900">{user.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">{user.email}</td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        user.role === 'admin' ? 'bg-purple-100 text-purple-700' :
                        user.role === 'cleaner' ? 'bg-blue-100 text-blue-700' :
                        'bg-gray-100 text-gray-700'
                      }`}>
                        {user.role === 'admin' ? 'Admin' : user.role === 'cleaner' ? 'Cleaner' : 'Customer'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input 
                          type="checkbox" 
                          checked={user.status} 
                          onChange={() => handleStatusToggle(user.id, user.status)}
                          className="sr-only peer" 
                        />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-green-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600"></div>
                      </label>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">{user.joinDate}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button 
                          onClick={() => handleViewUser(user)}
                          className="p-2 hover:bg-gray-100 rounded-lg transition"
                          title="View"
                        >
                          <Eye className="w-4 h-4 text-gray-600" />
                        </button>
                        <button 
                          onClick={() => handleEditUser(user)}
                          className="p-2 hover:bg-gray-100 rounded-lg transition"
                          title="Edit"
                        >
                          <Edit className="w-4 h-4 text-gray-600" />
                        </button>
                        <button 
                          onClick={() => handleDeleteUser(user.id)}
                          className="p-2 hover:bg-gray-100 rounded-lg transition"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4 text-red-600" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Mobile Card View */}
        <div className="lg:hidden space-y-4">
          {getFilteredUsers().map((user) => (
            <div key={user.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3 flex-1">
                  <div className={`w-12 h-12 ${getAvatarColor(user.name)} rounded-full flex items-center justify-center text-white font-bold`}>
                    {user.avatar || user.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-gray-900 truncate">{user.name}</h3>
                    <p className="text-sm text-gray-600 truncate">{user.email}</p>
                  </div>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  user.role === 'admin' ? 'bg-purple-100 text-purple-700' :
                  user.role === 'cleaner' ? 'bg-blue-100 text-blue-700' :
                  'bg-gray-100 text-gray-700'
                }`}>
                  {user.role === 'admin' ? 'Admin' : user.role === 'cleaner' ? 'Cleaner' : 'Customer'}
                </span>
              </div>
              <div className="space-y-2 text-sm mb-4">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">ID:</span>
                  <span className="text-gray-900 font-mono text-xs">{user.id}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Join Date:</span>
                  <span className="text-gray-900">{user.joinDate}</span>
                </div>
                <div className="flex items-center justify-between pt-2 border-t">
                  <span className="text-gray-600">Status:</span>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input 
                      type="checkbox" 
                      checked={user.status} 
                      onChange={() => handleStatusToggle(user.id, user.status)}
                      className="sr-only peer" 
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-green-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600"></div>
                  </label>
                </div>
              </div>
              <div className="flex items-center gap-2 pt-3 border-t">
                <button 
                  onClick={() => handleViewUser(user)}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition"
                >
                  <Eye className="w-4 h-4" />
                  <span>View</span>
                </button>
                <button 
                  onClick={() => handleEditUser(user)}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition"
                >
                  <Edit className="w-4 h-4" />
                  <span>Edit</span>
                </button>
                <button 
                  onClick={() => handleDeleteUser(user.id)}
                  className="flex items-center justify-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {getFilteredUsers().length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500">Tidak ada user ditemukan</p>
          </div>
        )}
      </div>

      {ConfirmDialog}

      {/* Add/Edit User Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <Card className="w-full max-w-md mx-4">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900">
                  {editingUser ? 'Edit User' : 'Tambah User'}
                </h2>
                <button
                  onClick={() => {
                    setIsAddModalOpen(false)
                    setEditingUser(null)
                    setNewUser({ name: '', email: '', role: 'user', phone: '', address: '' })
                  }}
                  className="p-2 hover:bg-gray-100 rounded-lg transition"
                >
                  <X className="w-5 h-5 text-gray-600" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Nama
                  </label>
                  <input
                    type="text"
                    value={newUser.name}
                    onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                    placeholder="Nama lengkap"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    value={newUser.email}
                    onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                    placeholder="email@example.com"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Role
                  </label>
                  <select
                    value={newUser.role}
                    onChange={(e) => setNewUser({ ...newUser, role: e.target.value as 'user' | 'cleaner' | 'admin' })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                  >
                    <option value="user">Customer</option>
                    <option value="cleaner">Cleaner</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Phone (Optional)
                  </label>
                  <input
                    type="text"
                    value={newUser.phone}
                    onChange={(e) => setNewUser({ ...newUser, phone: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                    placeholder="+62 812 3456 7890"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Address (Optional)
                  </label>
                  <input
                    type="text"
                    value={newUser.address}
                    onChange={(e) => setNewUser({ ...newUser, address: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                    placeholder="Alamat lengkap"
                  />
                </div>

                <div className="flex gap-3 pt-4">
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={() => {
                      setIsAddModalOpen(false)
                      setEditingUser(null)
                      setNewUser({ name: '', email: '', role: 'user', phone: '', address: '' })
                    }}
                  >
                    Batal
                  </Button>
                  <Button
                    className="flex-1 bg-green-600 hover:bg-green-700 text-white"
                    onClick={editingUser ? handleUpdateUser : handleAddUser}
                  >
                    {editingUser ? 'Simpan' : 'Tambah'}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </AdminLayout>
  )
}

export default UsersManagement
