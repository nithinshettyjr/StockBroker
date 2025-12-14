const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

// Import routes and controllers
const authRoutes = require('./routes/auth');
const stockController = require('./controllers/stockController');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// Middleware
app.use(express.json());

// API Routes
app.use('/api', authRoutes);

// Static files - serve client/src folder
app.use(express.static(path.join(__dirname, '../client/src')));

// Socket.IO setup
stockController.handleSocketConnection(io);
stockController.startPriceUpdates(io);

// Start server
const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
    console.log(`\n✓ Stock Broker Dashboard running on http://localhost:${PORT}`);
    console.log(`✓ Supported stocks: ${stockController.SUPPORTED_STOCKS.join(', ')}\n`);
});

module.exports = { app, server, io };
