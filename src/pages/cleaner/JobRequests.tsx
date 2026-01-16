import { useState, useEffect, useMemo } from 'react'
import CleanerLayout from '../../components/cleaner/CleanerLayout'
import JobCard from '../../components/cleaner/JobCard'
import { Search, Filter } from 'lucide-react'
import { getCurrentLocation, geocodeAddress, calculateDistance, formatDistance } from '../../lib/geolocation'
import type { Coordinates } from '../../lib/geolocation'
import { getPendingRequests, acceptRequest, addInterestedCleaner } from '../../lib/requestsStorage'
import { useAuth } from '../../components/shared/AuthContext'
import { addNotification } from '../../lib/notificationsStorage'
import { formatCurrency } from '../../lib/settingsStorage'
import { useToast } from '../../components/shared/ToastProvider'
import { useConfirm } from '../../components/shared/useConfirm'

interface JobWithDistance {
  id: string
  title: string
  description: string
  customer: string
  date: string
  time: string
  address: string
  distance: string
  budget: string
  status: 'pending' | 'accepted' | 'in-progress' | 'completed'
  cleaningItems: string[]
  interestedCount: number
  coordinates?: Coordinates
  distanceKm?: number
  budgetNumber?: number
  images?: string[]
}

const JobRequests = () => {
  const [searchQuery, setSearchQuery] = useState('')
  const [filter, setFilter] = useState('all')
  const [cleanerLocation, setCleanerLocation] = useState<Coordinates | null>(null)
  const [loadingLocation, setLoadingLocation] = useState(true)
  const { user } = useAuth()
  const { showSuccess, showError } = useToast()
  const { confirm, ConfirmDialog } = useConfirm()

  // Get cleaner's current location
  useEffect(() => {
    const fetchLocation = async () => {
      try {
        const location = await getCurrentLocation()
        setCleanerLocation(location)
      } catch (error) {
        console.error('Error getting location:', error)
        // Fallback to default Jakarta location
        setCleanerLocation({ lat: -6.2088, lng: 106.8456 })
      } finally {
        setLoadingLocation(false)
      }
    }
    fetchLocation()
  }, [])

  const [jobsData, setJobsData] = useState<JobWithDistance[]>([])

  // Load requests from storage
  useEffect(() => {
    const loadRequests = () => {
      const requests = getPendingRequests()
      const jobs: JobWithDistance[] = requests.map(req => ({
        id: req.id,
        title: `${req.serviceType} Cleaning`,
        description: req.notes || `Pembersihan ${req.serviceType} di ${req.address}`,
        customer: req.userName,
        date: req.date,
        time: req.time,
        address: req.address,
        distance: 'Calculating...',
        budget: formatCurrency(parseInt(req.budget) || 0),
        status: req.status as 'pending',
        cleaningItems: req.cleaningItems || [],
        interestedCount: req.interestedCleaners?.length || 0,
        budgetNumber: parseInt(req.budget) || 0,
        coordinates: req.coordinates,
        images: req.images || [],
      }))
      setJobsData(jobs)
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
  }, [])

  // Enrich jobs with distance when location is available
  useEffect(() => {
    if (!loadingLocation && cleanerLocation && jobsData.length > 0) {
      const enrichJobs = async () => {
        const enriched = await Promise.all(
          jobsData.map(async (job) => {
            // Use coordinates from request if available, otherwise geocode
            if (job.coordinates) {
              const distanceKm = calculateDistance(cleanerLocation, job.coordinates)
              return {
                ...job,
                distanceKm,
                distance: formatDistance(distanceKm),
              }
            } else {
              try {
                const jobCoordinates = await geocodeAddress(job.address)
                const distanceKm = calculateDistance(cleanerLocation, jobCoordinates)
                return {
                  ...job,
                  coordinates: jobCoordinates,
                  distanceKm,
                  distance: formatDistance(distanceKm),
                }
              } catch (error) {
                console.error(`Error geocoding ${job.address}:`, error)
                return job
              }
            }
          })
        )
        setJobsData(enriched)
      }
      enrichJobs()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cleanerLocation, loadingLocation])


  // Filter and sort jobs
  const filteredAndSortedJobs = useMemo(() => {
    let filtered = [...jobsData]

    // Search filter
    if (searchQuery) {
      filtered = filtered.filter(
        (job) =>
          job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          job.customer.toLowerCase().includes(searchQuery.toLowerCase()) ||
          job.address.toLowerCase().includes(searchQuery.toLowerCase())
      )
    }

    // Sort filter
    if (filter === 'nearby' || filter === 'terdekat') {
      filtered = filtered.sort((a, b) => {
        const distA = a.distanceKm || Infinity
        const distB = b.distanceKm || Infinity
        return distA - distB
      })
    } else if (filter === 'high-pay' || filter === 'tertinggi') {
      filtered = filtered.sort((a, b) => {
        const budgetA = a.budgetNumber || 0
        const budgetB = b.budgetNumber || 0
        return budgetB - budgetA
      })
    } else if (filter === 'low-pay') {
      filtered = filtered.sort((a, b) => {
        const budgetA = a.budgetNumber || 0
        const budgetB = b.budgetNumber || 0
        return budgetA - budgetB
      })
    }

    return filtered
  }, [jobsData, searchQuery, filter])

  const handleAccept = async (jobId: string) => {
    if (!user) {
      showError('Anda harus login sebagai cleaner')
      return
    }

    const confirmed = await confirm({
      title: 'Terima Job Request',
      message: 'Terima job request ini? Setelah diterima, request akan menjadi milik Anda dan cleaner lain tidak bisa mengambilnya.',
      confirmText: 'Ya, Terima',
      cancelText: 'Batal',
      type: 'info',
    })

    if (confirmed) {
      const request = getPendingRequests().find(req => req.id === jobId)
      if (request) {
        acceptRequest(jobId, user.id, user.name || 'Cleaner', user.email)
        
        // Create notification for user
        addNotification({
          type: 'order',
          title: 'Request Diterima',
          message: `${user.name || 'Seorang cleaner'} telah menerima request pembersihan ${request.serviceType} Anda`,
          link: `/user/requests/${jobId}`,
          role: 'user',
        })

        // Create notification for cleaner
        addNotification({
          type: 'order',
          title: 'Request Diterima',
          message: `Anda telah menerima request pembersihan ${request.serviceType} dari ${request.userName}`,
          link: `/cleaner/jobs/${jobId}`,
          role: 'cleaner',
        })

        showSuccess('Job request berhasil diterima! Silakan hubungi customer untuk koordinasi lebih lanjut.')
        
        // Refresh the list
        const requests = getPendingRequests()
        const jobs: JobWithDistance[] = requests.map(req => ({
          id: req.id,
          title: `${req.serviceType} Cleaning`,
          description: req.notes || `Pembersihan ${req.serviceType} di ${req.address}`,
          customer: req.userName,
          date: req.date,
          time: req.time,
          address: req.address,
          distance: 'Calculating...',
          budget: formatCurrency(parseInt(req.budget) || 0),
          status: req.status as 'pending',
          cleaningItems: req.cleaningItems || [],
          interestedCount: req.interestedCleaners?.length || 0,
          budgetNumber: parseInt(req.budget) || 0,
          images: req.images || [],
        }))
        setJobsData(jobs)
      }
    }
  }

  const handleReject = (jobId: string) => {
    // For now, reject just removes from view (doesn't actually reject)
    // In a real system, this might mark the cleaner as "not interested"
    console.log('Reject job:', jobId)
  }

  return (
    <CleanerLayout>
      {ConfirmDialog}
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Request Tersedia</h1>
          <p className="text-gray-600">Lihat dan ambil request pembersihan dari customer</p>
        </div>

        {/* Search and Filter */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Cari job requests..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="all">Semua</option>
              <option value="terdekat">Terdekat</option>
              <option value="tertinggi">Bayaran Tertinggi</option>
              <option value="low-pay">Bayaran Terendah</option>
            </select>
          </div>
        </div>

        {/* Loading State */}
        {loadingLocation && (
          <div className="text-center py-12">
            <p className="text-gray-500">Memuat lokasi dan menghitung jarak...</p>
          </div>
        )}

        {/* Jobs List */}
        {!loadingLocation && (
          <>
            <div className="space-y-4">
              {filteredAndSortedJobs.map((job) => (
                <JobCard
                  key={job.id}
                  id={job.id}
                  title={job.title}
                  description={job.description}
                  customer={job.customer}
                  date={job.date}
                  time={job.time}
                  address={job.address}
                  distance={job.distance}
                  budget={job.budget}
                  status={job.status}
                  cleaningItems={job.cleaningItems}
                  interestedCount={job.interestedCount}
                  coordinates={job.coordinates}
                  images={job.images}
                  onAccept={() => handleAccept(job.id)}
                  onReject={() => handleReject(job.id)}
                  onOpenMaps={() => {
                    if (job.coordinates) {
                      // Open in Google Maps
                      window.open(
                        `https://www.google.com/maps/dir/?api=1&destination=${job.coordinates.lat},${job.coordinates.lng}`,
                        '_blank'
                      )
                    }
                  }}
                />
              ))}
            </div>

            {filteredAndSortedJobs.length === 0 && (
              <div className="text-center py-12">
                <p className="text-gray-500">Tidak ada job requests ditemukan</p>
              </div>
            )}
          </>
        )}
      </div>
    </CleanerLayout>
  )
}

export default JobRequests
