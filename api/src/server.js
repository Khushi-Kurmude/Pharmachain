'use strict';

const http = require('http');
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check endpoint
app.get('/health', (req, res) => {
    res.status(200).json({ 
        status: 'healthy',
        service: 'medicine-supply-chain-api',
        timestamp: new Date().toISOString()
    });
});

// Compliance directory, recalls, and logistics metadata (persisted under api/data when writable)
const simulationRoutes = require('./routes/simulation');
app.use('/', simulationRoutes);

// Hyperledger-backed routes
const medicineRoutes = require('./routes/medicine');
app.use('/', medicineRoutes);

// Error handling middleware (must be last)
const errorHandler = require('./middleware/errorHandler');
app.use(errorHandler);

// Server configuration
// Default 3001 so Create React App can use 3000 without colliding with this API
const PORT = process.env.PORT || 3001;
const HOST = process.env.HOST || '0.0.0.0';

// Larger header budget avoids 431 when dev-proxy / browsers send many cookies during local dev.
const SERVER_HEADER_LIMIT_BYTES = Number(process.env.MAX_HEADER_SIZE_BYTES) || 262144;

if (require.main === module) {
    const server = http.createServer({ maxHeaderSize: SERVER_HEADER_LIMIT_BYTES }, app);

    server.on('error', (err) => {
        if (err.code === 'EADDRINUSE') {
            console.error(`Port ${PORT} is already in use (EADDRINUSE).`);
            console.error('Stop the other listener, for example:');
            console.error(`  macOS/Linux:  lsof -nP -iTCP:${PORT} -sTCP:LISTEN`);
            console.error(`  then:          kill <PID>`);
            console.error(`Or use another port: PORT=3002 npm start  (and set REACT_APP_API_URL in frontend/.env.development)`);
        } else {
            console.error(err);
        }
        process.exit(1);
    });

    server.listen(PORT, HOST, () => {
        console.log(`Medicine Supply Chain API server running on http://${HOST}:${PORT}`);
        console.log(`Health check available at http://${HOST}:${PORT}/health`);
    });
}

module.exports = app;
