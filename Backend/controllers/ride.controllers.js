const Ride = require('../models/ride.model');

const getUserId = (req) => req.user?._id || req.user?.id;

exports.getRideHistory = async (req, res, next) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    const rides = await Ride.find({ user: userId })
      .sort({ createdAt: -1 })
      .populate('captain', 'fullName')
      .lean();

    const history = rides.map((ride) => ({
      _id: ride._id,
      pickupAddress: ride.pickup?.address || '',
      destinationAddress: ride.destination?.address || '',
      fare: ride.fare,
      status: ride.status,
      captainName: ride.captain
        ? `${ride.captain.fullName?.firstName || ''} ${ride.captain.fullName?.lastName || ''}`.trim()
        : 'Not assigned',
      date: ride.createdAt,
      paymentStatus: ride.paymentStatus
    }));

    return res.json({ rides: history });
  } catch (error) {
    next(error);
  }
};

// Mock-only payment confirmation. No real payment provider is called.
exports.completeMockPayment = async (req, res, next) => {
  try {
    const userId = getUserId(req);
    const { rideId, transactionId } = req.body;

    if (!userId) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    if (!rideId || !/^TXN_[A-Z0-9]+$/.test(transactionId || '')) {
      return res.status(400).json({ message: 'Invalid payment details' });
    }

    const ride = await Ride.findOneAndUpdate(
      {
        _id: rideId,
        user: userId,
        status: 'completed',
        paymentStatus: 'pending'
      },
      {
        $set: {
          paymentStatus: 'paid',
          transactionId
        }
      },
      { new: true }
    );

    if (!ride) {
      return res.status(404).json({
        message: 'Eligible unpaid ride not found'
      });
    }

    return res.json({
      message: 'Mock payment marked as paid',
      rideId: ride._id,
      paymentStatus: ride.paymentStatus,
      transactionId: ride.transactionId
    });
  } catch (error) {
    next(error);
  }
};