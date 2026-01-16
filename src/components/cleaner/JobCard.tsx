import { Card, CardContent } from '../ui/card'
import { Badge } from '../ui/badge'
import { Button } from '../ui/button'
import { MapPin, Clock, DollarSign, User, Check, X, Image as ImageIcon } from 'lucide-react'
import { Link } from 'react-router-dom'

interface JobCardProps {
  id: string
  title: string
  description?: string
  customer: string
  date: string
  time: string
  address: string
  distance: string
  budget: string
  status?: 'pending' | 'accepted' | 'in-progress' | 'completed'
  cleaningItems?: string[]
  interestedCount?: number
  coordinates?: { lat: number; lng: number }
  images?: string[]
  onAccept?: () => void
  onReject?: () => void
  onViewDetails?: () => void
  onOpenMaps?: () => void
}

const JobCard = ({
  id,
  title,
  description,
  customer,
  date,
  time,
  address,
  distance,
  budget,
  status = 'pending',
  cleaningItems = [],
  interestedCount = 0,
  coordinates,
  images = [],
  onAccept,
  onReject,
  onViewDetails,
  onOpenMaps,
}: JobCardProps) => {
  const getStatusBadge = () => {
    switch (status) {
      case 'accepted':
        return <Badge className="bg-blue-100 text-blue-800">Accepted</Badge>
      case 'in-progress':
        return <Badge className="bg-amber-100 text-amber-800">In Progress</Badge>
      case 'completed':
        return <Badge className="bg-green-100 text-green-800">Completed</Badge>
      default:
        return null
    }
  }

  return (
    <Card className="hover:shadow-md transition">
      <CardContent className="p-6">
        {/* Image Preview */}
        {images && images.length > 0 && (
          <div className="mb-4 rounded-lg overflow-hidden">
            <img
              src={images[0]}
              alt="Preview"
              className="w-full h-48 object-cover"
            />
            {images.length > 1 && (
              <div className="absolute top-2 right-2 bg-black/50 text-white px-2 py-1 rounded-full text-xs flex items-center gap-1">
                <ImageIcon className="w-3 h-3" />
                {images.length} foto
              </div>
            )}
          </div>
        )}
        
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <h3 className="font-bold text-gray-900">{title}</h3>
              {getStatusBadge()}
            </div>
            {description && (
              <p className="text-sm text-gray-600 mb-2">{description}</p>
            )}
            <div className="flex items-center gap-2 text-sm text-gray-600 mb-1">
              <User className="w-4 h-4" />
              <span>{customer}</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-600 mb-1">
              <Clock className="w-4 h-4" />
              <span>{date} {time}</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-600 mb-1">
              <MapPin className="w-4 h-4" />
              <span>{address}</span>
              <span className="text-gray-400">• {distance}</span>
            </div>
            {coordinates && onOpenMaps && (
              <button
                onClick={onOpenMaps}
                className="text-xs text-emerald-600 hover:text-emerald-700 mt-1 flex items-center gap-1"
              >
                <MapPin className="w-3 h-3" />
                Buka di Maps
              </button>
            )}
            {cleaningItems.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-2">
                {cleaningItems.slice(0, 3).map((item, idx) => (
                  <span key={idx} className="px-2 py-1 bg-emerald-100 text-emerald-700 text-xs rounded-full">
                    {item}
                  </span>
                ))}
                {cleaningItems.length > 3 && (
                  <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">
                    +{cleaningItems.length - 3}
                  </span>
                )}
              </div>
            )}
            {status === 'pending' && interestedCount > 0 && (
              <p className="text-xs text-emerald-600 mt-2">
                {interestedCount} cleaner tertarik
              </p>
            )}
          </div>
          <div className="text-right">
            <p className="text-lg font-bold text-emerald-600">{budget}</p>
          </div>
        </div>

        {status === 'pending' && (
          <div className="flex gap-2 pt-4 border-t">
            <Button
              onClick={onAccept}
              className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              <Check className="w-4 h-4 mr-1" />
              Terima
            </Button>
            <Button
              onClick={onReject}
              variant="outline"
              className="flex-1 text-red-600 hover:text-red-700 hover:bg-red-50"
            >
              <X className="w-4 h-4 mr-1" />
              Tolak
            </Button>
          </div>
        )}

        {status !== 'pending' && (
          <Link to={`/cleaner/jobs/${id}`}>
            <Button variant="outline" className="w-full mt-4">
              Lihat Detail
            </Button>
          </Link>
        )}
      </CardContent>
    </Card>
  )
}

export default JobCard
