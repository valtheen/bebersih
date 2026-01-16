import { useState, useEffect, useRef } from "react"
import React from "react"
import { Link } from "react-router-dom"
import { Button } from "../components/ui/button"
import { Card, CardContent } from "../components/ui/card"
import { Badge } from "../components/ui/badge"
import Logo from "../components/Logo"
import {
  Sparkles,
  Home,
  Car,
  Shield,
  Clock,
  Wallet,
  Star,
  CheckCircle2,
  Calendar,
  CreditCard,
  Facebook,
  Instagram,
  Twitter,
  Linkedin,
  ChevronRight,
  MapPin,
  Menu,
  X,
  Play,
  Droplets,
  Zap,
  Phone,
  Mail,
  ArrowRight,
} from "lucide-react"

export default function BebersihLandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20)
    }
    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  // Store scroll position in ref to preserve it
  const scrollPositionRef = useRef(0)

  // Lock body scroll when mobile menu is open and preserve scroll position
  useEffect(() => {
    if (mobileMenuOpen) {
      // Save current scroll position BEFORE locking
      const currentScroll = window.scrollY || window.pageYOffset || document.documentElement.scrollTop
      scrollPositionRef.current = currentScroll
      
      // Lock scroll and preserve position
      document.body.style.overflow = 'hidden'
      document.body.style.position = 'fixed'
      document.body.style.top = `-${currentScroll}px`
      document.body.style.width = '100%'
      document.body.style.left = '0'
      document.body.style.right = '0'
    } else {
      // Get saved scroll position
      const savedScroll = scrollPositionRef.current
      
      // Unlock scroll first
      document.body.style.overflow = ''
      document.body.style.position = ''
      document.body.style.top = ''
      document.body.style.width = ''
      document.body.style.left = ''
      document.body.style.right = ''
      
      // Restore scroll position after styles are reset
      // Use double requestAnimationFrame to ensure DOM is fully updated
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (savedScroll >= 0) {
            window.scrollTo({
              top: savedScroll,
              behavior: 'auto' // Instant, no animation
            })
          }
        })
      })
    }
    
    return () => {
      // Cleanup on unmount
      if (!mobileMenuOpen) {
        document.body.style.overflow = ''
        document.body.style.position = ''
        document.body.style.top = ''
        document.body.style.width = ''
        document.body.style.left = ''
        document.body.style.right = ''
      }
    }
  }, [mobileMenuOpen])

  return (
    <div className="min-h-screen bg-white font-sans antialiased">
      {/* Navbar/Header - Sticky with Glass Effect */}
      <nav
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
          scrolled ? "bg-white/95 backdrop-blur-xl shadow-lg shadow-slate-900/5" : "bg-transparent"
        }`}
      >
        <div className="container mx-auto px-4 lg:px-8">
          <div className="flex items-center justify-between h-20">
            {/* Logo Section */}
            <Logo variant={scrolled ? "dark" : "light"} size="lg" />

            {/* Desktop Navigation */}
            <div className="hidden lg:flex items-center gap-1">
              {["Beranda", "Layanan", "Cara Kerja", "Tentang", "Kontak"].map((item) => {
                const hash = item === "Cara Kerja" ? "#cara-kerja" : `#${item.toLowerCase().replace(" ", "-")}`
                return (
                  <a
                    key={item}
                    href={hash}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 hover:bg-slate-900/5 ${
                      scrolled
                        ? "text-slate-700 hover:text-slate-900"
                        : "text-white/90 hover:text-white hover:bg-white/10"
                    }`}
                    onClick={(e) => {
                      e.preventDefault()
                      const element = document.querySelector(hash)
                      if (element) {
                        const elementTop = element.getBoundingClientRect().top + window.pageYOffset
                        const offset = 80 // Navbar height
                        window.scrollTo({
                          top: Math.max(0, elementTop - offset),
                          behavior: 'smooth'
                        })
                      } else if (hash === '#beranda' || hash === '#') {
                        window.scrollTo({
                          top: 0,
                          behavior: 'smooth'
                        })
                      }
                    }}
                  >
                    {item}
                  </a>
                )
              })}
            </div>

            {/* CTA Buttons */}
            <div className="hidden lg:flex items-center gap-3">
              <Link to="/login">
                <Button
                  variant="ghost"
                  className={`font-semibold transition-all duration-300 ${
                    scrolled ? "text-slate-700 hover:text-slate-900 hover:bg-slate-100" : "text-white hover:bg-white/10"
                  }`}
                >
                  Masuk
                </Button>
              </Link>
              <Link to="/register">
                <Button className="bg-amber-400 text-slate-900 hover:bg-amber-300 font-semibold shadow-lg shadow-amber-400/30 hover:shadow-amber-400/50 hover:scale-105 transition-all duration-300 rounded-full px-6">
                  Mulai Gratis
                </Button>
              </Link>
            </div>

            {/* Mobile Menu Button */}
            <button
              type="button"
              className={`lg:hidden p-2 rounded-xl transition-colors ${scrolled ? "text-slate-900 hover:bg-slate-100" : "text-white hover:bg-white/10"}`}
              onClick={(e) => {
                e.preventDefault()
                e.stopPropagation()
                // Toggle menu without affecting scroll
                setMobileMenuOpen((prev) => !prev)
              }}
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

          {/* Mobile Menu Overlay - Always on top */}
          {mobileMenuOpen && (
            <div
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[9998] lg:hidden"
              onClick={() => setMobileMenuOpen(false)}
              aria-hidden="true"
            />
          )}

          {/* Mobile Menu Sidebar - Always on top */}
          <div
            className={`fixed top-0 left-0 h-full w-80 max-w-[85vw] bg-white shadow-2xl z-[9999] lg:hidden transform transition-transform duration-300 ease-in-out ${
              mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
            }`}
            style={{ 
              position: 'fixed', 
              top: 0, 
              left: 0, 
              height: '100vh',
              maxHeight: '100vh',
              overflowY: 'auto',
              WebkitOverflowScrolling: 'touch'
            }}
          >
            <div className="flex flex-col h-full">
              {/* Header */}
              <div className="flex items-center justify-between p-6 border-b border-gray-200">
                <Logo variant="dark" size="md" />
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <X className="w-6 h-6 text-gray-600" />
                </button>
              </div>

              {/* Menu Items */}
              <nav className="flex-1 overflow-y-auto p-6">
                <div className="space-y-2">
                  {["Beranda", "Layanan", "Cara Kerja", "Tentang", "Kontak"].map((item) => {
                    const hash = item === "Cara Kerja" ? "#cara-kerja" : `#${item.toLowerCase().replace(" ", "-")}`
                    return (
                      <a
                        key={item}
                        href={hash}
                        className="block px-4 py-3 rounded-xl text-gray-700 hover:bg-gray-100 font-medium transition-colors"
                        onClick={(e) => {
                          e.preventDefault()
                          e.stopPropagation()
                          
                          // Close menu first
                          setMobileMenuOpen(false)
                          
                          // Wait for menu to close and body styles to reset
                          setTimeout(() => {
                            // Restore body styles first
                            document.body.style.overflow = ''
                            document.body.style.position = ''
                            document.body.style.top = ''
                            document.body.style.width = ''
                            document.body.style.left = ''
                            document.body.style.right = ''
                            
                            // Scroll to target section
                            requestAnimationFrame(() => {
                              const element = document.querySelector(hash)
                              if (element) {
                                const elementTop = element.getBoundingClientRect().top + window.pageYOffset
                                const offset = 80 // Navbar height
                                window.scrollTo({
                                  top: Math.max(0, elementTop - offset),
                                  behavior: 'smooth'
                                })
                              } else if (hash === '#beranda' || hash === '#') {
                                // If beranda, scroll to top smoothly
                                window.scrollTo({
                                  top: 0,
                                  behavior: 'smooth'
                                })
                              }
                            })
                          }, 350) // Wait for menu animation to complete
                        }}
                      >
                        {item}
                      </a>
                    )
                  })}
                </div>
              </nav>

              {/* Footer Actions */}
              <div className="p-6 border-t border-gray-200 space-y-3">
                <Link to="/login" className="block" onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="outline" className="w-full justify-center rounded-xl">
                    Masuk
                  </Button>
                </Link>
                <Link to="/register" className="block" onClick={() => setMobileMenuOpen(false)}>
                  <Button className="w-full justify-center bg-amber-400 text-slate-900 hover:bg-amber-300 rounded-xl">
                    Mulai Gratis
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section - Modern Glassmorphism */}
      <section id="beranda" className="relative min-h-screen overflow-hidden bg-gradient-to-br from-slate-900 via-sky-900 to-slate-900">
        {/* Animated Background Elements */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-[600px] h-[600px] bg-sky-500/30 rounded-full blur-[120px] animate-pulse" />
          <div
            className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-emerald-500/20 rounded-full blur-[100px] animate-pulse"
            style={{ animationDelay: "1s" }}
          />
          <div
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-amber-500/10 rounded-full blur-[150px] animate-pulse"
            style={{ animationDelay: "2s" }}
          />

          {/* Grid Pattern */}
          <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.03)_1px,transparent_1px)] bg-[size:100px_100px]" />
        </div>

        <div className="container mx-auto px-4 lg:px-8 pt-32 pb-20 relative">
          <div className="grid lg:grid-cols-2 gap-16 items-center min-h-[calc(100vh-200px)]">
            {/* Left Content */}
            <div className="space-y-8 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md px-5 py-2.5 rounded-full border border-white/20 shadow-xl">
                <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
                <span className="text-sm font-medium text-white/90">Platform Kebersihan #1 di Indonesia</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-bold text-white leading-[1.1] tracking-tight text-balance">
                Rumah & Kendaraan
                <span className="block mt-2">
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-amber-400 to-emerald-400">
                    Bersih Sempurna
                  </span>
                </span>
              </h1>

              <p className="text-lg sm:text-xl text-slate-300 leading-relaxed max-w-xl mx-auto lg:mx-0 text-pretty">
                Platform terpercaya yang menghubungkan Anda dengan cleaner profesional terverifikasi. Layanan cepat,
                mudah, dan aman dengan jaminan kepuasan 100%.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                <Link to="/register">
                  <Button
                    size="lg"
                    className="bg-amber-400 text-slate-900 hover:bg-amber-300 font-semibold text-base px-8 h-14 shadow-2xl shadow-amber-500/30 hover:shadow-amber-500/50 hover:scale-105 transition-all duration-300 rounded-full group"
                  >
                    Pesan Sekarang
                    <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </Link>
                <Button
                  size="lg"
                  variant="outline"
                  className="border-2 border-white/30 text-white hover:bg-white hover:text-slate-900 font-semibold text-base px-8 h-14 transition-all duration-300 rounded-full backdrop-blur-sm group bg-transparent"
                >
                  <Play className="mr-2 w-5 h-5 group-hover:scale-110 transition-transform" />
                  Lihat Demo
                </Button>
              </div>

              {/* Trust Badges */}
              <div className="flex flex-wrap items-center gap-6 justify-center lg:justify-start pt-4">
                <div className="flex items-center gap-2 text-white/70">
                  <div className="flex -space-x-2">
                    {[1, 2, 3, 4].map((i) => (
                      <div
                        key={i}
                        className="w-8 h-8 rounded-full bg-gradient-to-br from-sky-400 to-sky-600 ring-2 ring-slate-900 flex items-center justify-center text-xs font-bold text-white"
                      >
                        {String.fromCharCode(64 + i)}
                      </div>
                    ))}
                  </div>
                  <span className="text-sm">5000+ Pelanggan Puas</span>
                </div>
                <div className="flex items-center gap-1.5 text-white/70">
                  <div className="flex">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <span className="text-sm font-medium">4.9/5</span>
                </div>
              </div>
            </div>

            {/* Right - Hero Visual */}
            <div className="relative flex items-center justify-center">
              <div className="relative w-full max-w-lg aspect-square">
                {/* Main Card */}
                <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-xl rounded-[3rem] border border-white/20 shadow-2xl overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-br from-sky-500/20 via-transparent to-emerald-500/20" />

                  {/* Center House Icon */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="relative">
                      <div className="w-40 h-40 bg-gradient-to-br from-sky-400 to-sky-600 rounded-[2.5rem] flex items-center justify-center shadow-2xl shadow-sky-500/50 animate-[float_6s_ease-in-out_infinite]">
                        <Home className="w-20 h-20 text-white" strokeWidth={1.5} />
                      </div>

                      {/* Sparkle badge */}
                      <div className="absolute -top-3 -right-3 w-12 h-12 bg-amber-400 rounded-2xl flex items-center justify-center shadow-lg shadow-amber-400/50 animate-bounce">
                        <Sparkles className="w-6 h-6 text-slate-900" />
                      </div>

                      {/* Green badge */}
                      <div className="absolute -bottom-2 -left-2 w-10 h-10 bg-emerald-400 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-400/50">
                        <CheckCircle2 className="w-5 h-5 text-white" />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Floating Cards */}
                <div className="absolute -left-8 top-1/4 bg-white/95 backdrop-blur-xl rounded-2xl p-4 shadow-2xl border border-white/50 animate-[float_5s_ease-in-out_infinite]">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-sky-100 rounded-xl flex items-center justify-center">
                      <Home className="w-6 h-6 text-sky-600" />
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Home Cleaning</p>
                      <p className="font-bold text-slate-900">Mulai 99K</p>
                    </div>
                  </div>
                </div>

                <div
                  className="absolute -right-4 top-1/3 bg-white/95 backdrop-blur-xl rounded-2xl p-4 shadow-2xl border border-white/50 animate-[float_4s_ease-in-out_infinite]"
                  style={{ animationDelay: "1s" }}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center">
                      <Car className="w-6 h-6 text-emerald-600" />
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Vehicle Wash</p>
                      <p className="font-bold text-slate-900">Mulai 49K</p>
                    </div>
                  </div>
                </div>

                <div
                  className="absolute -right-8 bottom-1/4 bg-white/95 backdrop-blur-xl rounded-2xl p-3 shadow-2xl border border-white/50 animate-[float_6s_ease-in-out_infinite]"
                  style={{ animationDelay: "2s" }}
                >
                  <div className="flex items-center gap-2">
                    <div className="flex">
                      {[1, 2, 3, 4, 5].map((i) => (
                        <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                    <span className="text-sm font-bold text-slate-900">4.9</span>
                  </div>
                </div>

                {/* Bubble decorations */}
                {[...Array(6)].map((_, i) => (
                  <div
                    key={i}
                    className="absolute bg-white/20 rounded-full animate-[float_4s_ease-in-out_infinite]"
                    style={{
                      width: `${20 + Math.random() * 30}px`,
                      height: `${20 + Math.random() * 30}px`,
                      top: `${Math.random() * 100}%`,
                      left: `${Math.random() * 100}%`,
                      animationDelay: `${i * 0.5}s`,
                    }}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Wave separator */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg
            viewBox="0 0 1440 120"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-full"
            preserveAspectRatio="none"
          >
            <path
              d="M0 120L60 105C120 90 240 60 360 45C480 30 600 30 720 37.5C840 45 960 60 1080 67.5C1200 75 1320 75 1380 75L1440 75V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0Z"
              fill="white"
            />
          </svg>
        </div>
      </section>

      {/* Features Section - Tentang */}
      <section id="tentang" className="py-24 lg:py-32 bg-white relative overflow-hidden scroll-mt-20">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-sky-50 rounded-full blur-3xl opacity-50" />

        <div className="container mx-auto px-4 lg:px-8 relative">
          <div className="text-center mb-16 lg:mb-20">
            <Badge className="bg-sky-100 text-sky-700 px-4 py-2 mb-6 text-sm font-medium rounded-full">
              <Zap className="w-4 h-4 mr-1.5 inline" />
              Keunggulan Kami
            </Badge>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 mb-6 tracking-tight text-balance">
              Kenapa Pilih BEBERSIH?
            </h2>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto text-pretty">
              Platform terbaik dengan layanan profesional dan terpercaya untuk kebersihan rumah dan kendaraan Anda
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
            {[
              {
                icon: Shield,
                title: "Cleaner Terverifikasi",
                description: "Semua cleaner telah melalui proses verifikasi ketat dan pelatihan profesional",
                gradient: "from-sky-500 to-blue-600",
                iconBg: "bg-sky-50",
                iconColor: "text-sky-600",
              },
              {
                icon: Clock,
                title: "Booking Fleksibel",
                description: "Pilih jadwal sesuai kenyamanan Anda, tersedia 24/7 setiap hari",
                gradient: "from-emerald-500 to-teal-600",
                iconBg: "bg-emerald-50",
                iconColor: "text-emerald-600",
              },
              {
                icon: Wallet,
                title: "Pembayaran Aman",
                description: "Multi metode pembayaran dengan sistem escrow untuk keamanan transaksi",
                gradient: "from-amber-500 to-orange-600",
                iconBg: "bg-amber-50",
                iconColor: "text-amber-600",
              },
              {
                icon: Star,
                title: "Rating & Review",
                description: "Transparansi kualitas layanan melalui rating dan review pelanggan asli",
                gradient: "from-violet-500 to-purple-600",
                iconBg: "bg-violet-50",
                iconColor: "text-violet-600",
              },
            ].map((feature, index) => (
              <Card
                key={index}
                className="group bg-white border-0 shadow-lg shadow-slate-200/50 hover:shadow-2xl hover:shadow-slate-300/50 transition-all duration-500 hover:-translate-y-2 rounded-3xl overflow-hidden"
              >
                <CardContent className="p-8 text-center space-y-5">
                  <div
                    className={`w-16 h-16 mx-auto ${feature.iconBg} rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-500`}
                  >
                    <feature.icon className={`w-8 h-8 ${feature.iconColor}`} strokeWidth={1.5} />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900">{feature.title}</h3>
                  <p className="text-slate-600 leading-relaxed text-sm">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Service Categories Section */}
      <section id="layanan" className="py-24 lg:py-32 bg-slate-50 scroll-mt-20">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="text-center mb-16 lg:mb-20">
            <Badge className="bg-white text-sky-700 px-4 py-2 mb-6 text-sm font-medium rounded-full shadow-sm">
              <Droplets className="w-4 h-4 mr-1.5 inline" />
              Layanan Profesional
            </Badge>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 mb-6 tracking-tight text-balance">
              Layanan Kami
            </h2>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto text-pretty">
              Pilih layanan sesuai kebutuhan Anda dengan standar kualitas terbaik
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-8 max-w-6xl mx-auto">
            {/* Home Cleaning Card */}
            <Card className="group bg-white border-0 shadow-xl shadow-slate-200/50 hover:shadow-2xl transition-all duration-500 rounded-[2rem] overflow-hidden">
              <CardContent className="p-0">
                <div className="bg-gradient-to-br from-sky-500 via-sky-600 to-blue-700 p-10 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32 blur-2xl" />
                  <div className="absolute bottom-0 left-0 w-48 h-48 bg-amber-400/20 rounded-full -ml-24 -mb-24 blur-2xl" />

                  <div className="relative z-10 flex items-start justify-between">
                    <div>
                      <div className="w-20 h-20 bg-white rounded-2xl flex items-center justify-center mb-6 shadow-xl group-hover:scale-110 group-hover:rotate-3 transition-all duration-500">
                        <Home className="w-10 h-10 text-sky-600" strokeWidth={1.5} />
                      </div>
                      <h3 className="text-2xl sm:text-3xl font-bold text-white mb-2">Home Cleaning</h3>
                      <p className="text-white/80 text-sm">Layanan kebersihan rumah profesional</p>
                    </div>
                    <Badge className="bg-amber-400 text-slate-900 font-bold px-4 py-2 rounded-full">POPULER</Badge>
                  </div>
                </div>

                <div className="p-8 space-y-6">
                  <p className="text-slate-600 leading-relaxed">
                    Buat rumah Anda selalu bersih dan nyaman dengan layanan kebersihan profesional dari cleaner
                    terpercaya
                  </p>
                  <ul className="space-y-4">
                    {[
                      { name: "Pembersihan Rutin", desc: "Bersih maksimal setiap hari", price: "Mulai 99K" },
                      { name: "Deep Cleaning", desc: "Bersih hingga ke sudut tersembunyi", price: "Mulai 299K" },
                      { name: "Setelah Renovasi", desc: "Bersihkan debu dan kotoran renovasi", price: "Mulai 499K" },
                    ].map((item, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-4 p-4 rounded-2xl bg-slate-50 hover:bg-sky-50 transition-colors group/item cursor-pointer"
                      >
                        <div className="w-10 h-10 bg-sky-100 rounded-xl flex items-center justify-center flex-shrink-0 group-hover/item:bg-sky-200 transition-colors">
                          <CheckCircle2 className="w-5 h-5 text-sky-600" />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <span className="font-semibold text-slate-900">{item.name}</span>
                            <span className="text-sm font-bold text-sky-600">{item.price}</span>
                          </div>
                          <p className="text-sm text-slate-500 mt-0.5">{item.desc}</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                  <Button className="w-full bg-slate-900 text-white hover:bg-slate-800 font-semibold text-base py-6 rounded-2xl group/btn transition-all duration-300">
                    Lihat Semua Layanan
                    <ChevronRight className="ml-2 w-5 h-5 group-hover/btn:translate-x-1 transition-transform" />
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Vehicle Cleaning Card */}
            <Card className="group bg-white border-0 shadow-xl shadow-slate-200/50 hover:shadow-2xl transition-all duration-500 rounded-[2rem] overflow-hidden">
              <CardContent className="p-0">
                <div className="bg-gradient-to-br from-emerald-500 via-emerald-600 to-teal-700 p-10 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32 blur-2xl" />
                  <div className="absolute bottom-0 left-0 w-48 h-48 bg-amber-400/20 rounded-full -ml-24 -mb-24 blur-2xl" />

                  <div className="relative z-10 flex items-start justify-between">
                    <div>
                      <div className="w-20 h-20 bg-white rounded-2xl flex items-center justify-center mb-6 shadow-xl group-hover:scale-110 group-hover:rotate-3 transition-all duration-500">
                        <Car className="w-10 h-10 text-emerald-600" strokeWidth={1.5} />
                      </div>
                      <h3 className="text-2xl sm:text-3xl font-bold text-white mb-2">Vehicle Cleaning</h3>
                      <p className="text-white/80 text-sm">Perawatan kendaraan standar profesional</p>
                    </div>
                    <Badge className="bg-white/20 text-white font-bold px-4 py-2 rounded-full backdrop-blur-sm">
                      BARU
                    </Badge>
                  </div>
                </div>

                <div className="p-8 space-y-6">
                  <p className="text-slate-600 leading-relaxed">
                    Kendaraan Anda selalu bersih dan terawat dengan layanan cuci profesional dan hasil maksimal
                  </p>
                  <ul className="space-y-4">
                    {[
                      { name: "Cuci Mobil", desc: "Cuci eksterior dan interior mobil", price: "Mulai 79K" },
                      { name: "Cuci Motor", desc: "Perawatan motor hingga detail", price: "Mulai 49K" },
                      { name: "Detailing Premium", desc: "Treatment premium untuk kendaraan", price: "Mulai 599K" },
                    ].map((item, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-4 p-4 rounded-2xl bg-slate-50 hover:bg-emerald-50 transition-colors group/item cursor-pointer"
                      >
                        <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center flex-shrink-0 group-hover/item:bg-emerald-200 transition-colors">
                          <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <span className="font-semibold text-slate-900">{item.name}</span>
                            <span className="text-sm font-bold text-emerald-600">{item.price}</span>
                          </div>
                          <p className="text-sm text-slate-500 mt-0.5">{item.desc}</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                  <Button className="w-full bg-slate-900 text-white hover:bg-slate-800 font-semibold text-base py-6 rounded-2xl group/btn transition-all duration-300">
                    Lihat Semua Layanan
                    <ChevronRight className="ml-2 w-5 h-5 group-hover/btn:translate-x-1 transition-transform" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="cara-kerja" className="py-24 lg:py-32 bg-white scroll-mt-20">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="text-center mb-16 lg:mb-20">
            <Badge className="bg-emerald-100 text-emerald-700 px-4 py-2 mb-6 text-sm font-medium rounded-full">
              <Play className="w-4 h-4 mr-1.5 inline" />
              Proses Mudah
            </Badge>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 mb-6 tracking-tight text-balance">
              Cara Kerja
            </h2>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto text-pretty">
              Tiga langkah mudah untuk mendapatkan layanan kebersihan terbaik
            </p>
          </div>

          <div className="max-w-5xl mx-auto">
            <div className="grid md:grid-cols-3 gap-8 relative">
              {/* Connecting line for desktop */}
              <div className="hidden md:block absolute top-24 left-[16%] right-[16%] h-0.5 bg-gradient-to-r from-sky-500 via-emerald-500 to-amber-500 z-0" />

              {[
                {
                  icon: CheckCircle2,
                  step: "01",
                  title: "Pilih Layanan",
                  description: "Pilih jenis layanan kebersihan yang Anda butuhkan dari katalog lengkap kami",
                  color: "sky",
                },
                {
                  icon: Calendar,
                  step: "02",
                  title: "Pilih Jadwal",
                  description: "Tentukan cleaner profesional dan jadwal yang sesuai dengan waktu Anda",
                  color: "emerald",
                },
                {
                  icon: CreditCard,
                  step: "03",
                  title: "Bayar & Selesai",
                  description: "Lakukan pembayaran aman dan tunggu cleaner datang sesuai jadwal",
                  color: "amber",
                },
              ].map((step, index) => (
                <div key={index} className="relative z-10 group">
                  <Card className="bg-white border-0 shadow-lg shadow-slate-200/50 hover:shadow-2xl transition-all duration-500 hover:-translate-y-3 rounded-3xl overflow-hidden">
                    <CardContent className="p-8 text-center space-y-6">
                      <div className="relative inline-block">
                        <div
                          className={`w-20 h-20 mx-auto rounded-full flex items-center justify-center relative shadow-xl group-hover:scale-110 transition-all duration-500 ${
                            step.color === "sky"
                              ? "bg-sky-100"
                              : step.color === "emerald"
                                ? "bg-emerald-100"
                                : "bg-amber-100"
                          }`}
                        >
                          <step.icon
                            className={`w-10 h-10 ${
                              step.color === "sky"
                                ? "text-sky-600"
                                : step.color === "emerald"
                                  ? "text-emerald-600"
                                  : "text-amber-600"
                            }`}
                            strokeWidth={1.5}
                          />
                        </div>
                        <Badge
                          className={`absolute -top-2 -right-2 font-bold text-sm px-3 py-1.5 rounded-full shadow-lg ${
                            step.color === "sky"
                              ? "bg-sky-500 text-white"
                              : step.color === "emerald"
                                ? "bg-emerald-500 text-white"
                                : "bg-amber-400 text-slate-900"
                          }`}
                        >
                          {step.step}
                        </Badge>
                      </div>
                      <h3 className="text-xl font-bold text-slate-900">{step.title}</h3>
                      <p className="text-slate-600 leading-relaxed">{step.description}</p>
                    </CardContent>
                  </Card>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-24 lg:py-32 bg-slate-50">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="text-center mb-16 lg:mb-20">
            <Badge className="bg-white text-amber-700 px-4 py-2 mb-6 text-sm font-medium rounded-full shadow-sm">
              <Star className="w-4 h-4 mr-1.5 inline fill-amber-500" />
              Testimoni Pelanggan
            </Badge>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 mb-6 tracking-tight text-balance">
              Apa Kata Mereka?
            </h2>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto text-pretty">
              Ribuan pelanggan puas dengan layanan BEBERSIH
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {[
              {
                name: "Budi Santoso",
                location: "Jakarta Selatan",
                rating: 5,
                review:
                  "Pelayanan sangat memuaskan! Cleaner datang tepat waktu dan hasil kerja sangat rapi. Rumah jadi bersih banget, seperti baru dipindahkan. Pasti akan pesan lagi!",
                service: "Home Cleaning",
              },
              {
                name: "Siti Nurhaliza",
                location: "Bandung",
                rating: 5,
                review:
                  "Aplikasi mudah digunakan, pembayaran aman, dan cleanernya sangat profesional. Mobil saya jadi kinclong seperti baru keluar dari showroom. Highly recommended!",
                service: "Vehicle Cleaning",
              },
              {
                name: "Andi Wijaya",
                location: "Surabaya",
                rating: 5,
                review:
                  "Sudah langganan BEBERSIH sejak 6 bulan lalu. Konsisten bagus dari segi kualitas dan pelayanan. Harga juga sangat reasonable. Worth it banget!",
                service: "Deep Cleaning",
              },
            ].map((testimonial, index) => (
              <Card
                key={index}
                className="bg-white border-0 shadow-lg shadow-slate-200/50 hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 rounded-3xl overflow-hidden group"
              >
                <CardContent className="p-8 space-y-6">
                  {/* Header */}
                  <div className="flex items-center justify-between">
                    <Badge className="bg-sky-100 text-sky-700 text-xs px-3 py-1 rounded-full">
                      {testimonial.service}
                    </Badge>
                    <div className="flex">
                      {[...Array(testimonial.rating)].map((_, i) => (
                        <Star key={i} className="w-5 h-5 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                  </div>

                  {/* Review */}
                  <p className="text-slate-600 leading-relaxed">"{testimonial.review}"</p>

                  {/* Customer Info */}
                  <div className="flex items-center gap-4 pt-4 border-t border-slate-100">
                    <div className="w-14 h-14 bg-gradient-to-br from-sky-400 to-sky-600 rounded-2xl flex items-center justify-center shadow-lg shadow-sky-500/30 group-hover:scale-110 transition-transform duration-300">
                      <span className="text-white font-bold text-xl">{testimonial.name.charAt(0)}</span>
                    </div>
                    <div>
                      <p className="font-bold text-slate-900">{testimonial.name}</p>
                      <div className="flex items-center text-sm text-slate-500">
                        <MapPin className="w-4 h-4 mr-1 text-emerald-500" />
                        {testimonial.location}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-24 lg:py-32 bg-gradient-to-br from-slate-900 via-sky-900 to-slate-900 text-white relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-sky-500/20 rounded-full blur-[100px]" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-emerald-500/20 rounded-full blur-[100px]" />
        </div>

        <div className="container mx-auto px-4 lg:px-8 relative z-10">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-6 tracking-tight">BEBERSIH dalam Angka</h2>
            <p className="text-lg text-slate-300 max-w-2xl mx-auto">
              Kepercayaan ribuan pelanggan adalah motivasi kami untuk terus berkembang
            </p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 max-w-5xl mx-auto">
            {[
              { value: "5000+", label: "Pelanggan Puas", icon: Star },
              { value: "200+", label: "Cleaner Profesional", icon: Shield },
              { value: "15+", label: "Kota Terlayani", icon: MapPin },
              { value: "4.9", label: "Rating Rata-rata", icon: Star },
            ].map((stat, index) => (
              <div key={index} className="group">
                <Card className="bg-white/10 backdrop-blur-xl border-white/20 hover:bg-white/20 transition-all duration-500 hover:scale-105 rounded-3xl overflow-hidden">
                  <CardContent className="p-8 text-center">
                    <div className="w-14 h-14 mx-auto bg-amber-400 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                      <stat.icon className="w-7 h-7 text-slate-900" />
                    </div>
                    <div className="text-4xl lg:text-5xl font-bold text-white mb-2">{stat.value}</div>
                    <div className="text-sm text-slate-300 font-medium">{stat.label}</div>
                  </CardContent>
                </Card>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA Section */}
      <section className="py-24 lg:py-32 bg-white relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-sky-50 via-white to-emerald-50" />

        <div className="container mx-auto px-4 lg:px-8 relative z-10">
          <div className="max-w-4xl mx-auto">
            <Card className="bg-gradient-to-br from-sky-600 via-sky-700 to-slate-900 border-0 shadow-2xl shadow-sky-500/30 rounded-[2.5rem] overflow-hidden">
              <CardContent className="p-12 lg:p-16 text-center space-y-8">
                <div className="w-20 h-20 bg-amber-400 rounded-3xl flex items-center justify-center mx-auto shadow-xl shadow-amber-400/30">
                  <Sparkles className="w-10 h-10 text-slate-900" />
                </div>

                <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white leading-tight tracking-tight text-balance">
                  Siap Untuk Rumah & Kendaraan yang Bersih?
                </h2>

                <p className="text-lg text-sky-100 leading-relaxed max-w-2xl mx-auto text-pretty">
                  Bergabunglah dengan ribuan pelanggan yang telah merasakan pengalaman kebersihan terbaik. Pesan layanan
                  sekarang!
                </p>

                <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
                  <Link to="/register">
                    <Button
                      size="lg"
                      className="bg-amber-400 text-slate-900 hover:bg-amber-300 font-semibold text-lg px-10 h-16 shadow-2xl shadow-amber-500/30 hover:scale-105 transition-all duration-300 rounded-2xl group"
                    >
                      Mulai Sekarang
                      <ArrowRight className="ml-2 w-6 h-6 group-hover:translate-x-1 transition-transform" />
                    </Button>
                  </Link>
                  <Button
                    size="lg"
                    variant="outline"
                    className="border-2 border-white/30 text-white hover:bg-white hover:text-slate-900 font-semibold text-lg px-10 h-16 transition-all duration-300 rounded-2xl bg-transparent"
                  >
                    Hubungi Kami
                  </Button>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-8 pt-6">
                  <div className="flex items-center gap-2 text-white/80">
                    <Shield className="w-5 h-5 text-emerald-400" />
                    <span className="text-sm">100% Aman</span>
                  </div>
                  <div className="flex items-center gap-2 text-white/80">
                    <Star className="w-5 h-5 text-amber-400" />
                    <span className="text-sm">Rating Tinggi</span>
                  </div>
                  <div className="flex items-center gap-2 text-white/80">
                    <Clock className="w-5 h-5 text-sky-400" />
                    <span className="text-sm">24/7 Support</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Footer - Kontak */}
      <footer id="kontak" className="bg-slate-900 text-white pt-20 pb-8 scroll-mt-20">
        <div className="container mx-auto px-4 lg:px-8">
          {/* Main Footer Content */}
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
            {/* Brand Column */}
            <div className="space-y-6">
              <Logo variant="light" size="lg" showText={true} />
              <p className="text-slate-400 leading-relaxed">
                Platform terpercaya yang menghubungkan Anda dengan cleaner profesional untuk layanan kebersihan terbaik
                di Indonesia.
              </p>
              <div className="flex items-center gap-2 text-sm text-slate-500">
                <Shield className="w-4 h-4 text-emerald-400" />
                <span>Terdaftar & Diawasi OJK</span>
              </div>
            </div>

            {/* Tentang Kami Column */}
            <div>
              <h4 className="text-lg font-bold mb-6 text-white">Tentang Kami</h4>
              <ul className="space-y-3">
                {["Tentang BEBERSIH", "Cara Kerja", "Blog", "Karir", "Press Kit"].map((item, i) => (
                  <li key={i}>
                    <a
                      href="#"
                      className="text-slate-400 hover:text-amber-400 transition-colors duration-200 flex items-center group"
                    >
                      <ChevronRight className="w-4 h-4 mr-2 opacity-0 group-hover:opacity-100 transition-opacity -ml-6 group-hover:ml-0" />
                      {item}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Layanan Column */}
            <div>
              <h4 className="text-lg font-bold mb-6 text-white">Layanan</h4>
              <ul className="space-y-3">
                {["Home Cleaning", "Vehicle Cleaning", "Daftar Jadi Cleaner", "Harga", "Area Layanan"].map(
                  (item, i) => (
                    <li key={i}>
                      <a
                        href="#"
                        className="text-slate-400 hover:text-amber-400 transition-colors duration-200 flex items-center group"
                      >
                        <ChevronRight className="w-4 h-4 mr-2 opacity-0 group-hover:opacity-100 transition-opacity -ml-6 group-hover:ml-0" />
                        {item}
                      </a>
                    </li>
                  ),
                )}
              </ul>
            </div>

            {/* Kontak Column */}
            <div>
              <h4 className="text-lg font-bold mb-6 text-white">Kontak</h4>
              <ul className="space-y-4 mb-6">
                <li className="flex items-center gap-3 text-slate-400">
                  <div className="w-10 h-10 bg-slate-800 rounded-xl flex items-center justify-center">
                    <Phone className="w-5 h-5 text-sky-400" />
                  </div>
                  <span>+62 812 3456 7890</span>
                </li>
                <li className="flex items-center gap-3 text-slate-400">
                  <div className="w-10 h-10 bg-slate-800 rounded-xl flex items-center justify-center">
                    <Mail className="w-5 h-5 text-sky-400" />
                  </div>
                  <span>hello@bebersih.id</span>
                </li>
              </ul>

              <div>
                <h5 className="font-semibold mb-3 text-white text-sm">Download App</h5>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    className="bg-slate-800 hover:bg-amber-400 hover:text-slate-900 transition-all duration-300 rounded-xl"
                  >
                    App Store
                  </Button>
                  <Button
                    size="sm"
                    className="bg-slate-800 hover:bg-amber-400 hover:text-slate-900 transition-all duration-300 rounded-xl"
                  >
                    Play Store
                  </Button>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="border-t border-slate-800 pt-8">
            <div className="flex flex-col md:flex-row justify-between items-center gap-6">
              <p className="text-slate-500 text-sm text-center md:text-left">
                © 2026 BEBERSIH. Semua hak dilindungi undang-undang.
              </p>

              <div className="flex items-center gap-3">
                {[
                  { icon: Facebook, label: "Facebook" },
                  { icon: Instagram, label: "Instagram" },
                  { icon: Twitter, label: "Twitter" },
                  { icon: Linkedin, label: "LinkedIn" },
                ].map((social, index) => (
                  <a
                    key={index}
                    href="#"
                    aria-label={social.label}
                    className="w-11 h-11 bg-slate-800 rounded-xl flex items-center justify-center hover:bg-amber-400 hover:text-slate-900 transition-all duration-300 group text-slate-400"
                  >
                    <social.icon className="w-5 h-5" />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </footer>

      {/* Keyframes for animations */}
      <style>{`
        @keyframes float {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-20px);
          }
        }
      `}</style>
    </div>
  )
}
