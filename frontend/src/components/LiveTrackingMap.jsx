import { useEffect, useMemo, useRef, useState } from 'react';
import {
  MapContainer,
  TileLayer,
  Marker,
  Polyline,
  useMap
} from 'react-leaflet';
import L from 'leaflet';
import { createSocket } from '../lib/socket';

const riderIcon = L.divIcon({
  className: '',
  html: '<div class="rider-map-pin" aria-label="Rider location">●</div>',
  iconSize: [32, 32],
  iconAnchor: [16, 16]
});

const captainIcon = L.divIcon({
  className: '',
  html: '<div class="captain-map-car" aria-label="Captain location">🚗</div>',
  iconSize: [42, 42],
  iconAnchor: [21, 21]
});

function MapUpdater({ center }) {
  const map = useMap();

  useEffect(() => {
    if (center) map.setView(center, map.getZoom(), { animate: true });
  }, [center, map]);

  return null;
}

function SmoothCaptainMarker({ position }) {
  const markerRef = useRef(null);

  useEffect(() => {
    const marker = markerRef.current;
    if (!marker || !position) return;

    // Leaflet animates the marker position instead of reloading the map.
    marker.setLatLng(position);
  }, [position]);

  return position ? (
    <Marker
      ref={markerRef}
      position={position}
      icon={captainIcon}
    />
  ) : null;
}

export default function LiveTrackingMap({
  rideId,
  riderLocation,
  destinationLocation
}) {
  const [captainLocation, setCaptainLocation] = useState(null);

  const riderPosition = useMemo(() => {
    if (!riderLocation) return null;
    return [Number(riderLocation.lat), Number(riderLocation.lng)];
  }, [riderLocation?.lat, riderLocation?.lng]);

  const captainPosition = useMemo(() => {
    if (!captainLocation) return null;
    return [captainLocation.lat, captainLocation.lng];
  }, [captainLocation]);

  const destinationPosition = useMemo(() => {
    if (!destinationLocation) return null;
    return [Number(destinationLocation.lat), Number(destinationLocation.lng)];
  }, [destinationLocation?.lat, destinationLocation?.lng]);

  useEffect(() => {
    if (!rideId) return;

    const socket = createSocket();
    if (!socket) return;

    socket.emit('join-active-ride', { rideId });

    const onCaptainLocation = (payload) => {
      if (String(payload.rideId) !== String(rideId)) return;
      const { lat, lng } = payload.location || {};

      if (Number.isFinite(Number(lat)) && Number.isFinite(Number(lng))) {
        setCaptainLocation({ lat: Number(lat), lng: Number(lng) });
      }
    };

    socket.on('captain-location-updated', onCaptainLocation);

    return () => {
      socket.off('captain-location-updated', onCaptainLocation);
      socket.disconnect();
    };
  }, [rideId]);

  const center = riderPosition || captainPosition || destinationPosition || [20.5937, 78.9629];
  const routePoints = [
    ...(captainPosition ? [captainPosition] : []),
    ...(riderPosition ? [riderPosition] : []),
    ...(destinationPosition ? [destinationPosition] : [])
  ];

  return (
    <div className="relative h-[70vh] min-h-[360px] w-full overflow-hidden rounded-2xl">
      <MapContainer
        center={center}
        zoom={14}
        scrollWheelZoom
        className="h-full w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <MapUpdater center={center} />

        {riderPosition && (
          <Marker position={riderPosition} icon={riderIcon} />
        )}

        <SmoothCaptainMarker position={captainPosition} />

        {destinationPosition && (
          <Marker position={destinationPosition} />
        )}

        {routePoints.length > 1 && (
          <Polyline positions={routePoints} pathOptions={{ color: '#2563eb', weight: 5 }} />
        )}
      </MapContainer>

      <div className="absolute bottom-4 left-4 z-[1000] rounded-xl bg-white/95 px-4 py-3 text-sm shadow">
        <p className="font-semibold">Live ride map</p>
        <p className="text-gray-500">
          {captainPosition ? 'Captain location received' : 'Waiting for captain location…'}
        </p>
      </div>
    </div>
  );
}