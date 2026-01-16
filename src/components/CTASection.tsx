import { Shield, Star, Clock, ArrowRight } from 'lucide-react'

const CTASection = () => {
  return (
    <section className="py-20 bg-white">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <div className="bg-blue-600 rounded-3xl p-12 text-center">
            {/* Headline */}
            <h2 className="text-4xl lg:text-5xl font-bold text-white mb-4">
              Siap Untuk Rumah & Kendaraan yang Bersih?
            </h2>
            <p className="text-white/90 text-lg mb-8 max-w-2xl mx-auto">
              Bergabunglah dengan ribuan pelanggan yang telah merasakan pengalaman kebersihan terbaik. Pesan layanan sekarang!
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-wrap justify-center gap-4 mb-8">
              <button className="bg-yellow-400 hover:bg-yellow-500 text-gray-900 px-8 py-4 rounded-lg font-semibold text-lg flex items-center gap-2 transition">
                Mulai Sekarang
                <ArrowRight className="w-5 h-5" />
              </button>
              <button className="bg-transparent hover:bg-white/10 text-white px-8 py-4 rounded-lg font-semibold text-lg flex items-center gap-2 border-2 border-white transition">
                Hubungi Kami
              </button>
            </div>

            {/* Feature Highlights */}
            <div className="flex flex-wrap justify-center gap-8 text-white">
              <div className="flex items-center gap-2">
                <Shield className="w-6 h-6 text-green-400" />
                <span className="font-medium">100% Aman</span>
              </div>
              <div className="flex items-center gap-2">
                <Star className="w-6 h-6 text-yellow-400" />
                <span className="font-medium">Rating Tinggi</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-6 h-6 text-blue-300" />
                <span className="font-medium">24/7 Support</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default CTASection
