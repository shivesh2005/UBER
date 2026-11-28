const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');

const Captain = require('./models/captain.model');
const User = require('./models/user.model');
const Ride = require('./models/ride.model');
const BlackListToken = require('./models/blackListToken.model');

let io;

const validLocation = (location = {}) => {
  const lat = Number(location.lat ?? location.ltd);
  const lng = Number(location.lng);

  return Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 && lat <= 90 &&
    lng >= -180 && lng <= 180
    ? { lat, lng }
    : null;
};

const rideRoom = (rideId) => `ride:${rideId}`;

async function authenticateSocket(socket, next) {
  try {
    const token = socket.handshake.auth?.token;

    if (!token) return next(new Error('Authentication required'));
    if (await BlackListToken.findOne({ token })) {
      return next(new Error('Token revoked'));
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const id = decoded.id || decoded._id;

    if (!mongoose.isValidObjectId(id)) {
      return next(new Error('Invalid account id'));
    }

    const captain = await Captain.findById(id).select('_id');
    if (captain) {
      socket.data = { role: 'captain', id: String(captain._id) };
      return next();
    }

    const user = await User.findById(id).select('_id');
    if (user) {
      socket.data = { role: 'user', id: String(user._id) };
      return next();
    }

    return next(new Error('Account not found'));
  } catch {
    return next(new Error('Invalid socket token'));
  }
}

function initializeSocket(server) {
  io = new Server(server, {
    cors: {
      origin: process.env.FRONTEND_URL || 'http://localhost:5173',
      methods: ['GET', 'POST']
    }
  });

  io.use(authenticateSocket);

  io.on('connection', async (socket) => {
    const { role, id } = socket.data;

    // The socket joins only rooms for rides that belong to this account.
    const rideQuery = role === 'captain'
      ? { captain: id, status: { $in: ['accepted', 'ongoing'] } }
      : { user: id, status: { $in: ['accepted', 'ongoing'] } };

    const activeRides = await Ride.find(rideQuery).select('_id').lean();
    activeRides.forEach((ride) => socket.join(rideRoom(String(ride._id))));

    if (role === 'captain') {
      socket.on('update-location-captain', async (payload = {}) => {
        const location = validLocation(payload.location);
        if (!location) return;

        // Only this captain's assigned active rides are eligible.
        const rides = await Ride.find({
          captain: id,
          status: { $in: ['accepted', 'ongoing'] }
        }).select('_id').lean();

        for (const ride of rides) {
          io.to(rideRoom(String(ride._id))).emit('captain-location-updated', {
            rideId: String(ride._id),
            captainId: id,
            location
          });
        }

        // Store the latest position for the captain's own profile/dashboard.
        await Captain.findByIdAndUpdate(id, {
          location: { lat: location.lat, long: location.lng }
        });
      });
    }

    if (role === 'user') {
      socket.on('join-active-ride', async ({ rideId } = {}) => {
        if (!mongoose.isValidObjectId(rideId)) return;

        const ride = await Ride.findOne({
          _id: rideId,
          user: id,
          status: { $in: ['accepted', 'ongoing'] }
        }).select('_id captain').lean();

        if (!ride) {
          socket.emit('tracking-error', { message: 'Active ride not found' });
          return;
        }

        socket.join(rideRoom(String(ride._id)));
      });
    }

    socket.on('disconnect', () => {
      // Socket.IO automatically removes the socket from its rooms.
    });
  });

  return io;
}

const getIO = () => io;

module.exports = { initializeSocket, getIO };