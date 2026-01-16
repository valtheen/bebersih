import { Card, CardContent } from '../ui/card'
import { Badge } from '../ui/badge'
import { Button } from '../ui/button'
import { Eye, X, Star } from 'lucide-react'
import { Link } from 'react-router-dom'

interface OrderCardProps {
  id: string
  service: string
  cleaner: string
  date: string
  time: string
  status: 'Pending' | 'In Progress' | 'Completed' | 'Cancelled'
  amount: string
  onViewDetails?: () => void
  onCancel?: () => void
  onRate?: () => void
}

const OrderCard = ({ 
  id, 
  service, 
  cleaner, 
  date, 
  time, 
  status, 
  amount,
  onViewDetails,
  onCancel,
  onRate
}: OrderCardProps) => {
  const getStatusBadge = (status: string) => {
    const styles = {
      'Completed': 'bg-green-100 text-green-800',
      'In Progress': 'bg-blue-100 text-blue-800',
      'Pending': 'bg-gray-100 text-gray-800',
      'Cancelled': 'bg-red-100 text-red-800',
    }
    return styles[status as keyof typeof styles] || 'bg-gray-100 text-gray-800'
  }

  return (
    <Card className="hover:shadow-md transition">
      <CardContent className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div>
            <p className="text-sm text-gray-500 mb-1">Order ID: {id}</p>
            <h3 className="text-lg font-bold text-gray-900 mb-2">{service}</h3>
            <div className="flex items-center gap-4 text-sm text-gray-600">
              <span>{cleaner}</span>
              <span>•</span>
              <span>{date} {time}</span>
            </div>
          </div>
          <Badge className={getStatusBadge(status)}>{status}</Badge>
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-gray-200">
          <p className="text-lg font-bold text-emerald-600">{amount}</p>
          <div className="flex items-center gap-2">
            {status === 'Pending' && onCancel && (
              <Button
                variant="outline"
                size="sm"
                onClick={onCancel}
                className="text-red-600 hover:text-red-700"
              >
                <X className="w-4 h-4 mr-1" />
                Batalkan
              </Button>
            )}
            {status === 'Completed' && onRate && (
              <Button
                variant="outline"
                size="sm"
                onClick={onRate}
                className="text-amber-600 hover:text-amber-700"
              >
                <Star className="w-4 h-4 mr-1" />
                Beri Rating
              </Button>
            )}
            <Link to={`/user/orders/${id}`}>
              <Button variant="outline" size="sm">
                <Eye className="w-4 h-4 mr-1" />
                Detail
              </Button>
            </Link>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export default OrderCard
