import { useState, useEffect } from 'react'
import CleanerLayout from '../../components/cleaner/CleanerLayout'
import { Card, CardContent } from '../../components/ui/card'
import { Badge } from '../../components/ui/badge'
import { Button } from '../../components/ui/button'
import { Search, Calendar, CheckCircle2, Play } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../components/shared/AuthContext'
import { getRequestsByCleanerId, updateRequest } from '../../lib/requestsStorage'
import { formatCurrency } from '../../lib/settingsStorage'
import { useConfirm } from '../../components/shared/useConfirm'
import { addNotification } from '../../lib/notificationsStorage'

const MyJobs = () => {
  const { user } = useAuth()
  const navigate = useNavigate()
  const { confirm, ConfirmDialog } = useConfirm()
  const [activeTab, setActiveTab] = useState('all')
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list')
  const [jobs, setJobs] = useState<any[]>([])

  useEffect(() => {
    const loadJobs = () => {
      if (user) {
        const cleanerRequests = getRequestsByCleanerId(user.id, user.email)
        const formattedJobs = cleanerRequests
          .filter(req => req.status !== 'pending' && req.status !== 'cancelled')
          .map(req => ({
            id: req.id,
            service: req.serviceType,
            customer: req.userName,
            date: req.date,
            time: req.time,
            status: req.status as 'accepted' | 'in-progress' | 'completed',
            amount: formatCurrency(parseInt(req.budget) || 0),
          }))
        setJobs(formattedJobs)
      }
    }

    loadJobs()

    // Listen for updates
    const handleUpdate = () => {
      loadJobs()
    }
    window.addEventListener('requestsUpdated', handleUpdate)
    window.addEventListener('storage', handleUpdate)

    return () => {
      window.removeEventListener('requestsUpdated', handleUpdate)
      window.removeEventListener('storage', handleUpdate)
    }
  }, [user])

  const getFilteredJobs = () => {
    if (activeTab === 'all') return jobs
    return jobs.filter(j => j.status === activeTab)
  }

  const handleStartJob = async (jobId: string) => {
    const confirmed = await confirm({
      title: 'Mulai Job',
      message: 'Mulai job ini? Status akan berubah menjadi "Sedang Dikerjakan".',
      confirmText: 'Ya, Mulai',
      cancelText: 'Batal',
      type: 'info',
    })

    if (confirmed) {
      updateRequest(jobId, { status: 'in-progress' })
      
      const job = jobs.find(j => j.id === jobId)
      if (job && user) {
        addNotification({
          type: 'order',
          title: 'Job Dimulai',
          message: `Job ${job.service} telah dimulai.`,
          link: `/cleaner/jobs/${jobId}`,
          role: 'cleaner',
        })
      }
      
      navigate(`/cleaner/jobs/${jobId}`)
    }
  }

  const handleCompleteJob = (jobId: string) => {
    navigate(`/cleaner/jobs/${jobId}`)
  }

  const getStatusBadge = (status: string) => {
    const styles = {
      'accepted': 'bg-blue-100 text-blue-800',
      'in-progress': 'bg-amber-100 text-amber-800',
      'completed': 'bg-green-100 text-green-800',
    }
    return styles[status as keyof typeof styles] || 'bg-gray-100 text-gray-800'
  }

  const getStatusLabel = (status: string) => {
    const labels = {
      'accepted': 'Accepted',
      'in-progress': 'In Progress',
      'completed': 'Completed',
    }
    return labels[status as keyof typeof labels] || status
  }

  return (
    <CleanerLayout>
      {ConfirmDialog}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">My Jobs</h1>
            <p className="text-gray-600">Kelola semua job Anda</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded-lg transition ${
                viewMode === 'list' ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-600'
              }`}
            >
              List
            </button>
            <button
              onClick={() => setViewMode('calendar')}
              className={`p-2 rounded-lg transition ${
                viewMode === 'calendar' ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-600'
              }`}
            >
              <Calendar className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 border-b border-gray-200">
          {[
            { id: 'all', label: 'Semua' },
            { id: 'accepted', label: 'Accepted' },
            { id: 'in-progress', label: 'In Progress' },
            { id: 'completed', label: 'Completed' },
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

        {/* Jobs List */}
        {viewMode === 'list' && (
          <div className="space-y-4">
            {getFilteredJobs().map((job) => (
              <Card key={job.id} className="hover:shadow-md transition">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="font-bold text-gray-900">{job.service}</h3>
                        <Badge className={getStatusBadge(job.status)}>
                          {getStatusLabel(job.status)}
                        </Badge>
                      </div>
                      <p className="text-gray-600 mb-1">{job.customer}</p>
                      <div className="flex items-center gap-4 text-sm text-gray-500">
                        <span>{job.date} {job.time}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold text-emerald-600">{job.amount}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 pt-4 border-t">
                    <Link to={`/cleaner/jobs/${job.id}`} className="flex-1">
                      <Button variant="outline" className="w-full">
                        Lihat Detail
                      </Button>
                    </Link>
                    {job.status === 'accepted' && (
                      <Button 
                        onClick={() => handleStartJob(job.id)}
                        className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white"
                      >
                        <Play className="w-4 h-4 mr-2" />
                        Mulai Job
                      </Button>
                    )}
                    {job.status === 'in-progress' && (
                      <Button 
                        onClick={() => handleCompleteJob(job.id)}
                        className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white"
                      >
                        <CheckCircle2 className="w-4 h-4 mr-2" />
                        Selesaikan
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Calendar View */}
        {viewMode === 'calendar' && (
          <Card>
            <CardContent className="p-6">
              <div className="text-center py-12">
                <Calendar className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">Calendar view coming soon</p>
              </div>
            </CardContent>
          </Card>
        )}

        {getFilteredJobs().length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500">Tidak ada job ditemukan</p>
          </div>
        )}
      </div>
    </CleanerLayout>
  )
}

export default MyJobs
