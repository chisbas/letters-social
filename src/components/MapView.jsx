import { useEffect, useRef } from 'react'
import * as mapboxgl from 'mapbox-gl/esm'
import MapboxGeocoder from '@mapbox/mapbox-gl-geocoder'
import 'mapbox-gl/dist/mapbox-gl.css'
import '@mapbox/mapbox-gl-geocoder/dist/mapbox-gl-geocoder.css'

const HCM = [106.7009, 10.7769]

function MapView({ onLocationChange, selectedLocation }) {
  const containerRef = useRef(null)
  const callbackRef = useRef(onLocationChange)
  const initialLocationRef = useRef(selectedLocation)
  const token = import.meta.env.VITE_MAPBOX_TOKEN

  useEffect(() => {
    callbackRef.current = onLocationChange
  }, [onLocationChange])

  useEffect(() => {
    if (!token || !containerRef.current) return

    const initialLocation = initialLocationRef.current
    const initialCenter = initialLocation
      ? [initialLocation.lng, initialLocation.lat]
      : HCM
    const map = new mapboxgl.Map({
      accessToken: token,
      container: containerRef.current,
      style: 'mapbox://styles/mapbox/streets-v12',
      center: initialCenter,
      zoom: 11,
    })
    const marker = new mapboxgl.Marker({ color: '#c62828' })
      .setLngLat(initialCenter)
      .addTo(map)
    const geocoder = new MapboxGeocoder({
      accessToken: token,
      mapboxgl,
      marker: false,
      placeholder: 'Tìm địa điểm...',
    })

    function selectPoint(event) {
      const { lng, lat } = event.lngLat
      marker.setLngLat([lng, lat])
      callbackRef.current?.({ lng, lat })
    }

    function selectSearchResult(event) {
      const [lng, lat] = event.result.center
      marker.setLngLat([lng, lat])
      callbackRef.current?.({ lng, lat })
    }

    map.addControl(new mapboxgl.NavigationControl())
    map.addControl(geocoder, 'top-left')
    map.on('click', selectPoint)
    geocoder.on('result', selectSearchResult)

    return () => {
      map.off('click', selectPoint)
      geocoder.off('result', selectSearchResult)
      marker.remove()
      map.remove()
    }
  }, [token])

  if (!token) {
    return (
      <p className="form-notice is-error map-token-notice" role="alert">
        Không thể tải bản đồ vì chưa có Mapbox public token. Tạo token bắt đầu
        bằng <code>pk.</code> tại{' '}
        <a
          href="https://account.mapbox.com/access-tokens/"
          target="_blank"
          rel="noreferrer"
        >
          Mapbox
        </a>
        , thêm <code>VITE_MAPBOX_TOKEN=pk...</code> vào file{' '}
        <code>.env.local</code> cạnh <code>package.json</code>, sau đó khởi
        động lại ứng dụng. Không dùng secret token ở frontend.
      </p>
    )
  }

  return (
    <div
      ref={containerRef}
      className="map-container"
      role="region"
      aria-label="Bản đồ chọn vị trí"
    />
  )
}

export default MapView
