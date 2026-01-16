import { Home, Car, Sparkles, Star } from 'lucide-react'

const HeroSection = () => {
  return (
    <section className="relative min-h-screen bg-[#1A202C] pt-20 overflow-hidden">
      {/* Grid Pattern Background */}
      <div className="absolute inset-0 opacity-10" style={{
        backgroundImage: 'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)',
        backgroundSize: '50px 50px'
      }}></div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-20 relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left Content */}
          <div className="space-y-8">
            {/* Tag */}
            <div className="inline-flex items-center gap-2 bg-green-500 text-white px-4 py-1.5 rounded-full text-sm">
              <span>•</span>
              <span>Platform Kebersihan #1 di Indonesia</span>
            </div>

            {/* Headline */}
            <div className="space-y-2">
              <h1 className="text-5xl lg:text-6xl font-bold text-white leading-tight">
                Rumah & Kendaraan
              </h1>
              <h1 className="text-5xl lg:text-6xl font-bold text-yellow-400 leading-tight">
                Bersih Sempurna
              </h1>
            </div>

            {/* Description */}
            <p className="text-gray-300 text-lg leading-relaxed max-w-xl">
              Platform terpercaya yang menghubungkan Anda dengan cleaner profesional terverifikasi. 
              Layanan cepat, mudah, dan aman dengan jaminan kepuasan 100%.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-wrap gap-4">
              <button className="bg-yellow-400 hover:bg-yellow-500 text-gray-900 px-8 py-4 rounded-lg font-semibold text-lg flex items-center gap-2 transition">
                Pesan Sekarang
                <span>→</span>
              </button>
              <button className="bg-white/10 hover:bg-white/20 backdrop-blur-sm text-white px-8 py-4 rounded-lg font-semibold text-lg flex items-center gap-2 border border-white/20 transition">
                <span>▷</span>
                Lihat Demo
              </button>
            </div>

            {/* Social Proof */}
            <div className="flex items-center gap-4 pt-4">
              <div className="flex -space-x-2">
                {['A', 'B', 'C', 'D'].map((letter, idx) => (
                  <div key={idx} className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center text-white font-bold border-2 border-[#1A202C]">
                    {letter}
                  </div>
                ))}
              </div>
              <div className="text-white">
                <p className="font-semibold">5000+ Pelanggan Puas</p>
                <div className="flex items-center gap-1">
                  <Star className="w-5 h-5 text-yellow-400 fill-yellow-400" />
                  <Star className="w-5 h-5 text-yellow-400 fill-yellow-400" />
                  <Star className="w-5 h-5 text-yellow-400 fill-yellow-400" />
                  <Star className="w-5 h-5 text-yellow-400 fill-yellow-400" />
                  <Star className="w-5 h-5 text-yellow-400 fill-yellow-400" />
                  <span className="ml-2 text-yellow-400">4.9/5</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Content - Glassmorphism Panel */}
          <div className="relative">
            <div className="bg-blue-900/30 backdrop-blur-xl rounded-3xl p-8 border border-white/10 shadow-2xl">
              {/* Home Cleaning Card */}
              <div className="mb-6 relative">
                <div className="flex items-start gap-4">
                  <div className="w-20 h-20 bg-blue-500 rounded-2xl flex items-center justify-center">
                    <Home className="w-10 h-10 text-white" />
                  </div>
                  <div className="flex-1 bg-white/90 backdrop-blur-sm rounded-xl p-4 shadow-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <Home className="w-5 h-5 text-blue-500" />
                      <span className="font-semibold text-gray-900">Home Cleaning</span>
                    </div>
                    <p className="text-gray-600 text-sm">Mulai 99K</p>
                  </div>
                </div>
              </div>

              {/* Vehicle Wash Card */}
              <div className="relative">
                <div className="flex items-start gap-4">
                  <div className="relative">
                    <div className="w-16 h-16 bg-blue-500 rounded-2xl flex items-center justify-center">
                      <Car className="w-8 h-8 text-white" />
                    </div>
                    <div className="absolute -top-1 -right-1">
                      <Sparkles className="w-6 h-6 text-yellow-400" />
                    </div>
                  </div>
                  <div className="flex-1 bg-white/90 backdrop-blur-sm rounded-xl p-4 shadow-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <Car className="w-5 h-5 text-blue-500" />
                      <span className="font-semibold text-gray-900">Vehicle Wash</span>
                    </div>
                    <p className="text-gray-600 text-sm">Mulai 49K</p>
                  </div>
                </div>
              </div>

              {/* Rating */}
              <div className="mt-6 flex items-center gap-2">
                <Star className="w-5 h-5 text-yellow-400 fill-yellow-400" />
                <Star className="w-5 h-5 text-yellow-400 fill-yellow-400" />
                <Star className="w-5 h-5 text-yellow-400 fill-yellow-400" />
                <Star className="w-5 h-5 text-yellow-400 fill-yellow-400" />
                <Star className="w-5 h-5 text-yellow-400 fill-yellow-400" />
                <span className="ml-2 text-white font-semibold">4.9</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default HeroSection
