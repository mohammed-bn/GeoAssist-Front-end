import { useEffect } from 'react'
import { MapContainer, Marker, Popup, TileLayer, useMap, useMapEvents } from 'react-leaflet'

function ManualPositionMarker({ onSelect }) {
  useMapEvents({
    click(event) {
      onSelect?.({
        type: 'Point',
        coordinates: [event.latlng.lng, event.latlng.lat],
      })
    },
  })

  return null
}

function RecenterMap({ center }) {
  const map = useMap()
  const latitude = center[0]
  const longitude = center[1]

  useEffect(() => {
    map.setView([latitude, longitude], map.getZoom())
  }, [map, latitude, longitude])

  return null
}

function FitMarkerBounds({ markers }) {
  const map = useMap()

  useEffect(() => {
    if (markers.length === 1) {
      const [longitude, latitude] = markers[0].coordinates
      map.setView([latitude, longitude], 12)
      return
    }

    if (markers.length > 1) {
      map.fitBounds(
        markers.map((marker) => [
          marker.coordinates[1],
          marker.coordinates[0],
        ]),
        { padding: [36, 36], maxZoom: 12 },
      )
    }
  }, [map, markers])

  return null
}

export default function GeoAssistMap({
  center = [33.5731, -7.5898],
  position,
  markers = [],
  selectable = false,
  onPositionSelect,
}) {
  const markerPosition = position
    ? [position.coordinates[1], position.coordinates[0]]
    : null

  return (
    <MapContainer
      className="map"
      center={center}
      zoom={12}
      scrollWheelZoom
    >
      <RecenterMap center={markerPosition || center} />
      {markers.length > 0 && <FitMarkerBounds markers={markers} />}
      <TileLayer
        attribution="&copy; OpenStreetMap"
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {selectable && <ManualPositionMarker onSelect={onPositionSelect} />}
      {markerPosition && <Marker position={markerPosition} />}
      {markers.map((marker) => (
        <Marker
          key={marker.id}
          position={[marker.coordinates[1], marker.coordinates[0]]}
        >
          {marker.label && <Popup>{marker.label}</Popup>}
        </Marker>
      ))}
    </MapContainer>
  )
}
