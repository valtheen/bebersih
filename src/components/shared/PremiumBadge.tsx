import { Crown } from 'lucide-react'

interface PremiumBadgeProps {
  size?: 'sm' | 'md' | 'lg'
}

const PremiumBadge = ({ size = 'md' }: PremiumBadgeProps) => {
  const sizeClasses = {
    sm: 'px-2 py-1 text-xs',
    md: 'px-3 py-1.5 text-sm',
    lg: 'px-4 py-2 text-base',
  }

  return (
    <div className={`inline-flex items-center gap-1.5 bg-gradient-to-r from-amber-500 to-amber-600 text-white rounded-full font-medium ${sizeClasses[size]}`}>
      <Crown className="w-4 h-4" />
      <span>Premium</span>
    </div>
  )
}

export default PremiumBadge
