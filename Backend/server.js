
const dns = require('node:dns');

// Keep your existing DNS configuration
dns.setServers(['8.8.8.8', '8.8.4.4']);

require('dotenv').config();

const http = require('http');
const app = require('./app');
const connectToDB = require('./db/db');

// IMPORTANT:
// Replace './socket' with the actual path to the file
// where you saved your Socket.IO code.
// For example, if the file is socket.js in Backend:
const { initializeSocket } = require('./socket');

const port = process.env.PORT || 3000;

// Create one HTTP server for Express and Socket.IO
const server = http.createServer(app);

const startServer = async () => {
    try {
        // Connect to MongoDB first
        await connectToDB();

        console.log('MongoDB connected successfully');

        // Initialize Socket.IO on the same HTTP server
        initializeSocket(server);

        console.log('Socket.IO initialized successfully');

        // Start the server
        server.listen(port, () => {
            console.log(`Server is running on port ${port}`);
        });

    } catch (error) {
        console.error('Server startup failed:', error.message);
        process.exit(1);
    }
};

startServer();
