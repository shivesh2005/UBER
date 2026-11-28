
import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Popup,
} from 'react-leaflet';
import {
  ArrowLeft,
  CarFront,
  MapPin,
  Clock,
  ShieldCheck,
  X,
  LoaderCircle,
} from 'lucide-react';
import 'leaflet/dist/leaflet.css';

const DEFAULT_PICKUP = {
  lat: 23.2599,
  lng: 77.4126,
};

const WaitingForCaptain = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const {
    vehicle,
    pickup,
    destination,
    fare,
    distance,
  } = location.state || {};

  const [searching, setSearching] = useState(true);
  const [showCancel, setShowCancel] = useState(false);

  const pickupPosition = {
    lat: Number(pickup?.lat ?? pickup?.latitude ?? DEFAULT_PICKUP.lat),
    lng: Number(pickup?.lng ?? pickup?.long ?? pickup?.longitude ?? DEFAULT_PICKUP.lng),
  };

  const destinationName =
    destination?.display_name ||
    destination?.name ||
    destination?.address ||
    'Your destination';

  useEffect(() => {
    if (!location.state) {
      navigate('/home', { replace: true });
    }
  }, [location.state, navigate]);

  const handleCancel = () => {
    setSearching(false);
    navigate('/home', { replace: true });
  };

  if (!location.state) return null;

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">

      {/* Header */}
      <header className="bg-black text-white px-5 py-4 flex items-center gap-4">
        <button
          onClick={() => setShowCancel(true)}
          className="hover:bg-gray-800 p-2 rounded-full"
          aria-label="Back"
        >
          <ArrowLeft size={22} />
        </button>

        <div>
          <h1 className="text-xl font-bold">Your ride</h1>
          <p className="text-xs text-gray-300">Uber Clone</p>
        </div>
      </header>

      {/* Map */}
      <div className="h-[42vh] min-h-[280px] w-full relative z-0">
        <MapContainer
          center={[pickupPosition.lat, pickupPosition.lng]}
          zoom={14}
          scrollWheelZoom={true}
          className="h-full w-full"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <CircleMarker
            center={[pickupPosition.lat, pickupPosition.lng]}
            radius={10}
            pathOptions={{
              color: '#ffffff',
              weight: 3,
              fillColor: '#111827',
              fillOpacity: 1,
            }}
          >
            <Popup>Your pickup location</Popup>
          </CircleMarker>
        </MapContainer>

        <div className="absolute top-4 left-4 z-[1000] bg-white rounded-xl shadow-md px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 bg-green-500 rounded-full" />
            <span className="text-sm font-semibold">Pickup location</span>
          </div>
        </div>
      </div>

      {/* Waiting information */}
      <main className="flex-1 bg-white rounded-t-3xl -mt-5 relative z-10 px-5 pt-6 pb-8 shadow-lg">

        <div className="flex items-center justify-between">
          <div>
            <p className="text-gray-500 text-sm">Ride status</p>
            <h2 className="text-2xl font-bold mt-1">
              Finding your driver
            </h2>
          </div>

          <div className="w-14 h-14 rounded-full bg-gray-100 flex items-center justify-center">
            <CarFront size={30} />
          </div>
        </div>

        {/* Searching animation */}
        <div className="mt-6 bg-gray-100 rounded-2xl p-5">
          <div className="flex items-center gap-4">
            <div className="relative flex items-center justify-center w-12 h-12 rounded-full bg-black text-white">
              <LoaderCircle
                size={25}
                className={searching ? 'animate-spin' : ''}
              />
            </div>

            <div className="flex-1">
              <p className="font-semibold">
                {searching ? 'Looking for nearby captains' : 'Search stopped'}
              </p>
              <p className="text-sm text-gray-500 mt-1">
                {searching
                  ? 'Please wait while we find a captain for your ride.'
                  : 'Your ride request is no longer active.'}
              </p>
            </div>
          </div>

          <div className="flex gap-2 mt-5">
            <div className="h-1.5 flex-1 bg-black rounded-full animate-pulse" />
            <div className="h-1.5 flex-1 bg-gray-300 rounded-full animate-pulse" />
            <div className="h-1.5 flex-1 bg-gray-300 rounded-full animate-pulse" />
          </div>
        </div>

        {/* Ride details */}
        <div className="mt-6">
          <h3 className="font-bold text-lg mb-4">Your trip details</h3>

          <div className="flex gap-4 items-start">
            <div className="flex flex-col items-center pt-1">
              <MapPin size={21} className="text-black" />
              <div className="w-px h-10 border-l-2 border-dashed border-gray-300 my-1" />
              <MapPin size={21} className="text-green-600" />
            </div>

            <div className="flex-1 space-y-5">
              <div>
                <p className="text-xs text-gray-500">PICKUP</p>
                <p className="font-medium text-sm">
                  Your current pickup location
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">DESTINATION</p>
                <p className="font-medium text-sm">{destinationName}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Fare and vehicle */}
        <div className="border-t border-gray-200 mt-6 pt-5">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="bg-gray-100 p-3 rounded-xl">
                <CarFront size={28} />
              </div>

              <div>
                <p className="font-semibold">
                  {vehicle?.name || vehicle?.type || 'Selected vehicle'}
                </p>
                <p className="text-xs text-gray-500">
                  {distance ? `${Number(distance).toFixed(1)} km` : 'Ride distance'}
                </p>
              </div>
            </div>

            <div className="text-right">
              <p className="text-xs text-gray-500">Estimated fare</p>
              <p className="font-bold text-xl">
                {fare != null ? `₹${fare}` : 'To be confirmed'}
              </p>
            </div>
          </div>
        </div>

        {/* Safety */}
        <div className="flex items-center gap-3 bg-green-50 rounded-xl p-4 mt-6">
          <ShieldCheck className="text-green-700" size={25} />
          <div>
            <p className="font-semibold text-sm">Your safety matters</p>
            <p className="text-xs text-gray-600 mt-1">
              Check your captain and vehicle details before starting your ride.
            </p>
          </div>
        </div>

        {/* Cancel */}
        <button
          onClick={() => setShowCancel(true)}
          className="w-full mt-6 py-4 rounded-xl border border-red-200 text-red-600 font-semibold hover:bg-red-50 transition"
        >
          Cancel ride request
        </button>
      </main>

      {/* Cancel confirmation */}
      {showCancel && (
        <div className="fixed inset-0 z-[2000] bg-black/50 flex items-center justify-center p-5">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-xl">Cancel your ride?</h3>
              <button
                onClick={() => setShowCancel(false)}
                aria-label="Close"
              >
                <X size={22} />
              </button>
            </div>

            <p className="text-gray-500 text-sm mt-3">
              Are you sure you want to cancel this ride request?
            </p>

            <button
              onClick={handleCancel}
              className="w-full bg-red-600 text-white rounded-xl py-3 font-semibold mt-6"
            >
              Yes, cancel ride
            </button>

            <button
              onClick={() => setShowCancel(false)}
              className="w-full bg-gray-100 rounded-xl py-3 font-semibold mt-3"
            >
              Keep waiting
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default WaitingForCaptain;
