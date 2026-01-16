import { Card, CardContent } from '../ui/card'
import { Button } from '../ui/button'
import { Badge } from '../ui/badge'
import { Star, ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'

interface ServiceCardProps {
  id: string
  name: string
  category: string
  price: string
  rating: number
  reviews: number
  icon: React.ElementType
  iconColor: string
  bgColor: string
  onClick?: () => void
}

const ServiceCard = ({ 
  name, 
  category, 
  price, 
  rating, 
  reviews, 
  icon: Icon, 
  iconColor, 
  bgColor,
  id 
}: ServiceCardProps) => {
  return (
    <Card className="group hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
      <CardContent className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className={`w-16 h-16 ${bgColor} rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform`}>
            <Icon className={`w-8 h-8 ${iconColor}`} />
          </div>
          <Badge className="bg-gray-100 text-gray-700">{category}</Badge>
        </div>
        
        <h3 className="text-xl font-bold text-gray-900 mb-2">{name}</h3>
        
        <div className="flex items-center gap-2 mb-3">
          <div className="flex items-center">
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                className={`w-4 h-4 ${
                  i < Math.floor(rating)
                    ? 'fill-amber-400 text-amber-400'
                    : 'fill-gray-200 text-gray-200'
                }`}
              />
            ))}
          </div>
          <span className="text-sm text-gray-600">{rating}</span>
          <span className="text-sm text-gray-400">({reviews} reviews)</span>
        </div>
        
        <div className="flex items-center justify-between">
          <p className="text-lg font-bold text-emerald-600">{price}</p>
          <Link to={`/user/services/${id}`}>
            <Button className="bg-emerald-600 hover:bg-emerald-700 text-white">
              Pilih Layanan
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  )
}

export default ServiceCard
