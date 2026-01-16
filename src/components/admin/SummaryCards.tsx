import { Users, ShoppingCart, DollarSign, Sparkles, TrendingUp } from 'lucide-react'

const SummaryCards = () => {
  const cards = [
    {
      icon: Users,
      label: 'Total Users',
      value: '12,458',
      change: '+12.5%',
      color: 'bg-green-500',
      textColor: 'text-green-600'
    },
    {
      icon: ShoppingCart,
      label: 'Total Orders',
      value: '8,234',
      change: '+8.2%',
      color: 'bg-blue-500',
      textColor: 'text-blue-600'
    },
    {
      icon: DollarSign,
      label: 'Total Revenue',
      value: 'Rp 456.7M',
      change: '+15.3%',
      color: 'bg-purple-500',
      textColor: 'text-purple-600'
    },
    {
      icon: Sparkles,
      label: 'Active Cleaners',
      value: '342',
      change: '+5.7%',
      color: 'bg-orange-500',
      textColor: 'text-orange-600'
    }
  ]

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {cards.map((card, index) => {
        const Icon = card.icon
        return (
          <div
            key={index}
            className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow"
          >
            <div className="flex items-center justify-between mb-4">
              <div className={`w-12 h-12 ${card.color} rounded-lg flex items-center justify-center`}>
                <Icon className="w-6 h-6 text-white" />
              </div>
            </div>
            <div>
              <p className="text-gray-600 text-sm mb-1">{card.label}</p>
              <p className="text-2xl font-bold text-gray-900 mb-2">{card.value}</p>
              <div className="flex items-center gap-1">
                <TrendingUp className={`w-4 h-4 ${card.textColor}`} />
                <span className={`text-sm font-medium ${card.textColor}`}>
                  {card.change} from last month
                </span>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}

export default SummaryCards
