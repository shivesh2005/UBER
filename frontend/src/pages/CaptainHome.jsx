import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Car,
    IndianRupee,
    MapPin,
    Power,
    LogOut,
    User,
    Clock,
    ShieldCheck,
    RefreshCw
} from 'lucide-react';

import api from '../lib/api';
import { useCaptain } from '../context/CaptainContext';

const CaptainHome = () => {
    const navigate = useNavigate();
    const { captain, setCaptain } = useCaptain();

    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState(false);
    const [locating, setLocating] = useState(false);
    const [error, setError] = useState('');
    const [logoutLoading, setLogoutLoading] = useState(false);

    const isOnline = captain?.status === 'active';

    const getAuthConfig = () => ({
        headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`
        }
    });

    const loadProfile = useCallback(async () => {
        try {
            setLoading(true);
            setError('');

            const response = await api.get(
                '/captains/profile',
                getAuthConfig()
            );

            if (!response.data?.captain) {
                throw new Error('Captain profile was not returned.');
            }

            setCaptain(response.data.captain);
        } catch (err) {
            console.error('Captain profile error:', err);

            if ([401, 403].includes(err.response?.status)) {
                localStorage.removeItem('token');
                localStorage.removeItem('role');
                localStorage.removeItem('captain');

                navigate('/captain-login', { replace: true });
                return;
            }

            setError(
                err.response?.data?.message ||
                err.message ||
                'Could not load captain profile.'
            );
        } finally {
            setLoading(false);
        }
    }, [navigate, setCaptain]);

    // Load the logged-in captain's profile.
    useEffect(() => {
        loadProfile();
    }, [loadProfile]);

    // Track and save the captain's location while online.
    useEffect(() => {
        if (!isOnline) return;

        if (!navigator.geolocation) {
            setError('Geolocation is not supported by your browser.');
            return;
        }

        const token = localStorage.getItem('token');

        if (!token) {
            navigate('/captain-login', { replace: true });
            return;
        }

        let lastSentAt = 0;
        let isMounted = true;

        const watchId = navigator.geolocation.watchPosition(
            async (position) => {
                const now = Date.now();

                // Avoid sending location updates more often than every 10 seconds.
                if (now - lastSentAt < 10000) return;

                lastSentAt = now;

                const { latitude, longitude } = position.coords;

                try {
                    const response = await api.patch(
                        '/captains/dashboard/location',
                        {
                            lat: latitude,
                            lng: longitude
                        },
                        {
                            headers: {
                                Authorization: `Bearer ${token}`
                            }
                        }
                    );

                    if (isMounted && response.data?.captain) {
                        setCaptain(response.data.captain);
                    }
                } catch (err) {
                    console.error(
                        'Captain location update failed:',
                        err.response?.data || err.message
                    );
                }
            },
            (geoError) => {
                if (!isMounted) return;

                setError(
                    geoError.code === 1
                        ? 'Please allow location access to share your GPS location.'
                        : 'Unable to get your current location.'
                );
            },
            {
                enableHighAccuracy: true,
                maximumAge: 5000,
                timeout: 15000
            }
        );

        return () => {
            isMounted = false;
            navigator.geolocation.clearWatch(watchId);
        };
    }, [isOnline, navigate, setCaptain]);

    const toggleStatus = async () => {
        try {
            setUpdating(true);
            setError('');

            const newStatus = isOnline ? 'inactive' : 'active';

            const response = await api.patch(
                '/captains/dashboard/status',
                { status: newStatus },
                getAuthConfig()
            );

            if (response.data?.captain) {
                setCaptain(response.data.captain);
            }
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Could not update your online status.'
            );
        } finally {
            setUpdating(false);
        }
    };

    const updateLocation = () => {
        if (!navigator.geolocation) {
            setError('Geolocation is not supported by your browser.');
            return;
        }

        setLocating(true);
        setError('');

        navigator.geolocation.getCurrentPosition(
            async (position) => {
                try {
                    const { latitude, longitude } = position.coords;

                    const response = await api.patch(
                        '/captains/dashboard/location',
                        {
                            lat: latitude,
                            lng: longitude
                        },
                        getAuthConfig()
                    );

                    if (response.data?.captain) {
                        setCaptain(response.data.captain);
                    } else {
                        await loadProfile();
                    }
                } catch (err) {
                    setError(
                        err.response?.data?.message ||
                        'Could not update your location.'
                    );
                } finally {
                    setLocating(false);
                }
            },
            (geoError) => {
                setError(
                    geoError.code === 1
                        ? 'Please allow location access in your browser.'
                        : 'Unable to get your current location.'
                );

                setLocating(false);
            },
            {
                enableHighAccuracy: true,
                timeout: 15000,
                maximumAge: 5000
            }
        );
    };

    const handleLogout = async () => {
        try {
            setLogoutLoading(true);

            await api.post(
                '/captains/logout',
                {},
                getAuthConfig()
            );
        } catch (err) {
            console.error('Captain logout error:', err);
        } finally {
            localStorage.removeItem('token');
            localStorage.removeItem('role');
            localStorage.removeItem('captain');

            navigate('/captain-login', { replace: true });
            setLogoutLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-100">
                <div className="text-center">
                    <RefreshCw
                        className="animate-spin mx-auto mb-3"
                        size={30}
                    />
                    <p className="font-semibold">
                        Loading captain dashboard...
                    </p>
                </div>
            </div>
        );
    }

    const firstName = captain?.fullName?.firstName || 'Captain';
    const vehicle = captain?.vehicle || {};

    return (
        <div className="min-h-screen bg-gray-100">
            {/* NAVBAR */}
            <header className="bg-black text-white px-5 md:px-10 py-5">
                <div className="max-w-7xl mx-auto flex justify-between items-center">
                    <div>
                        <h1 className="text-2xl font-extrabold">
                            Uber Captain
                        </h1>

                        <p className="text-xs text-gray-400 mt-1">
                            Captain Partner Dashboard
                        </p>
                    </div>

                    <button
                        onClick={handleLogout}
                        disabled={logoutLoading}
                        className="flex items-center gap-2 bg-white text-black rounded-full px-4 py-2 font-semibold disabled:opacity-50"
                    >
                        <LogOut size={17} />
                        {logoutLoading ? 'Logging out...' : 'Logout'}
                    </button>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-5 py-8">
                {/* WELCOME */}
                <section className="mb-7">
                    <p className="text-gray-500 text-sm">
                        Welcome back
                    </p>

                    <h2 className="text-3xl md:text-4xl font-bold mt-1">
                        Hello, {firstName}!
                    </h2>

                    <p className="text-gray-500 mt-2">
                        Manage your captain account and availability.
                    </p>
                </section>

                {/* ERROR */}
                {error && (
                    <div className="mb-5 rounded-xl bg-red-50 border border-red-200 text-red-700 p-4">
                        {error}
                    </div>
                )}

                {/* ONLINE STATUS */}
                <section className="bg-white rounded-2xl p-6 shadow-sm mb-7">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
                        <div className="flex items-center gap-4">
                            <div
                                className={`rounded-full p-4 ${
                                    isOnline
                                        ? 'bg-green-100 text-green-700'
                                        : 'bg-gray-100 text-gray-500'
                                }`}
                            >
                                <Power size={28} />
                            </div>

                            <div>
                                <h3 className="text-xl font-bold">
                                    {isOnline
                                        ? 'You are online'
                                        : 'You are offline'}
                                </h3>

                                <p className="text-sm text-gray-500 mt-1">
                                    {isOnline
                                        ? 'Your account is marked as available.'
                                        : 'Go online when you are ready to drive.'}
                                </p>
                            </div>
                        </div>

                        <button
                            onClick={toggleStatus}
                            disabled={updating}
                            className={`rounded-xl px-7 py-4 font-bold text-white disabled:opacity-50 ${
                                isOnline
                                    ? 'bg-red-600 hover:bg-red-700'
                                    : 'bg-green-600 hover:bg-green-700'
                            }`}
                        >
                            {updating
                                ? 'Updating...'
                                : isOnline
                                    ? 'Go Offline'
                                    : 'Go Online'}
                        </button>
                    </div>
                </section>

                {/* STATISTICS */}
                <section className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-7">
                    <div className="bg-white rounded-2xl p-5 shadow-sm">
                        <div className="flex justify-between">
                            <p className="text-gray-500 text-sm">
                                Today's earnings
                            </p>
                            <IndianRupee />
                        </div>

                        <h3 className="text-3xl font-bold mt-4">₹0</h3>

                        <p className="text-xs text-gray-400 mt-2">
                            No completed rides recorded yet
                        </p>
                    </div>

                    <div className="bg-white rounded-2xl p-5 shadow-sm">
                        <div className="flex justify-between">
                            <p className="text-gray-500 text-sm">
                                Completed rides
                            </p>
                            <Car />
                        </div>

                        <h3 className="text-3xl font-bold mt-4">0</h3>

                        <p className="text-xs text-gray-400 mt-2">
                            Ride history not connected yet
                        </p>
                    </div>

                    <div className="bg-white rounded-2xl p-5 shadow-sm">
                        <div className="flex justify-between">
                            <p className="text-gray-500 text-sm">
                                Account status
                            </p>
                            <ShieldCheck />
                        </div>

                        <h3 className="text-2xl font-bold mt-4">
                            Verified
                        </h3>

                        <p className="text-xs text-gray-400 mt-2">
                            Logged-in captain account
                        </p>
                    </div>

                    <div className="bg-white rounded-2xl p-5 shadow-sm">
                        <div className="flex justify-between">
                            <p className="text-gray-500 text-sm">
                                Availability
                            </p>
                            <Clock />
                        </div>

                        <h3 className="text-2xl font-bold mt-4">
                            {isOnline ? 'Online' : 'Offline'}
                        </h3>

                        <p className="text-xs text-gray-400 mt-2">
                            Current account status
                        </p>
                    </div>
                </section>

                {/* MAIN CONTENT */}
                <section className="grid lg:grid-cols-3 gap-6">
                    {/* LOCATION */}
                    <div className="lg:col-span-2 bg-white rounded-2xl p-6 shadow-sm">
                        <div className="flex items-center gap-3 mb-5">
                            <MapPin size={24} />

                            <div>
                                <h3 className="text-xl font-bold">
                                    Your location
                                </h3>

                                <p className="text-sm text-gray-500">
                                    Update your current GPS location.
                                </p>
                            </div>
                        </div>

                        <div className="rounded-xl bg-gray-100 p-5">
                            {captain?.location?.lat != null ? (
                                <>
                                    <p className="text-sm text-gray-500">
                                        Saved coordinates
                                    </p>

                                    <p className="font-semibold mt-2">
                                        Latitude: {captain.location.lat}
                                    </p>

                                    <p className="font-semibold mt-1">
                                        Longitude: {captain.location.long}
                                    </p>
                                </>
                            ) : (
                                <p className="text-gray-500">
                                    No location saved yet.
                                </p>
                            )}

                            <button
                                onClick={updateLocation}
                                disabled={locating}
                                className="mt-5 bg-black text-white rounded-xl px-5 py-3 font-semibold disabled:opacity-50"
                            >
                                {locating
                                    ? 'Getting location...'
                                    : 'Update my location'}
                            </button>
                        </div>
                    </div>

                    {/* VEHICLE */}
                    <div className="bg-white rounded-2xl p-6 shadow-sm">
                        <div className="flex items-center gap-3 mb-5">
                            <Car size={24} />

                            <h3 className="text-xl font-bold">
                                My vehicle
                            </h3>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <p className="text-xs text-gray-500">
                                    Vehicle model
                                </p>

                                <p className="font-semibold mt-1">
                                    {vehicle.model || 'Not available'}
                                </p>
                            </div>

                            <div>
                                <p className="text-xs text-gray-500">
                                    Vehicle type
                                </p>

                                <p className="font-semibold mt-1 capitalize">
                                    {vehicle.vehicleType || 'Not available'}
                                </p>
                            </div>

                            <div>
                                <p className="text-xs text-gray-500">
                                    Registration number
                                </p>

                                <p className="font-semibold mt-1">
                                    {vehicle.plate || 'Not available'}
                                </p>
                            </div>

                            <div>
                                <p className="text-xs text-gray-500">
                                    Color
                                </p>

                                <p className="font-semibold mt-1">
                                    {vehicle.color || 'Not available'}
                                </p>
                            </div>

                            <div>
                                <p className="text-xs text-gray-500">
                                    Capacity
                                </p>

                                <p className="font-semibold mt-1">
                                    {vehicle.capacity || 0} seats
                                </p>
                            </div>
                        </div>
                    </div>
                </section>

                {/* PROFILE */}
                <section className="bg-white rounded-2xl p-6 shadow-sm mt-6">
                    <div className="flex items-center gap-3 mb-4">
                        <User size={23} />

                        <h3 className="text-xl font-bold">
                            Captain profile
                        </h3>
                    </div>

                    <p className="text-gray-500 text-sm">
                        Full name
                    </p>

                    <p className="font-semibold mt-1">
                        {captain?.fullName?.firstName || ''}{' '}
                        {captain?.fullName?.lastName || ''}
                    </p>

                    <p className="text-gray-500 text-sm mt-4">
                        Email
                    </p>

                    <p className="font-semibold mt-1">
                        {captain?.email || 'Not available'}
                    </p>
                </section>

                {/* TRIPS */}
                <section className="bg-white rounded-2xl p-6 shadow-sm mt-6">
                    <h3 className="text-xl font-bold mb-2">
                        Recent trips
                    </h3>

                    <p className="text-sm text-gray-500">
                        Your completed trips will appear here after the
                        ride booking and ride history system is connected.
                    </p>

                    <div className="text-center py-10 text-gray-400">
                        <Car size={35} className="mx-auto mb-3" />
                        No trips to display yet.
                    </div>
                </section>
            </main>
        </div>
    );
};

export default CaptainHome;