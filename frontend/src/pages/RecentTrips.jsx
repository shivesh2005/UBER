import { useEffect, useState } from 'react';
import api from '../lib/api';

const authConfig = () => ({
  headers: {
    Authorization: `Bearer ${localStorage.getItem('token')}`
  }
});

const formatDate = (value) =>
  new Date(value).toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short'
  });

function TripSkeleton() {
  return (
    <div className="animate-pulse space-y-3 rounded-2xl border p-5">
      <div className="h-4 w-1/3 rounded bg-gray-200" />
      <div className="h-3 w-2/3 rounded bg-gray-200" />
      <div className="h-3 w-1/2 rounded bg-gray-200" />
    </div>
  );
}

export default function RecentTrips({ onRebook }) {
  const [rides, setRides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    api.get('/api/rides/history', authConfig())
      .then(({ data }) => {
        if (!cancelled) setRides(data.rides || []);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.response?.data?.message || 'Could not load trip history.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return (
      <section className="space-y-3">
        <h2 className="text-xl font-bold">Recent trips</h2>
        <TripSkeleton />
        <TripSkeleton />
        <TripSkeleton />
      </section>
    );
  }

  return (
    <section className="space-y-4">
      <h2 className="text-xl font-bold">Recent trips</h2>

      {error && (
        <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
          {error}
        </p>
      )}

      {!error && rides.length === 0 && (
        <div className="rounded-2xl border border-dashed p-8 text-center">
          <p className="font-semibold">No trips yet</p>
          <p className="mt-1 text-sm text-gray-500">
            Your completed and cancelled rides will appear here.
          </p>
        </div>
      )}

      {rides.map((ride) => (
        <article key={ride._id} className="rounded-2xl border bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-sm text-gray-500">{formatDate(ride.date)}</p>
              <p className="mt-1 font-semibold">{ride.status}</p>
            </div>
            <p className="text-lg font-bold">
              ₹{Number(ride.fare || 0).toLocaleString('en-IN')}
            </p>
          </div>

          <div className="mt-4 space-y-3 border-l-2 border-gray-200 pl-4">
            <div>
              <p className="text-xs font-medium text-gray-500">PICKUP</p>
              <p className="text-sm">{ride.pickupAddress}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-gray-500">DROP-OFF</p>
              <p className="text-sm">{ride.destinationAddress}</p>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t pt-4">
            <p className="text-sm text-gray-500">
              Captain: {ride.captainName || 'Not assigned'}
            </p>
            {ride.status === 'completed' && (
              <button
                type="button"
                onClick={() => onRebook?.(ride)}
                className="rounded-xl bg-black px-4 py-2 text-sm font-semibold text-white"
              >
                Rebook
              </button>
            )}
          </div>
        </article>
      ))}
    </section>
  );
}