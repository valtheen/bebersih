import { useState, useEffect } from 'react'
import AdminLayout from '../../components/admin/AdminLayout'
import { Card, CardContent } from '../../components/ui/card'
import { DollarSign, TrendingUp, CreditCard, Crown, Zap, Shield, ArrowDown } from 'lucide-react'
import { 
  getRevenue, 
  getTotalRevenue, 
  getRevenueByCategoryTotal,
  getRevenueStats,
  RevenueCategory 
} from '../../lib/revenueStorage'
import { formatCurrency } from '../../lib/settingsStorage'
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'

const RevenueDashboard = () => {
  const [selectedPeriod, setSelectedPeriod] = useState<'today' | 'week' | 'month' | 'all'>('month')
  const [revenue, setRevenue] = useState<any[]>([])
  const [stats, setStats] = useState<any>(null)

  useEffect(() => {
    loadRevenueData()
    
    const handleUpdate = () => {
      loadRevenueData()
    }
    window.addEventListener('revenueUpdated', handleUpdate)
    return () => window.removeEventListener('revenueUpdated', handleUpdate)
  }, [selectedPeriod])

  const loadRevenueData = () => {
    const now = new Date()
    let startDate: Date | undefined
    let endDate: Date | undefined

    switch (selectedPeriod) {
      case 'today':
        startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate())
        endDate = now
        break
      case 'week':
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
        endDate = now
        break
      case 'month':
        startDate = new Date(now.getFullYear(), now.getMonth(), 1)
        endDate = now
        break
      default:
        startDate = undefined
        endDate = undefined
    }

    const allRevenue = getRevenue()
    const filteredRevenue = startDate && endDate
      ? allRevenue.filter(entry => {
          const entryDate = new Date(entry.timestamp)
          return entryDate >= startDate! && entryDate <= endDate!
        })
      : allRevenue

    setRevenue(filteredRevenue)
    setStats(getRevenueStats(startDate, endDate))
  }

  const categoryLabels: Record<RevenueCategory, string> = {
    service_fee: 'Service Fee',
    subscription: 'Subscription',
    boost: 'Boost',
    rush_order: 'Rush Order',
    insurance: 'Insurance',
    withdrawal_fee: 'Withdrawal Fee',
    verification: 'Verification',
  }

  const categoryColors: Record<RevenueCategory, string> = {
    service_fee: '#10b981',
    subscription: '#f59e0b',
    boost: '#8b5cf6',
    rush_order: '#ef4444',
    insurance: '#3b82f6',
    withdrawal_fee: '#6b7280',
    verification: '#ec4899',
  }

  // Prepare chart data
  const chartData = revenue.reduce((acc: any, entry) => {
    const date = new Date(entry.timestamp).toLocaleDateString('id-ID', { month: 'short', day: 'numeric' })
    const existing = acc.find((item: any) => item.date === date)
    if (existing) {
      existing[categoryLabels[entry.category]] = (existing[categoryLabels[entry.category]] || 0) + entry.amount
      existing.total = existing.total + entry.amount
    } else {
      acc.push({
        date,
        [categoryLabels[entry.category]]: entry.amount,
        total: entry.amount,
      })
    }
    return acc
  }, []).sort((a: any, b: any) => new Date(a.date).getTime() - new Date(b.date).getTime())

  const pieData = Object.keys(categoryLabels).map(category => ({
    name: categoryLabels[category as RevenueCategory],
    value: getRevenueByCategoryTotal(category as RevenueCategory, 
      selectedPeriod === 'today' ? new Date(new Date().setHours(0,0,0,0)) : undefined,
      selectedPeriod === 'all' ? undefined : new Date()
    ),
    color: categoryColors[category as RevenueCategory],
  })).filter(item => item.value > 0)

  const summaryCards = [
    {
      label: 'Total Revenue',
      value: formatCurrency(stats?.total || 0),
      icon: DollarSign,
      color: 'bg-emerald-500',
      change: '+12.5%',
    },
    {
      label: 'Subscriptions',
      value: formatCurrency(stats?.byCategory?.subscription || 0),
      icon: Crown,
      color: 'bg-amber-500',
    },
    {
      label: 'Service Fees',
      value: formatCurrency(stats?.byCategory?.service_fee || 0),
      icon: CreditCard,
      color: 'bg-blue-500',
    },
    {
      label: 'Boosts',
      value: formatCurrency(stats?.byCategory?.boost || 0),
      icon: Zap,
      color: 'bg-purple-500',
    },
  ]

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Revenue Dashboard</h1>
            <p className="text-gray-600">Track semua income platform</p>
          </div>
          <select
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value as any)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            <option value="today">Hari Ini</option>
            <option value="week">7 Hari Terakhir</option>
            <option value="month">Bulan Ini</option>
            <option value="all">Semua Waktu</option>
          </select>
        </div>

        {/* Summary Cards */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {summaryCards.map((card, index) => {
            const Icon = card.icon
            return (
              <Card key={index}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600 mb-1">{card.label}</p>
                      <p className="text-2xl font-bold text-gray-900">{card.value}</p>
                      {card.change && (
                        <p className="text-xs text-emerald-600 mt-1">{card.change}</p>
                      )}
                    </div>
                    <div className={`w-12 h-12 ${card.color} rounded-xl flex items-center justify-center`}>
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>

        {/* Charts */}
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Revenue Over Time */}
          <Card>
            <CardContent className="p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Revenue Over Time</h3>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip formatter={(value: number) => formatCurrency(value)} />
                  <Legend />
                  <Line type="monotone" dataKey="total" stroke="#10b981" strokeWidth={2} name="Total Revenue" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Revenue by Category */}
          <Card>
            <CardContent className="p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Revenue by Category</h3>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: number) => formatCurrency(value)} />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Revenue Breakdown */}
        <Card>
          <CardContent className="p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Revenue Breakdown</h3>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
              {Object.keys(categoryLabels).map((category) => {
                const amount = stats?.byCategory?.[category as RevenueCategory] || 0
                const percentage = stats?.total > 0 ? ((amount / stats.total) * 100).toFixed(1) : '0'
                return (
                  <div key={category} className="p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <div 
                        className="w-3 h-3 rounded-full" 
                        style={{ backgroundColor: categoryColors[category as RevenueCategory] }}
                      />
                      <span className="text-sm font-medium text-gray-700">
                        {categoryLabels[category as RevenueCategory]}
                      </span>
                    </div>
                    <p className="text-xl font-bold text-gray-900">{formatCurrency(amount)}</p>
                    <p className="text-xs text-gray-500">{percentage}% dari total</p>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>

        {/* Recent Revenue Entries */}
        <Card>
          <CardContent className="p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Recent Revenue Entries</h3>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Date</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Category</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Description</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {revenue.slice(0, 10).map((entry) => (
                    <tr key={entry.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 text-sm text-gray-900">
                        {new Date(entry.timestamp).toLocaleDateString('id-ID', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <span 
                          className="px-2 py-1 rounded-full text-xs font-medium"
                          style={{
                            backgroundColor: `${categoryColors[entry.category]}20`,
                            color: categoryColors[entry.category],
                          }}
                        >
                          {categoryLabels[entry.category]}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">{entry.description}</td>
                      <td className="px-6 py-4 text-sm font-medium text-gray-900">
                        {formatCurrency(entry.amount)}
                      </td>
                    </tr>
                  ))}
                  {revenue.length === 0 && (
                    <tr>
                      <td colSpan={4} className="px-6 py-8 text-center text-gray-500">
                        Belum ada revenue data
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  )
}

export default RevenueDashboard
