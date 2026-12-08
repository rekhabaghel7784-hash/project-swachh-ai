import React, { useMemo } from 'react';
import L from 'leaflet';
import {
  MapContainer,
  Marker,
  Polyline,
  Popup,
  TileLayer,
  useMapEvents
} from 'react-leaflet';
import { HOTSPOT_TYPES, JABALPUR_CENTER } from '../../data/jabalpurData';

function createCustomPin(color, badgeText = null) {
  const inner = badgeText
    ? `<div style="width:28px;height:28px;border-radius:9999px;background:${color};border:2.5px solid #ffffff;color:#ffffff;font-weight:700;font-size:12px;display:flex;align-items:center;justify-content:center;box-shadow:0 3px 10px rgba(0,0,0,0.3);">${badgeText}</div>`
    : `<div style="width:20px;height:20px;border-radius:9999px;background:${color};border:2.5px solid #ffffff;box-shadow:0 3px 10px rgba(0,0,0,0.3);"></div>`;

  return L.divIcon({
    className: 'swachh-pin-wrapper',
    html: inner,
    iconSize: badgeText ? [28, 28] : [20, 20],
    iconAnchor: badgeText ? [14, 14] : [10, 10],
    popupAnchor: [0, -12]
  });
}

function MapClickSelector({ enabled, onPick }) {
  useMapEvents({
    click(e) {
      if (enabled && onPick) {
        onPick({
          lat: Number(e.latlng.lat.toFixed(5)),
          lng: Number(e.latlng.lng.toFixed(5))
        });
      }
    }
  });
  return null;
}

export default function JabalpurMap({
  hotspots = [],
  center = JABALPUR_CENTER,
  zoom = 13,
  heightClass = 'h-[440px]',
  pickMode = false,
  pickedCoords = null,
  onPickCoords = null,
  routeCoordinates = null,
  depot = null,
  sequenceById = null
}) {
  const iconsByType = useMemo(() => {
    const map = {};
    Object.entries(HOTSPOT_TYPES).forEach(([key, meta]) => {
      map[key] = createCustomPin(meta.color);
    });
    return map;
  }, []);

  const depotIcon = useMemo(() => createCustomPin('#052e16', 'D'), []);
  const pickedIcon = useMemo(() => createCustomPin('#0ea5e9', '+'), []);

  return (
    <div className={`w-full ${heightClass} rounded-2xl overflow-hidden border border-emerald-200 shadow-sm relative`}>
      <MapContainer center={center} zoom={zoom} className="w-full h-full" scrollWheelZoom={true}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <MapClickSelector enabled={pickMode} onPick={onPickCoords} />

        {depot && (
          <Marker position={[depot.lat, depot.lng]} icon={depotIcon}>
            <Popup>
              <div className="text-xs">
                <p className="font-bold text-forest-950">{depot.name}</p>
                <p className="text-slate-600 mt-0.5">Starting Municipal Dispatch Yard</p>
              </div>
            </Popup>
          </Marker>
        )}

        {hotspots.map((spot) => {
          const meta = HOTSPOT_TYPES[spot.type] || HOTSPOT_TYPES.reported;
          const seq = sequenceById?.[spot.id];
          const markerIcon = seq
            ? createCustomPin(meta.color, String(seq))
            : iconsByType[spot.type] || iconsByType.reported;

          return (
            <Marker key={spot.id} position={[spot.lat, spot.lng]} icon={markerIcon}>
              <Popup>
                <div className="min-w-[190px] text-xs space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-slate-900">{spot.title}</span>
                  </div>
                  <div className="text-slate-600">
                    <strong>Ward:</strong> {spot.ward}
                  </div>
                  <div className="text-slate-600">
                    <strong>Type:</strong> {meta.label}
                  </div>
                  <div className="text-slate-600">
                    <strong>Severity:</strong> {spot.severity} • ~{spot.estimatedLoadKg || 200} kg
                  </div>
                  {seq && (
                    <div className="text-swachh-700 font-semibold">
                      Collection Stop #{seq}
                    </div>
                  )}
                  {spot.notes && <p className="text-slate-500 pt-1 border-t">{spot.notes}</p>}
                  {spot.isDemo && (
                    <span className="inline-block mt-1 px-1.5 py-0.5 text-[10px] rounded bg-slate-100 text-slate-600">
                      Demo Location
                    </span>
                  )}
                </div>
              </Popup>
            </Marker>
          );
        })}

        {pickedCoords && (
          <Marker position={[pickedCoords.lat, pickedCoords.lng]} icon={pickedIcon}>
            <Popup>
              <div className="text-xs font-semibold text-sky-900">
                Selected New Hotspot ({pickedCoords.lat}, {pickedCoords.lng})
              </div>
            </Popup>
          </Marker>
        )}

        {Array.isArray(routeCoordinates) && routeCoordinates.length > 1 && (
          <Polyline
            positions={routeCoordinates}
            pathOptions={{ color: '#15803d', weight: 4, opacity: 0.85, dashArray: '8 6' }}
          />
        )}
      </MapContainer>
    </div>
  );
}
