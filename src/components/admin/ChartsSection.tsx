import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'

const ChartsSection = () => {
  const orderData = [
    { month: 'Jan', orders: 1200 },
    { month: 'Feb', orders: 1350 },
    { month: 'Mar', orders: 1500 },
    { month: 'Apr', orders: 1650 },
    { month: 'May', orders: 1320 },
    { month: 'Jun', orders: 1800 },
  ]

  const revenueData = [
    { month: 'Jan', revenue: 65 },
    { month: 'Feb', revenue: 72 },
    { month: 'Mar', revenue: 85 },
    { month: 'Apr', revenue: 95 },
    { month: 'May', revenue: 88 },
    { month: 'Jun', revenue: 110 },
  ]

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Order Trends */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <div className="mb-6">
          <h3 className="text-lg font-bold text-gray-900 mb-1">Order Trends</h3>
          <p className="text-sm text-gray-600">Monthly order statistics</p>
        </div>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={orderData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="month" stroke="#6b7280" />
            <YAxis stroke="#6b7280" domain={[0, 1800]} ticks={[0, 450, 900, 1350, 1800]} />
            <Tooltip
              contentStyle={{
                backgroundColor: '#fff',
                border: '1px solid #e5e7eb',
                borderRadius: '8px',
              }}
            />
            <Line
              type="monotone"
              dataKey="orders"
              stroke="#3b82f6"
              strokeWidth={2}
              dot={{ fill: '#3b82f6', r: 4 }}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Revenue Trends */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <div className="mb-6">
          <h3 className="text-lg font-bold text-gray-900 mb-1">Revenue Trends</h3>
          <p className="text-sm text-gray-600">Monthly revenue in millions (Rp)</p>
        </div>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={revenueData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="month" stroke="#6b7280" />
            <YAxis stroke="#6b7280" domain={[0, 120]} ticks={[0, 30, 60, 90, 120]} />
            <Tooltip
              contentStyle={{
                backgroundColor: '#fff',
                border: '1px solid #e5e7eb',
                borderRadius: '8px',
              }}
              formatter={(value: number) => `Rp ${value}M`}
            />
            <Bar dataKey="revenue" fill="#8b5cf6" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

export default ChartsSection
