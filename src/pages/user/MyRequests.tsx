import { useState, useEffect } from 'react'
import UserLayout from '../../components/user/UserLayout'
import { Card, CardContent } from '../../components/ui/card'
import { Badge } from '../../components/ui/badge'
import { Button } from '../../components/ui/button'
import { Plus, Search, Eye, Calendar, MapPin, DollarSign, Image as ImageIcon } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../components/shared/AuthContext'
import { getRequestsByUserId } from '../../lib/requestsStorage'
import { formatCurrency } from '../../lib/settingsStorage'

const MyRequests = () => {
  const [activeTab, setActiveTab] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const { user } = useAuth()
  const [requests, setRequests] = useState<any[]>([])

  useEffect(() => {
    const loadRequests = () => {
      try {
        if (user) {
          const userRequests = getRequestsByUserId(user.id, user.email)
          const formattedRequests = userRequests.map(req => ({
            id: req.id,
            title: req.serviceType || 'Custom Cleaning',
            description: req.notes || `Pembersihan di ${req.address}`,
            address: req.address,
            date: req.date,
            time: req.time,
            budget: req.budget,
            status: req.status,
            cleanerCount: req.interestedCleaners?.length || 0,
            cleanerName: req.acceptedCleanerName,
            images: req.images || [],
          }))
          setRequests(formattedRequests)
        } else {
          setRequests([])
        }
      } catch (error) {
        console.error('Error loading requests:', error)
        setRequests([])
      }
    }

    loadRequests()

    // Listen for updates
    const handleUpdate = () => {
      loadRequests()
    }
    window.addEventListener('requestsUpdated', handleUpdate)
    window.addEventListener('storage', handleUpdate)

    return () => {
      window.removeEventListener('requestsUpdated', handleUpdate)
      window.removeEventListener('storage', handleUpdate)
    }
  }, [user])

  const getFilteredRequests = () => {
    let filtered = requests
    if (activeTab !== 'all') {
      filtered = filtered.filter(r => r.status === activeTab)
    }
    if (searchQuery) {
      filtered = filtered.filter(r =>
        r.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.id.toLowerCase().includes(searchQuery.toLowerCase())
      )
    }
    return filtered
  }

  const getStatusBadge = (status: string) => {
    const styles = {
      'pending': 'bg-gray-100 text-gray-800',
      'accepted': 'bg-blue-100 text-blue-800',
      'in-progress': 'bg-amber-100 text-amber-800',
      'completed': 'bg-green-100 text-green-800',
      'cancelled': 'bg-red-100 text-red-800',
    }
    return styles[status as keyof typeof styles] || 'bg-gray-100 text-gray-800'
  }

  const getStatusLabel = (status: string) => {
    const labels = {
      'pending': 'Menunggu Cleaner',
      'accepted': 'Diterima',
      'in-progress': 'Sedang Dikerjakan',
      'completed': 'Selesai',
      'cancelled': 'Dibatalkan',
    }
    return labels[status as keyof typeof labels] || status
  }

  if (!user) {
    return (
      <UserLayout>
        <div className="text-center py-12">
          <p className="text-gray-500">Memuat...</p>
        </div>
      </UserLayout>
    )
  }

  return (
    <UserLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Request Saya</h1>
            <p className="text-gray-600">Kelola semua request pembersihan Anda</p>
          </div>
          <Link to="/user/requests/create">
            <Button className="bg-emerald-600 hover:bg-emerald-700 text-white">
              <Plus className="w-5 h-5 mr-2" />
              Buat Request Baru
            </Button>
          </Link>
        </div>

        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Cari request..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        {/* Tabs */}
        <div className="flex gap-2 border-b border-gray-200">
          {[
            { id: 'all', label: 'Semua' },
            { id: 'pending', label: 'Menunggu' },
            { id: 'accepted', label: 'Diterima' },
            { id: 'in-progress', label: 'Sedang Dikerjakan' },
            { id: 'completed', label: 'Selesai' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-6 py-3 font-medium transition ${
                activeTab === tab.id
                  ? 'text-emerald-600 border-b-2 border-emerald-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Requests List */}
        <div className="space-y-4">
          {getFilteredRequests().map((request) => (
            <Card key={request.id} className="hover:shadow-md transition">
              <CardContent className="p-6">
                {/* Image Preview */}
                {request.images && request.images.length > 0 && (
                  <div className="mb-4 rounded-lg overflow-hidden relative">
                    <img
                      src={request.images[0]}
                      alt="Preview"
                      className="w-full h-48 object-cover"
                    />
                    {request.images.length > 1 && (
                      <div className="absolute top-2 right-2 bg-black/50 text-white px-2 py-1 rounded-full text-xs flex items-center gap-1">
                        <ImageIcon className="w-3 h-3" />
                        {request.images.length} foto
                      </div>
                    )}
                  </div>
                )}
                
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="text-lg font-bold text-gray-900">{request.title}</h3>
                      <Badge className={getStatusBadge(request.status)}>
                        {getStatusLabel(request.status)}
                      </Badge>
                    </div>
                    <p className="text-gray-600 mb-3">{request.description}</p>
                    <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
                      <div className="flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        <span>{request.date} {request.time}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <MapPin className="w-4 h-4" />
                        <span>{request.address}</span>
                      </div>
                      {request.budget && (
                        <div className="flex items-center gap-1">
                          <DollarSign className="w-4 h-4" />
                          <span>{formatCurrency(parseInt(request.budget) || 0)}</span>
                        </div>
                      )}
                    </div>
                    {request.status === 'pending' && (
                      <p className="text-sm text-emerald-600 mt-2">
                        {request.cleanerCount} cleaner tertarik dengan request ini
                      </p>
                    )}
                    {request.status === 'accepted' && request.cleanerName && (
                      <p className="text-sm text-blue-600 mt-2">
                        Diterima oleh: <span className="font-medium">{request.cleanerName}</span>
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2 pt-4 border-t">
                  <Link to={`/user/requests/${request.id}`} className="flex-1">
                    <Button variant="outline" className="w-full">
                      <Eye className="w-4 h-4 mr-2" />
                      Lihat Detail
                    </Button>
                  </Link>
                  {request.status === 'pending' && (
                    <Button variant="outline" className="text-red-600 hover:text-red-700">
                      Batalkan
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {getFilteredRequests().length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500 mb-4">Tidak ada request ditemukan</p>
            <Link to="/user/requests/create">
              <Button className="bg-emerald-600 hover:bg-emerald-700 text-white">
                <Plus className="w-5 h-5 mr-2" />
                Buat Request Pertama
              </Button>
            </Link>
          </div>
        )}
      </div>
    </UserLayout>
  )
}

export default MyRequests
