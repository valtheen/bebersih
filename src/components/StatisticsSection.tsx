import { Star, Shield, MapPin } from 'lucide-react'

const StatisticsSection = () => {
  const stats = [
    {
      icon: Star,
      value: '5000+',
      label: 'Pelanggan Puas'
    },
    {
      icon: Shield,
      value: '200+',
      label: 'Cleaner Profesional'
    },
    {
      icon: MapPin,
      value: '15+',
      label: 'Kota Terlayani'
    },
    {
      icon: Star,
      value: '4.9',
      label: 'Rating Rata-rata'
    }
  ]

  return (
    <section className="py-20 bg-gradient-to-b from-blue-900 to-blue-950 relative overflow-hidden">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="text-4xl lg:text-5xl font-bold text-white mb-4">
            BEBERSIH dalam Angka
          </h2>
          <p className="text-white/80 text-lg max-w-2xl mx-auto">
            Kepercayaan ribuan pelanggan adalah motivasi kami untuk terus berkembang
          </p>
        </div>

        {/* Statistics Cards */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, index) => {
            const Icon = stat.icon
            return (
              <div
                key={index}
                className="bg-white/10 backdrop-blur-xl rounded-3xl p-8 border border-white/20 shadow-xl"
              >
                <div className="flex flex-col items-center text-center">
                  <div className="mb-4">
                    <Icon className="w-12 h-12 text-yellow-400" strokeWidth={1.5} />
                  </div>
                  <div className="text-5xl font-bold text-white mb-2">
                    {stat.value}
                  </div>
                  <div className="text-white/90 text-lg">
                    {stat.label}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

export default StatisticsSection
