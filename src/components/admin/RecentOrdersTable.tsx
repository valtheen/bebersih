import { Download } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

interface Order {
  id: string
  customer: string
  service: string
  cleaner: string
  date: string
  status: 'Completed' | 'In Progress' | 'Pending' | 'Cancelled'
  amount: string
}

const RecentOrdersTable = () => {
  const navigate = useNavigate()
  
  const orders: Order[] = [
    {
      id: 'ORD-2401',
      customer: 'John Doe',
      service: 'Deep Cleaning',
      cleaner: 'Maria Santos',
      date: '2024-01-10',
      status: 'Completed',
      amount: 'Rp 450,000'
    },
    {
      id: 'ORD-2402',
      customer: 'Sarah Wilson',
      service: 'Regular Cleaning',
      cleaner: 'Linda Chen',
      date: '2024-01-10',
      status: 'In Progress',
      amount: 'Rp 280,000'
    },
    {
      id: 'ORD-2403',
      customer: 'Michael Brown',
      service: 'Car Wash',
      cleaner: 'Robert Kim',
      date: '2024-01-09',
      status: 'Pending',
      amount: 'Rp 150,000'
    },
    {
      id: 'ORD-2404',
      customer: 'Emily Davis',
      service: 'Office Cleaning',
      cleaner: 'Ana Martinez',
      date: '2024-01-09',
      status: 'Completed',
      amount: 'Rp 680,000'
    },
    {
      id: 'ORD-2405',
      customer: 'David Lee',
      service: 'Deep Cleaning',
      cleaner: 'James Taylor',
      date: '2024-01-08',
      status: 'Cancelled',
      amount: 'Rp 450,000'
    }
  ]

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Completed':
        return 'bg-green-100 text-green-800'
      case 'In Progress':
        return 'bg-gray-100 text-gray-800'
      case 'Pending':
        return 'bg-gray-100 text-gray-800'
      case 'Cancelled':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-bold text-gray-900 mb-1">Recent Orders</h3>
          <p className="text-sm text-gray-600">Latest orders from your customers</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition">
          <Download className="w-4 h-4" />
          <span>Export</span>
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-200">
              <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Order ID</th>
              <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Customer</th>
              <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Service</th>
              <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Cleaner</th>
              <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Date</th>
              <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Status</th>
              <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Amount</th>
              <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Actions</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order.id} className="border-b border-gray-100 hover:bg-gray-50 transition">
                <td className="py-4 px-4 text-sm text-gray-900 font-medium">{order.id}</td>
                <td className="py-4 px-4 text-sm text-gray-700">{order.customer}</td>
                <td className="py-4 px-4 text-sm text-gray-700">{order.service}</td>
                <td className="py-4 px-4 text-sm text-gray-700">{order.cleaner}</td>
                <td className="py-4 px-4 text-sm text-gray-700">{order.date}</td>
                <td className="py-4 px-4">
                  <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}>
                    {order.status}
                  </span>
                </td>
                <td className="py-4 px-4 text-sm text-gray-900 font-medium">{order.amount}</td>
                <td className="py-4 px-4">
                  <button
                    onClick={() => navigate(`/admin/orders/${order.id}`)}
                    className="text-blue-600 hover:text-blue-700 text-sm font-medium transition-colors cursor-pointer"
                  >
                    View
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default RecentOrdersTable
