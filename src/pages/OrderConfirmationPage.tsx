import { useState } from 'react'
import { Link, useSearchParams, useNavigate } from 'react-router-dom'
import { Card, CardContent } from '../components/ui/card'
import { Button } from '../components/ui/button'
import { CheckCircle2, Calendar, MapPin, User, ArrowRight, ArrowLeft, X } from 'lucide-react'
import Logo from '../components/Logo'
import CancelBookingModal from '../components/shared/CancelBookingModal'

const OrderConfirmationPage = () => {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const [showCancelModal, setShowCancelModal] = useState(false)
  
  const orderId = searchParams.get('orderId') || 'ORD-000000'
  const serviceType = searchParams.get('service') || 'Regular'
  const date = searchParams.get('date') || ''
  const time = searchParams.get('time') || ''
  const address = searchParams.get('address') || ''
  const cleanerId = searchParams.get('cleaner') || '1'
  const total = searchParams.get('total') || '290000'

  const cleanerName = 'Maria Santos' // In production, fetch from API

  const handleCancelBooking = () => {
    // Handle cancel booking logic here
    // For now, just navigate back to user dashboard
    showSuccess('Booking berhasil dibatalkan')
    navigate('/user')
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="container mx-auto px-4 py-4">
          <Link to="/user" className="inline-block">
            <Logo variant="dark" size="md" />
          </Link>
        </div>
      </header>

      <div className="container mx-auto px-4 py-12 max-w-2xl">
        {/* Back Button */}
        <div className="mb-6">
          <Button
            variant="outline"
            onClick={() => navigate(-1)}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Kembali
          </Button>
        </div>

        <div className="text-center mb-8">
          {/* Success Animation */}
          <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6 animate-bounce">
            <CheckCircle2 className="w-12 h-12 text-emerald-600" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Pesanan Berhasil!</h1>
          <p className="text-gray-600">Pesanan Anda telah dikonfirmasi dan akan segera diproses</p>
        </div>

        <Card>
          <CardContent className="p-6">
            <div className="text-center mb-6">
              <p className="text-sm text-gray-600 mb-1">Order ID</p>
              <p className="text-2xl font-bold text-gray-900">{orderId}</p>
            </div>

            <div className="space-y-4 mb-6">
              {/* Service Details */}
              <div className="flex items-start gap-4 p-4 bg-gray-50 rounded-xl">
                <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center flex-shrink-0">
                  <CheckCircle2 className="w-6 h-6 text-emerald-600" />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-gray-900 mb-1">Layanan</p>
                  <p className="text-gray-600">{serviceType} Cleaning</p>
                </div>
              </div>

              {/* Cleaner Info */}
              <div className="flex items-start gap-4 p-4 bg-gray-50 rounded-xl">
                <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center flex-shrink-0">
                  <User className="w-6 h-6 text-emerald-600" />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-gray-900 mb-1">Cleaner</p>
                  <p className="text-gray-600">{cleanerName}</p>
                </div>
              </div>

              {/* Date & Time */}
              <div className="flex items-start gap-4 p-4 bg-gray-50 rounded-xl">
                <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Calendar className="w-6 h-6 text-emerald-600" />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-gray-900 mb-1">Tanggal & Waktu</p>
                  <p className="text-gray-600">{date} pukul {time}</p>
                </div>
              </div>

              {/* Address */}
              <div className="flex items-start gap-4 p-4 bg-gray-50 rounded-xl">
                <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center flex-shrink-0">
                  <MapPin className="w-6 h-6 text-emerald-600" />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-gray-900 mb-1">Alamat</p>
                  <p className="text-gray-600">{address}</p>
                </div>
              </div>

              {/* Total Payment */}
              <div className="border-t pt-4">
                <div className="flex justify-between items-center">
                  <span className="text-lg font-medium text-gray-900">Total Pembayaran</span>
                  <span className="text-2xl font-bold text-emerald-600">
                    Rp {parseInt(total).toLocaleString('id-ID')}
                  </span>
                </div>
              </div>
            </div>

            {/* QR Code Placeholder */}
            <div className="text-center mb-6 p-6 bg-gray-50 rounded-xl">
              <p className="text-sm text-gray-600 mb-2">Scan untuk tracking pesanan</p>
              <div className="w-32 h-32 bg-white border-2 border-gray-200 rounded-lg mx-auto flex items-center justify-center">
                <p className="text-xs text-gray-400">QR Code</p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-3">
              <Link to={`/user/orders/${orderId}`}>
                <Button className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-3">
                  Lihat Detail Pesanan
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </Link>
              <div className="grid grid-cols-2 gap-3">
                <Link to="/user">
                  <Button variant="outline" className="w-full py-3">
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Dashboard
                  </Button>
                </Link>
                <Button
                  variant="outline"
                  onClick={() => setShowCancelModal(true)}
                  className="w-full py-3 text-red-600 hover:text-red-700 hover:bg-red-50 border-red-300"
                >
                  <X className="w-4 h-4 mr-2" />
                  Batalkan Booking
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Info */}
        <div className="mt-6 text-center">
          <p className="text-sm text-gray-600">
            Notifikasi akan dikirim ke email Anda. Cleaner akan menghubungi Anda sebelum waktu layanan.
          </p>
        </div>
      </div>

      {/* Cancel Booking Modal */}
      <CancelBookingModal
        isOpen={showCancelModal}
        onClose={() => setShowCancelModal(false)}
        onConfirm={handleCancelBooking}
        orderId={orderId}
        title="Batalkan Booking"
      />
    </div>
  )
}

export default OrderConfirmationPage
