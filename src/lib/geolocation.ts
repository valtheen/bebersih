// Geolocation utilities for calculating distances

export interface Coordinates {
  lat: number
  lng: number
}

/**
 * Calculate distance between two coordinates using Haversine formula
 * Returns distance in kilometers
 */
export const calculateDistance = (coord1: Coordinates, coord2: Coordinates): number => {
  const R = 6371 // Earth's radius in kilometers
  const dLat = toRad(coord2.lat - coord1.lat)
  const dLon = toRad(coord2.lng - coord1.lng)
  
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(coord1.lat)) *
      Math.cos(toRad(coord2.lat)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2)
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  const distance = R * c
  
  return Math.round(distance * 10) / 10 // Round to 1 decimal place
}

const toRad = (degrees: number): number => {
  return degrees * (Math.PI / 180)
}

/**
 * Get user's current location using browser geolocation API
 */
export const getCurrentLocation = (): Promise<Coordinates> => {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation is not supported by your browser'))
      return
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        })
      },
      (error) => {
        reject(error)
      },
      {
        enableHighAccuracy: true,
        timeout: 5000,
        maximumAge: 0,
      }
    )
  })
}

/**
 * Geocode address to coordinates using Google Maps Geocoding API
 * For now, using mock data. In production, replace with actual API call
 */
export const geocodeAddress = async (address: string): Promise<Coordinates> => {
  // Mock coordinates for Jakarta addresses
  // In production, use Google Maps Geocoding API or similar
  const mockAddresses: Record<string, Coordinates> = {
    'Jl. Sudirman No. 123, Jakarta Pusat': { lat: -6.2088, lng: 106.8456 },
    'Jl. Thamrin No. 456, Jakarta Pusat': { lat: -6.1944, lng: 106.8229 },
    'Jl. Gatot Subroto No. 789, Jakarta Selatan': { lat: -6.2297, lng: 106.8003 },
  }

  // Check if address exists in mock data
  if (mockAddresses[address]) {
    return mockAddresses[address]
  }

  // For production, use Google Maps Geocoding API:
  /*
  const API_KEY = process.env.VITE_GOOGLE_MAPS_API_KEY
  const response = await fetch(
    `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(address)}&key=${API_KEY}`
  )
  const data = await response.json()
  if (data.results && data.results.length > 0) {
    const location = data.results[0].geometry.location
    return { lat: location.lat, lng: location.lng }
  }
  */

  // Default to Jakarta center if not found
  return { lat: -6.2088, lng: 106.8456 }
}

/**
 * Format distance for display
 */
export const formatDistance = (distance: number): string => {
  if (distance < 1) {
    return `${Math.round(distance * 1000)} m`
  }
  return `${distance} km`
}
