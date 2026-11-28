
const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');

// Import route files
const userRoutes = require('./routes/user.routes');
const placeRoutes = require('./routes/place.routes');
const captainRoutes = require('./routes/capatain.routes');
const rideRoutes = require('./routes/ride.routes');
const app = express();
app.use('/api/rides', rideRoutes);
// ===============================
// CORS CONFIGURATION
// ===============================
app.use(cors({
    origin: 'http://localhost:5173',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

// ===============================
// GLOBAL MIDDLEWARE
// ===============================
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// ===============================
// API ROUTES
// ===============================
app.use('/users', userRoutes);
app.use('/places', placeRoutes);
app.use('/captains', captainRoutes);

// ===============================
// TEST ROUTE
// ===============================
app.get('/', (req, res) => {
    res.status(200).send('Uber Clone Backend is running!');
});

// ===============================
// 404 HANDLER
// ===============================
app.use((req, res) => {
    res.status(404).json({
        message: `Route not found: ${req.method} ${req.originalUrl}`
    });
});

// ===============================
// GLOBAL ERROR HANDLER
// ===============================
app.use((err, req, res, next) => {
    console.error('Backend Error:', err);

    res.status(err.status || 500).json({
        message: err.message || 'Internal Server Error'
    });
});

module.exports = app;
