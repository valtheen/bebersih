import { Shield, Clock, Wallet, Star } from 'lucide-react'
import { ArrowLeftRight } from 'lucide-react'

const FeaturesSection = () => {
  const features = [
    {
      icon: Shield,
      title: 'Cleaner Terverifikasi',
      description: 'Semua cleaner telah melalui proses verifikasi ketat dan pelatihan profesional',
      color: 'text-blue-500'
    },
    {
      icon: Clock,
      title: 'Booking Fleksibel',
      description: 'Pilih jadwal sesuai kenyamanan Anda, tersedia 24/7 setiap hari',
      color: 'text-blue-500'
    },
    {
      icon: Wallet,
      title: 'Pembayaran Aman',
      description: 'Multi metode pembayaran dengan sistem escrow untuk keamanan transaksi',
      color: 'text-yellow-500'
    },
    {
      icon: Star,
      title: 'Rating & Review',
      description: 'Transparansi kualitas layanan melalui rating dan review pelanggan asli',
      color: 'text-purple-500'
    }
  ]

  return (
    <section className="py-20 bg-gray-50">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 text-blue-500 text-sm mb-4">
            <ArrowLeftRight className="w-4 h-4" />
            <span>Keunggulan Kami</span>
          </div>
          <h2 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-4">
            Kenapa Pilih BEBERSIH?
          </h2>
          <p className="text-gray-600 text-lg max-w-2xl mx-auto">
            Platform terbaik dengan layanan profesional dan terpercaya untuk kebersihan rumah dan kendaraan Anda
          </p>
        </div>

        {/* Feature Cards */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => {
            const Icon = feature.icon
            return (
              <div
                key={index}
                className="bg-white rounded-2xl p-6 shadow-sm hover:shadow-lg transition-shadow"
              >
                <div className={`w-12 h-12 ${feature.color} mb-4`}>
                  <Icon className="w-full h-full" strokeWidth={1.5} />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">
                  {feature.title}
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

export default FeaturesSection
