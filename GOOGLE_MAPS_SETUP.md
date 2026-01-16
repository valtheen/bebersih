# Google Maps API Setup Guide

Untuk menggunakan fitur geolocation dan mapping yang lengkap, ikuti langkah berikut:

## 1. Dapatkan Google Maps API Key

1. Buka [Google Cloud Console](https://console.cloud.google.com/)
2. Buat project baru atau pilih project yang sudah ada
3. Aktifkan API berikut:
   - **Geocoding API** - untuk convert alamat ke koordinat
   - **Maps JavaScript API** - untuk menampilkan peta
   - **Distance Matrix API** (opsional) - untuk menghitung jarak lebih akurat

4. Buat API Key:
   - Go to "Credentials" → "Create Credentials" → "API Key"
   - Restrict API Key untuk keamanan (opsional tapi direkomendasikan)

## 2. Setup Environment Variable

Buat file `.env` di root project:

```env
VITE_GOOGLE_MAPS_API_KEY=your_api_key_here
```

## 3. Update geolocation.ts

Uncomment bagian kode yang menggunakan Google Maps API di `src/lib/geolocation.ts`:

```typescript
export const geocodeAddress = async (address: string): Promise<Coordinates> => {
  const API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY
  const response = await fetch(
    `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(address)}&key=${API_KEY}`
  )
  const data = await response.json()
  if (data.results && data.results.length > 0) {
    const location = data.results[0].geometry.location
    return { lat: location.lat, lng: location.lng }
  }
  throw new Error('Address not found')
}
```

## 4. Install Google Maps React Library (Opsional)

Untuk menampilkan peta interaktif:

```bash
npm install @react-google-maps/api
```

## 5. Usage

Setelah setup, sistem akan:
- Otomatis mendapatkan lokasi cleaner menggunakan browser geolocation
- Convert alamat request ke koordinat menggunakan Google Geocoding API
- Menghitung jarak real-time antara cleaner dan request location
- Filter dan sort berdasarkan jarak yang akurat

## Catatan

- Untuk development, sistem menggunakan mock coordinates untuk alamat Jakarta
- Pastikan browser mengizinkan akses geolocation
- Google Maps API memiliki free tier dengan limit tertentu
