import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import UserLayout from '../../components/user/UserLayout'
import { Card, CardContent } from '../../components/ui/card'
import { Button } from '../../components/ui/button'
import { Badge } from '../../components/ui/badge'
import { Star, MapPin, Briefcase, ArrowRight } from 'lucide-react'

const SelectCleanerPage = () => {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const [selectedCleaner, setSelectedCleaner] = useState<string | null>(null)

  const cleaners = [
    {
      id: '1',
      name: 'Maria Santos',
      rating: 4.9,
      reviews: 234,
      jobs: 456,
      distance: '2.5 km',
      price: 'Rp 280,000',
      avatar: 'MS',
      available: true,
    },
    {
      id: '2',
      name: 'Linda Chen',
      rating: 4.8,
      reviews: 189,
      jobs: 389,
      distance: '3.2 km',
      price: 'Rp 280,000',
      avatar: 'LC',
      available: true,
    },
    {
      id: '3',
      name: 'Robert Kim',
      rating: 4.7,
      reviews: 156,
      jobs: 312,
      distance: '1.8 km',
      price: 'Rp 280,000',
      avatar: 'RK',
      available: true,
    },
    {
      id: '4',
      name: 'Ana Martinez',
      rating: 4.9,
      reviews: 278,
      jobs: 521,
      distance: '4.1 km',
      price: 'Rp 280,000',
      avatar: 'AM',
      available: false,
    },
  ]

  const handleSelectCleaner = (cleanerId: string) => {
    setSelectedCleaner(cleanerId)
  }

  const handleProceed = () => {
    if (selectedCleaner) {
      const serviceId = searchParams.get('service')
      const serviceType = searchParams.get('type')
      const date = searchParams.get('date')
      const time = searchParams.get('time')
      const address = searchParams.get('address')
      
      navigate(`/payment?service=${serviceId}&type=${serviceType}&date=${date}&time=${time}&address=${encodeURIComponent(address || '')}&cleaner=${selectedCleaner}`)
    }
  }

  return (
    <UserLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Pilih Cleaner</h1>
          <p className="text-gray-600">Pilih cleaner profesional untuk layanan Anda</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Cleaners List */}
          <div className="lg:col-span-2 space-y-4">
            {cleaners.map((cleaner) => (
              <Card
                key={cleaner.id}
                className={`cursor-pointer transition ${
                  selectedCleaner === cleaner.id
                    ? 'ring-2 ring-emerald-500 border-emerald-500'
                    : 'hover:shadow-lg'
                } ${!cleaner.available ? 'opacity-60' : ''}`}
                onClick={() => cleaner.available && handleSelectCleaner(cleaner.id)}
              >
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <div className="w-16 h-16 bg-emerald-500 rounded-full flex items-center justify-center text-white font-bold text-xl">
                      {cleaner.avatar}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-2">
                        <div>
                          <h3 className="font-bold text-gray-900">{cleaner.name}</h3>
                          {!cleaner.available && (
                            <Badge className="bg-gray-200 text-gray-700 mt-1">Tidak Tersedia</Badge>
                          )}
                        </div>
                        <p className="text-lg font-bold text-emerald-600">{cleaner.price}</p>
                      </div>
                      
                      <div className="flex items-center gap-4 mb-3">
                        <div className="flex items-center gap-1">
                          <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                          <span className="text-sm font-medium">{cleaner.rating}</span>
                          <span className="text-sm text-gray-500">({cleaner.reviews})</span>
                        </div>
                        <div className="flex items-center gap-1 text-sm text-gray-600">
                          <Briefcase className="w-4 h-4" />
                          <span>{cleaner.jobs} jobs</span>
                        </div>
                        <div className="flex items-center gap-1 text-sm text-gray-600">
                          <MapPin className="w-4 h-4" />
                          <span>{cleaner.distance}</span>
                        </div>
                      </div>

                      {selectedCleaner === cleaner.id && (
                        <div className="mt-3 p-3 bg-emerald-50 rounded-lg">
                          <p className="text-sm text-emerald-700 font-medium">✓ Cleaner dipilih</p>
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Summary */}
          <div>
            <Card className="sticky top-6">
              <CardContent className="p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Detail Pesanan</h3>
                <div className="space-y-3 mb-4 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Paket</span>
                    <span className="font-medium">{searchParams.get('type') || '-'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Tanggal</span>
                    <span className="font-medium">{searchParams.get('date') || '-'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Waktu</span>
                    <span className="font-medium">{searchParams.get('time') || '-'}</span>
                  </div>
                  <div className="border-t pt-3">
                    <div className="flex justify-between">
                      <span className="font-medium text-gray-900">Total</span>
                      <span className="text-lg font-bold text-emerald-600">{formatCurrency(280000)}</span>
                    </div>
                  </div>
                </div>
                <Button
                  onClick={handleProceed}
                  disabled={!selectedCleaner}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white"
                >
                  Lanjut ke Pembayaran
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </UserLayout>
  )
}

export default SelectCleanerPage
