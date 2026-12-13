import { useEffect } from 'react'
import { MapContainer, TileLayer, CircleMarker, Popup, useMap, useMapEvents } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import { BIN_STATUSES } from '../lib/format'

export const KATHMANDU = [27.7172, 85.324]
const COLOR = { operational: '#2a6b46', full: '#d97706', damaged: '#dc2626', out_of_service: '#6b7280' }

function FitBounds({ bins }) {
  const map = useMap()
  useEffect(() => {
    if (bins.length === 1) map.setView([bins[0].latitude, bins[0].longitude], 16)
    else if (bins.length > 1) map.fitBounds(bins.map((b) => [b.latitude, b.longitude]), { padding: [30, 30], maxZoom: 16 })
  }, [bins, map])
  return null
}

function FocusOn({ focus }) {
  const map = useMap()
  useEffect(() => { if (focus) map.setView([focus.latitude, focus.longitude], 17) }, [focus, map])
  return null
}

function ClickToPick({ onPick }) {
  useMapEvents({ click: (e) => onPick?.(e.latlng) })
  return null
}

// Shared Leaflet map for citizens (view) and admins (view + click to pick coordinates).
export default function BinMap({ bins, focus, onPick, picked, className = 'h-[420px]' }) {
  return (
    <div className={`isolate overflow-hidden rounded-xl border border-gray-200 ${className}`}>
      <MapContainer center={KATHMANDU} zoom={13} className="h-full w-full" scrollWheelZoom>
        <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        <FitBounds bins={bins} />
        <FocusOn focus={focus} />
        {onPick && <ClickToPick onPick={onPick} />}
        {bins.map((b) => (
          <CircleMarker key={b.id} center={[b.latitude, b.longitude]} radius={9}
            pathOptions={{ color: '#fff', weight: 2, fillColor: COLOR[b.operational_status], fillOpacity: 1 }}>
            <Popup>
              <div className="text-sm">
                <p className="font-semibold">{b.name}</p>
                <p className="text-gray-600">{b.localities?.name}</p>
                <p>Status: <strong>{BIN_STATUSES[b.operational_status]}</strong></p>
                {b.is_sample && <p className="mt-1 text-xs text-amber-700">Sample data — not a verified location</p>}
              </div>
            </Popup>
          </CircleMarker>
        ))}
        {picked && <CircleMarker center={[picked.lat, picked.lng]} radius={10} pathOptions={{ color: '#1f5638', weight: 3, dashArray: '4', fillOpacity: 0.15 }} />}
      </MapContainer>
    </div>
  )
}

export const BIN_COLORS = COLOR
