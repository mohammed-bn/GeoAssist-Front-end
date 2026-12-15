import { useState } from 'react'

export function useGeolocation() {
  const [position, setPosition] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const getCurrentPosition = () => {
    if (!navigator.geolocation) {
      setError("La geolocalisation n'est pas prise en charge.")
      return
    }

    setLoading(true)
    setError('')

    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setPosition({
          type: 'Point',
          coordinates: [coords.longitude, coords.latitude],
        })
        setLoading(false)
      },
      ({ message }) => {
        setError(message)
        setLoading(false)
      },
      { enableHighAccuracy: true, timeout: 10000 },
    )
  }

  return { position, setPosition, error, loading, getCurrentPosition }
}
