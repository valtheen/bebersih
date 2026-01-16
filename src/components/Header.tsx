import { Home } from 'lucide-react'

const Header = () => {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-white shadow-sm">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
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
              <h1 className="text-2xl font-bold text-gray-900">BEBERSIH</h1>
              <p className="text-xs text-gray-600">CLEAN LIVING</p>
            </div>
          </div>

          {/* Navigation */}
          <nav className="hidden md:flex items-center gap-8">
            <a href="#beranda" className="text-gray-700 hover:text-blue-600 transition">Beranda</a>
            <a href="#layanan" className="text-gray-700 hover:text-blue-600 transition">Layanan</a>
            <a href="#cara-kerja" className="text-gray-700 hover:text-blue-600 transition">Cara Kerja</a>
            <a href="#tentang" className="text-gray-700 hover:text-blue-600 transition">Tentang</a>
            <a href="#kontak" className="text-gray-700 hover:text-blue-600 transition">Kontak</a>
          </nav>

          {/* Action Buttons */}
          <div className="flex items-center gap-4">
            <button className="text-gray-700 hover:text-blue-600 transition">Masuk</button>
            <button className="bg-yellow-400 hover:bg-yellow-500 text-white px-6 py-2 rounded-lg font-medium transition">
              Mulai Gratis
            </button>
          </div>
        </div>
      </div>
    </header>
  )
}

export default Header
