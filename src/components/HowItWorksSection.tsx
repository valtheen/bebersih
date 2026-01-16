import { Check, Calendar, Wallet } from 'lucide-react'
import { Play } from 'lucide-react'

const HowItWorksSection = () => {
  const steps = [
    {
      number: '01',
      icon: Check,
      title: 'Pilih Layanan',
      description: 'Pilih jenis layanan kebersihan yang Anda butuhkan dari katalog lengkap kami',
      color: 'bg-blue-500',
      badgeColor: 'bg-blue-600',
      lineColor: 'bg-blue-500'
    },
    {
      number: '02',
      icon: Calendar,
      title: 'Pilih Jadwal',
      description: 'Tentukan cleaner profesional dan jadwal yang sesuai dengan waktu Anda',
      color: 'bg-green-500',
      badgeColor: 'bg-green-600',
      lineColor: 'bg-green-500'
    },
    {
      number: '03',
      icon: Wallet,
      title: 'Bayar & Selesai',
      description: 'Lakukan pembayaran aman dan tunggu cleaner datang sesuai jadwal',
      color: 'bg-yellow-500',
      badgeColor: 'bg-yellow-600',
      lineColor: 'bg-yellow-500'
    }
  ]

  return (
    <section className="py-20 bg-white">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 bg-green-500 text-white px-4 py-1.5 rounded-full text-sm mb-4">
            <Play className="w-4 h-4" />
            <span>Proses Mudah</span>
          </div>
          <h2 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-4">
            Cara Kerja
          </h2>
          <p className="text-gray-600 text-lg">
            Tiga langkah mudah untuk mendapatkan layanan kebersihan terbaik
          </p>
        </div>

        {/* Steps */}
        <div className="grid md:grid-cols-3 gap-8 relative">
          {steps.map((step, index) => {
            const Icon = step.icon
            const isLast = index === steps.length - 1
            
            return (
              <div key={index} className="relative">
                {/* Connecting Line */}
                {!isLast && (
                  <div className={`hidden md:block absolute top-12 left-full w-full h-0.5 ${step.lineColor} z-0`}
                    style={{ width: 'calc(100% - 4rem)', marginLeft: '4rem' }}
                  ></div>
                )}

                {/* Step Card */}
                <div className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-xl transition-shadow relative z-10">
                  {/* Icon with Badge */}
                  <div className="relative mb-6">
                    <div className={`w-20 h-20 ${step.color} rounded-full flex items-center justify-center mx-auto`}>
                      <Icon className="w-10 h-10 text-white" />
                    </div>
                    <div className={`absolute -top-2 -right-2 ${step.badgeColor} text-white text-xs font-bold px-3 py-1 rounded-full`}>
                      {step.number}
                    </div>
                  </div>

                  {/* Content */}
                  <h3 className="text-2xl font-bold text-gray-900 mb-4 text-center">
                    {step.title}
                  </h3>
                  <p className="text-gray-600 text-center leading-relaxed">
                    {step.description}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

export default HowItWorksSection
