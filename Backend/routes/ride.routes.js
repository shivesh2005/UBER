const express = require('express');
const router = express.Router();

const rideController = require('../controllers/ride.controllers');
const authMiddleware = require('../middlewares/auth.middleware');

// Change authUser if your rider auth middleware has a different export name.
router.get('/history', authMiddleware.authUser, rideController.getRideHistory);
router.post('/payment/mock-complete', authMiddleware.authUser, rideController.completeMockPayment);

module.exports = router;