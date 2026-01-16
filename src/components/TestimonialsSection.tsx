import { Star, MapPin } from 'lucide-react'
import { ArrowLeftRight } from 'lucide-react'

const TestimonialsSection = () => {
  const testimonials = [
    {
      service: 'Home Cleaning',
      rating: 5,
      quote: 'Pelayanan sangat memuaskan! Cleaner datang tepat waktu dan hasil kerja sangat rapi. Rumah jadi bersih banget, seperti baru dipindahkan. Pasti akan pesan lagi!',
      name: 'Budi Santoso',
      location: 'Jakarta Selatan',
      initial: 'B'
    },
    {
      service: 'Vehicle Cleaning',
      rating: 5,
      quote: 'Aplikasi mudah digunakan, pembayaran aman, dan cleanernya sangat profesional. Mobil saya jadi kinclong seperti baru keluar dari showroom. Highly recommended!',
      name: 'Siti Nurhaliza',
      location: 'Bandung',
      initial: 'S'
    },
    {
      service: 'Deep Cleaning',
      rating: 5,
      quote: 'Sudah langganan BEBERSIH sejak 6 bulan lalu. Konsisten bagus dari segi kualitas dan pelayanan. Harga juga sangat reasonable. Worth it banget!',
      name: 'Andi Wijaya',
      location: 'Surabaya',
      initial: 'A'
    }
  ]

  return (
    <section className="py-20 bg-gray-50">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 bg-orange-400 text-white px-4 py-1.5 rounded-full text-sm mb-4">
            <Star className="w-4 h-4" />
            <span>Testimoni Pelanggan</span>
          </div>
          <h2 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-4">
            Apa Kata Mereka?
          </h2>
          <p className="text-gray-600 text-lg">
            Ribuan pelanggan puas dengan layanan BEBERSIH
          </p>
        </div>

        {/* Testimonial Cards */}
        <div className="grid md:grid-cols-3 gap-6">
          {testimonials.map((testimonial, index) => (
            <div
              key={index}
              className="bg-white rounded-2xl p-6 shadow-md hover:shadow-lg transition-shadow"
            >
              {/* Service Tag */}
              <div className="inline-block bg-blue-500 text-white px-3 py-1 rounded-lg text-sm font-medium mb-4">
                {testimonial.service}
              </div>

              {/* Rating */}
              <div className="flex gap-1 mb-4">
                {Array.from({ length: testimonial.rating }).map((_, i) => (
                  <Star key={i} className="w-5 h-5 text-yellow-400 fill-yellow-400" />
                ))}
              </div>

              {/* Quote */}
              <p className="text-gray-700 mb-6 leading-relaxed">
                "{testimonial.quote}"
              </p>

              {/* Customer Info */}
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold">
                  {testimonial.initial}
                </div>
                <div>
                  <p className="font-semibold text-gray-900">{testimonial.name}</p>
                  <div className="flex items-center gap-1 text-gray-500 text-sm">
                    <MapPin className="w-4 h-4" />
                    <span>{testimonial.location}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default TestimonialsSection
