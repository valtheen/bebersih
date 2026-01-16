import { Home, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'

interface LogoProps {
  variant?: 'light' | 'dark'
  showText?: boolean
  size?: 'sm' | 'md' | 'lg'
}

const Logo = ({ variant = 'light', showText = true, size = 'md' }: LogoProps) => {
  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-12 h-12'
  }

  const iconSizes = {
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-7 h-7'
  }

  const sparkleSizes = {
    sm: 'w-2 h-2',
    md: 'w-2.5 h-2.5',
    lg: 'w-3 h-3'
  }

  const textColor = variant === 'light' ? 'text-white' : 'text-slate-900'
  const subtitleColor = variant === 'light' ? 'text-white/70' : 'text-slate-500'
  const bgColor = 'bg-gradient-to-br from-sky-500 to-sky-600'

  return (
    <Link to="/" className="flex items-center gap-3 group">
      <div className="relative">
        <div className={`${sizeClasses[size]} ${bgColor} rounded-2xl flex items-center justify-center shadow-lg shadow-sky-500/30 group-hover:shadow-sky-500/50 transition-all duration-300 group-hover:scale-105`}>
          <Home className={`${iconSizes[size]} text-white`} />
        </div>
        <div className={`absolute -top-1 -right-1 ${size === 'sm' ? 'w-3 h-3' : size === 'md' ? 'w-4 h-4' : 'w-5 h-5'} bg-emerald-400 rounded-full flex items-center justify-center ring-2 ring-white`}>
          <Sparkles className={`${sparkleSizes[size]} text-white`} />
        </div>
      </div>
      {showText && (
        <div className="flex flex-col">
          <span className={`${size === 'sm' ? 'text-lg' : size === 'md' ? 'text-xl' : 'text-2xl'} font-bold tracking-tight ${textColor}`}>
            BEBERSIH
          </span>
          <span className={`${size === 'sm' ? 'text-[9px]' : size === 'md' ? 'text-[10px]' : 'text-xs'} font-medium tracking-widest uppercase ${subtitleColor}`}>
            CLEAN LIVING
          </span>
        </div>
      )}
    </Link>
  )
}

export default Logo
