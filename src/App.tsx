import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { AuthProvider } from './components/shared/AuthContext'
import { ToastProvider } from './components/shared/ToastProvider'
import ProtectedRoute from './components/shared/ProtectedRoute'
import Home from './pages/Home'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import PaymentPage from './pages/PaymentPage'
import OrderConfirmationPage from './pages/OrderConfirmationPage'

// User Pages
import UserDashboard from './pages/user/UserDashboard'
import CreateRequest from './pages/user/CreateRequest'
import MyRequests from './pages/user/MyRequests'
import RequestDetail from './pages/user/RequestDetail'
import BrowseServices from './pages/user/BrowseServices'
import ServiceDetails from './pages/user/ServiceDetails'
import BookingPage from './pages/user/BookingPage'
import SelectCleanerPage from './pages/user/SelectCleanerPage'
import MyOrders from './pages/user/MyOrders'
import OrderTracking from './pages/user/OrderTracking'
import UserProfile from './pages/user/UserProfile'
import UserSettings from './pages/user/UserSettings'
import UserWallet from './pages/user/WalletPage'
import ComplaintPage from './pages/user/ComplaintPage'
import ChatListPage from './pages/user/ChatListPage'
import ChatPage from './pages/user/ChatPage'
import UserSubscriptionPage from './pages/user/SubscriptionPage'

// Cleaner Pages
import CleanerDashboard from './pages/cleaner/CleanerDashboard'
import JobRequests from './pages/cleaner/JobRequests'
import JobDetails from './pages/cleaner/JobDetails'
import MyJobs from './pages/cleaner/MyJobs'
import EarningsPage from './pages/cleaner/EarningsPage'
import CleanerProfile from './pages/cleaner/CleanerProfile'
import CleanerSettings from './pages/cleaner/CleanerSettings'
import CleanerWallet from './pages/cleaner/WalletPage'
import CleanerChatListPage from './pages/cleaner/ChatListPage'
import CleanerChatPage from './pages/cleaner/ChatPage'
import CleanerSubscriptionPage from './pages/cleaner/SubscriptionPage'

// Admin Pages
import AdminDashboard from './pages/AdminDashboard'
import AdminLoginPage from './pages/admin/AdminLoginPage'
import UsersManagement from './pages/admin/UsersManagement'
import OrdersManagement from './pages/admin/OrdersManagement'
import OrderDetail from './pages/admin/OrderDetail'
import CleanersManagement from './pages/admin/CleanersManagement'
import CleanerDetail from './pages/admin/CleanerDetail'
import ServicesManagement from './pages/admin/ServicesManagement'
import ServiceDetail from './pages/admin/ServiceDetail'
import PromotionsManagement from './pages/admin/PromotionsManagement'
import SettingsPage from './pages/admin/SettingsPage'
import ComplaintsManagement from './pages/admin/ComplaintsManagement'
import RevenueDashboard from './pages/admin/RevenueDashboard'
import SubscriptionPaymentPage from './pages/SubscriptionPaymentPage'
import NotFound from './pages/NotFound'

function App() {
  return (
    <Router>
      <ToastProvider>
        <AuthProvider>
          <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/payment" element={<PaymentPage />} />
        <Route path="/order-confirmation" element={<OrderConfirmationPage />} />
        <Route path="/subscription/payment" element={<SubscriptionPaymentPage />} />

        {/* User Routes */}
        <Route
          path="/user"
          element={
            <ProtectedRoute allowedRoles={['user']}>
              <UserDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/user/requests/create"
          element={
            <ProtectedRoute allowedRoles={['user']}>
              <CreateRequest />
            </ProtectedRoute>
          }
        />
        <Route
          path="/user/requests"
          element={
            <ProtectedRoute allowedRoles={['user']}>
              <MyRequests />
            </ProtectedRoute>
          }
        />
        <Route
          path="/user/requests/:id"
          element={
            <ProtectedRoute allowedRoles={['user']}>
              <RequestDetail />
            </ProtectedRoute>
          }
        />
        <Route
          path="/user/services"
          element={
            <ProtectedRoute allowedRoles={['user']}>
              <BrowseServices />
            </ProtectedRoute>
          }
        />
        <Route
          path="/user/services/:id"
          element={
            <ProtectedRoute allowedRoles={['user']}>
              <ServiceDetails />
            </ProtectedRoute>
          }
        />
        <Route
          path="/user/booking"
          element={
            <ProtectedRoute allowedRoles={['user']}>
              <BookingPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/user/booking/select-cleaner"
          element={
            <ProtectedRoute allowedRoles={['user']}>
              <SelectCleanerPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/user/orders"
          element={
            <ProtectedRoute allowedRoles={['user']}>
              <MyOrders />
            </ProtectedRoute>
          }
        />
        <Route
          path="/user/orders/:id"
          element={
            <ProtectedRoute allowedRoles={['user']}>
              <OrderTracking />
            </ProtectedRoute>
          }
        />
        <Route
          path="/user/profile"
          element={
            <ProtectedRoute allowedRoles={['user']}>
              <UserProfile />
            </ProtectedRoute>
          }
        />
        <Route
          path="/user/settings"
          element={
            <ProtectedRoute allowedRoles={['user']}>
              <UserSettings />
            </ProtectedRoute>
          }
        />
        <Route
          path="/user/subscription"
          element={
            <ProtectedRoute allowedRoles={['user']}>
              <UserSubscriptionPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/user/wallet"
          element={
            <ProtectedRoute allowedRoles={['user']}>
              <UserWallet />
            </ProtectedRoute>
          }
        />
        <Route
          path="/user/requests/:id/complaint"
          element={
            <ProtectedRoute allowedRoles={['user']}>
              <ComplaintPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/user/chat"
          element={
            <ProtectedRoute allowedRoles={['user']}>
              <ChatListPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/user/chat/:chatId/:requestId?"
          element={
            <ProtectedRoute allowedRoles={['user']}>
              <ChatPage />
            </ProtectedRoute>
          }
        />

        {/* Cleaner Routes */}
        <Route
          path="/cleaner"
          element={
            <ProtectedRoute allowedRoles={['cleaner']}>
              <CleanerDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/cleaner/jobs/requests"
          element={
            <ProtectedRoute allowedRoles={['cleaner']}>
              <JobRequests />
            </ProtectedRoute>
          }
        />
        <Route
          path="/cleaner/jobs"
          element={
            <ProtectedRoute allowedRoles={['cleaner']}>
              <MyJobs />
            </ProtectedRoute>
          }
        />
        <Route
          path="/cleaner/jobs/:id"
          element={
            <ProtectedRoute allowedRoles={['cleaner']}>
              <JobDetails />
            </ProtectedRoute>
          }
        />
        <Route
          path="/cleaner/earnings"
          element={
            <ProtectedRoute allowedRoles={['cleaner']}>
              <EarningsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/cleaner/profile"
          element={
            <ProtectedRoute allowedRoles={['cleaner']}>
              <CleanerProfile />
            </ProtectedRoute>
          }
        />
        <Route
          path="/cleaner/settings"
          element={
            <ProtectedRoute allowedRoles={['cleaner']}>
              <CleanerSettings />
            </ProtectedRoute>
          }
        />
        <Route
          path="/cleaner/subscription"
          element={
            <ProtectedRoute allowedRoles={['cleaner']}>
              <CleanerSubscriptionPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/cleaner/wallet"
          element={
            <ProtectedRoute allowedRoles={['cleaner']}>
              <CleanerWallet />
            </ProtectedRoute>
          }
        />
        <Route
          path="/cleaner/chat"
          element={
            <ProtectedRoute allowedRoles={['cleaner']}>
              <CleanerChatListPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/cleaner/chat/:chatId/:requestId?"
          element={
            <ProtectedRoute allowedRoles={['cleaner']}>
              <CleanerChatPage />
            </ProtectedRoute>
          }
        />

        {/* Admin Routes */}
        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/users"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <UsersManagement />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/orders"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <OrdersManagement />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/orders/:id"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <OrderDetail />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/cleaners"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <CleanersManagement />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/cleaners/:id"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <CleanerDetail />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/services"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <ServicesManagement />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/services/:id"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <ServiceDetail />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/promotions"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <PromotionsManagement />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/revenue"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <RevenueDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/settings"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <SettingsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/complaints"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <ComplaintsManagement />
            </ProtectedRoute>
          }
        />

        {/* 404 */}
        <Route path="*" element={<NotFound />} />
        </Routes>
        </AuthProvider>
      </ToastProvider>
    </Router>
  )
}

export default App

