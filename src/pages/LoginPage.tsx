import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { User, Sparkles, Zap, Shield, Link as LinkIcon, Mail, Lock, Eye, EyeOff, ArrowLeft } from 'lucide-react'
import Logo from '../components/Logo'
import { useAuth } from '../components/shared/AuthContext'
import { UserRole } from '../components/shared/AuthContext'

const LoginPage = () => {
  const [accountType, setAccountType] = useState<'user' | 'cleaner'>('user')
  const [showPassword, setShowPassword] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const { login } = useAuth()

  // Set default email based on account type
  useEffect(() => {
    if (accountType === 'cleaner') {
      setEmail('cleaner@email.com')
    } else {
      setEmail('user@email.com')
    }
  }, [accountType])

  const handleAccountTypeChange = (type: 'user' | 'cleaner') => {
    setAccountType(type)
    if (type === 'cleaner') {
      setEmail('cleaner@email.com')
    } else {
      setEmail('user@email.com')
    }
    setError('')
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    
    if (!email || !password) {
      setError('Email dan password harus diisi')
      return
    }

    const success = await login(email, password, accountType as UserRole)
    if (!success) {
      setError('Email atau password salah')
    }
  }

  return (
    <div className="min-h-screen flex">
      {/* Left Panel - Blue Background */}
      <div className="hidden lg:flex lg:w-2/3 bg-gradient-to-br from-blue-600 via-blue-700 to-blue-800 p-12 flex-col justify-between relative overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-0 w-full h-full bg-[linear-gradient(rgba(255,255,255,.1)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.1)_1px,transparent_1px)] bg-[size:50px_50px]"></div>
        </div>

        <div className="relative z-10">
          {/* Logo */}
          <div className="mb-16">
            <Logo variant="light" size="md" />
          </div>

          {/* Welcome Content */}
          <div className="space-y-8 max-w-lg">
            <h1 className="text-5xl font-bold text-white leading-tight">
              Selamat Datang Kembali!
            </h1>
            <p className="text-xl text-white/90 leading-relaxed">
              Masuk ke akun Anda untuk menikmati layanan kebersihan profesional terbaik di Indonesia.
            </p>

            {/* Features */}
            <div className="space-y-6 pt-8">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
                  <Zap className="w-6 h-6 text-white" />
                </div>
                <span className="text-white text-lg">Booking layanan dalam hitungan detik</span>
              </div>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
                  <Shield className="w-6 h-6 text-white" />
                </div>
                <span className="text-white text-lg">1000+ cleaner profesional terverifikasi</span>
              </div>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
                  <LinkIcon className="w-6 h-6 text-white" />
                </div>
                <span className="text-white text-lg">Jaminan kepuasan 100%</span>
              </div>
            </div>
          </div>
        </div>

        {/* Copyright */}
        <div className="relative z-10">
          <p className="text-white/70 text-sm">© 2025 BEBERSIH. All rights reserved.</p>
        </div>
      </div>

      {/* Right Panel - Login Form */}
      <div className="w-full lg:w-1/3 bg-white flex items-center justify-center p-8 lg:p-12">
        <div className="w-full max-w-md space-y-8">
          {/* Header */}
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Masuk ke Akun</h2>
            <p className="text-gray-600">Pilih tipe akun dan masukkan kredensial Anda</p>
          </div>

          {/* Account Type Tabs */}
          <div className="flex gap-2 bg-gray-100 p-1 rounded-xl">
            <button
              onClick={() => handleAccountTypeChange('user')}
              className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-lg font-medium transition ${
                accountType === 'user'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <User className="w-5 h-5" />
              Pengguna
            </button>
            <button
              onClick={() => handleAccountTypeChange('cleaner')}
              className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-lg font-medium transition ${
                accountType === 'cleaner'
                  ? 'bg-emerald-100 text-emerald-700 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Sparkles className="w-5 h-5" />
              Cleaner
            </button>
          </div>

          {/* Login Form */}
          <form className="space-y-6" onSubmit={handleSubmit}>
            {/* Email Field */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={
                    accountType === 'cleaner' 
                      ? 'cleaner@email.com' 
                      : 'user@email.com'
                  }
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                />
              </div>
            </div>

            {/* Password Field */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-sm font-medium text-gray-700">Password</label>
                <Link to="/forgot-password" className="text-sm text-emerald-600 hover:text-emerald-700">
                  Lupa password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan password"
                  className="w-full pl-10 pr-12 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-xl">
                <p className="text-sm text-red-600">{error}</p>
              </div>
            )}

            {/* Login Button */}
            <button
              type="submit"
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-3 px-6 rounded-xl font-semibold flex items-center justify-center gap-2 transition shadow-lg shadow-emerald-600/30"
            >
              Masuk sebagai {accountType === 'cleaner' ? 'Cleaner' : 'Pengguna'}
              <ArrowLeft className="w-5 h-5 rotate-180" />
            </button>
          </form>

          {/* Register Link */}
          <div className="text-center">
            <p className="text-gray-600">
              Ingin menjadi cleaner?{' '}
              <Link to="/register" className="text-emerald-600 hover:text-emerald-700 font-medium">
                Daftar Sekarang
              </Link>
            </p>
          </div>

          {/* Back to Home */}
          <div className="pt-4 border-t border-gray-200">
            <Link
              to="/"
              className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition"
            >
              <ArrowLeft className="w-4 h-4" />
              Kembali ke Beranda
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

export default LoginPage
