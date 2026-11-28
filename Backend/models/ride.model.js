const mongoose = require('mongoose');

const rideSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    captain: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Captain',
      default: null
    },
    pickup: {
      address: { type: String, required: true },
      location: {
        lat: { type: Number, required: true },
        lng: { type: Number, required: true }
      }
    },
    destination: {
      address: { type: String, required: true },
      location: {
        lat: { type: Number, required: true },
        lng: { type: Number, required: true }
      }
    },
    fare: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: ['requested', 'accepted', 'ongoing', 'completed', 'cancelled'],
      default: 'requested',
      index: true
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'paid', 'failed'],
      default: 'pending'
    },
    transactionId: { type: String, default: null }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Ride', rideSchema);