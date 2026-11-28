const express = require('express');
const router = express.Router();

const { body, validationResult } = require('express-validator');

const captainController = require('../controllers/capatain.controllers');
const authMiddleware = require('../middlewares/auth.middleware');

// Return validation errors before calling the controller
const validateRequest = (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return res.status(400).json({
            message: 'Validation failed',
            errors: errors.array()
        });
    }

    next();
};

// ===============================
// CAPTAIN REGISTRATION
// POST /captains/register
// ===============================
router.post(
    '/register',
    [
        body('email')
            .trim()
            .isEmail()
            .withMessage('Please enter a valid email'),

        body('fullName.firstName')
            .trim()
            .isLength({ min: 3 })
            .withMessage('First name must be at least 3 characters'),

        body('fullName.lastName')
            .trim()
            .isLength({ min: 3 })
            .withMessage('Last name must be at least 3 characters'),

        body('password')
            .isLength({ min: 6 })
            .withMessage('Password must be at least 6 characters'),

        body('vehicle.color')
            .trim()
            .notEmpty()
            .withMessage('Vehicle color is required'),

        body('vehicle.plate')
            .trim()
            .notEmpty()
            .withMessage('Vehicle plate is required'),

        body('vehicle.model')
            .trim()
            .notEmpty()
            .withMessage('Vehicle model is required'),

        body('vehicle.capacity')
            .isInt({ min: 1 })
            .withMessage('Vehicle capacity must be at least 1'),

        body('vehicle.vehicleType')
            .isIn(['car', 'bike', 'van'])
            .withMessage('Vehicle type must be car, bike, or van'),

        validateRequest
    ],
    captainController.registerCaptain
);

// ===============================
// CAPTAIN LOGIN
// POST /captains/login
// ===============================
router.post(
    '/login',
    [
        body('email')
            .trim()
            .isEmail()
            .withMessage('Please enter a valid email'),

        body('password')
            .notEmpty()
            .withMessage('Password is required'),

        validateRequest
    ],
    captainController.loginCaptain
);

// ===============================
// CAPTAIN PROFILE
// GET /captains/profile
// ===============================
router.get(
    '/profile',
    authMiddleware.authCaptain,
    captainController.getCaptainProfile
);

// ===============================
// CAPTAIN LOGOUT
// POST /captains/logout
// ===============================
router.post(
    '/logout',
    authMiddleware.authCaptain,
    captainController.logoutCaptain
);
// Update captain online/offline status
router.patch(
    '/dashboard/status',
    authMiddleware.authCaptain,
    captainController.updateCaptainStatus
);

// Update captain GPS location
router.patch(
    '/dashboard/location',
    authMiddleware.authCaptain,
    captainController.updateCaptainLocation
);

module.exports = router;