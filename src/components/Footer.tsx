import { Home, Phone, Mail, Shield } from 'lucide-react'

const Footer = () => {
  return (
    <footer className="bg-[#1A202C] text-white py-16">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid md:grid-cols-4 gap-8 mb-8">
          {/* Brand Column */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center">
                  <Home className="w-6 h-6 text-white" />
                </div>
                <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full flex items-center justify-center">
                  <span className="text-white text-xs">✓</span>
                </div>
              </div>
              <div>
                <h3 className="text-xl font-bold">BEBERSIH</h3>
                <p className="text-sm text-gray-400">CLEAN LIVING</p>
              </div>
            </div>
            <p className="text-gray-300 text-sm leading-relaxed">
              Platform terpercaya yang menghubungkan Anda dengan cleaner profesional untuk layanan kebersihan terbaik di Indonesia.
            </p>
            <div className="flex items-center gap-2 text-green-400">
              <Shield className="w-5 h-5" />
              <span className="text-sm">Terdaftar & Diawasi OJK</span>
            </div>
          </div>

          {/* Tentang Kami Column */}
          <div>
            <h4 className="font-bold text-lg mb-4">Tentang Kami</h4>
            <ul className="space-y-2 text-gray-300 text-sm">
              <li><a href="#" className="hover:text-white transition">Tentang BEBERSIH</a></li>
              <li><a href="#" className="hover:text-white transition">Cara Kerja</a></li>
              <li><a href="#" className="hover:text-white transition">Blog</a></li>
              <li><a href="#" className="hover:text-white transition">Karir</a></li>
              <li><a href="#" className="hover:text-white transition">Press Kit</a></li>
            </ul>
          </div>

          {/* Layanan Column */}
          <div>
            <h4 className="font-bold text-lg mb-4">Layanan</h4>
            <ul className="space-y-2 text-gray-300 text-sm">
              <li><a href="#" className="hover:text-white transition">Home Cleaning</a></li>
              <li><a href="#" className="hover:text-white transition">Vehicle Cleaning</a></li>
              <li><a href="#" className="hover:text-white transition">Daftar Jadi Cleaner</a></li>
              <li><a href="#" className="hover:text-white transition">Harga</a></li>
              <li><a href="#" className="hover:text-white transition">Area Layanan</a></li>
            </ul>
          </div>

          {/* Kontak Column */}
          <div>
            <h4 className="font-bold text-lg mb-4">Kontak</h4>
            <div className="space-y-3 text-gray-300 text-sm mb-6">
              <div className="flex items-center gap-2">
                <Phone className="w-5 h-5 text-blue-400" />
                <span>+62 812 3456 7890</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-5 h-5 text-blue-400" />
                <span>hello@bebersih.id</span>
              </div>
            </div>
            <div className="mb-4">
              <p className="text-white font-medium mb-3">Download App</p>
              <div className="flex flex-col gap-2">
                <button className="bg-gray-700 hover:bg-gray-600 text-white px-4 py-2 rounded-lg text-sm transition">
                  App Store
                </button>
                <button className="bg-gray-700 hover:bg-gray-600 text-white px-4 py-2 rounded-lg text-sm transition">
                  Play Store
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-gray-700 pt-8 text-center text-gray-400 text-sm">
          <p>© 2024 BEBERSIH. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}

export default Footer
