import AdminLayout from '../components/admin/AdminLayout'
import SummaryCards from '../components/admin/SummaryCards'
import ChartsSection from '../components/admin/ChartsSection'
import RecentOrdersTable from '../components/admin/RecentOrdersTable'

const AdminDashboard = () => {
  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600">Welcome back, Admin</p>
        </div>

        <SummaryCards />
        <ChartsSection />
        <RecentOrdersTable />
      </div>
    </AdminLayout>
  )
}

export default AdminDashboard
