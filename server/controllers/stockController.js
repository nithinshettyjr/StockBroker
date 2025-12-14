// Stock data and prices
const SUPPORTED_STOCKS = ['GOOG', 'TSLA', 'AMZN', 'META', 'NVDA'];
const stockPrices = {
    'GOOG': 141.80,
    'TSLA': 251.45,
    'AMZN': 185.30,
    'META': 325.60,
    'NVDA': 475.90
};

// Store user sessions and their subscriptions
const userSessions = new Map();

// Generate random price change (-2% to +2%)
function generatePriceChange(currentPrice) {
    const changePercent = (Math.random() - 0.5) * 4; // -2% to +2%
    const newPrice = currentPrice * (1 + changePercent / 100);
    return Math.round(newPrice * 100) / 100;
}

// Update stock prices periodically
function startPriceUpdates(io) {
    setInterval(() => {
        SUPPORTED_STOCKS.forEach(stock => {
            const oldPrice = stockPrices[stock];
            stockPrices[stock] = generatePriceChange(oldPrice);

            // Send updates to subscribed users
            userSessions.forEach((userData, socketId) => {
                if (userData.subscriptions.includes(stock)) {
                    const socket = io.sockets.sockets.get(socketId);
                    if (socket) {
                        socket.emit('stockUpdate', {
                            symbol: stock,
                            price: stockPrices[stock],
                            previousPrice: oldPrice,
                            timestamp: new Date().toISOString()
                        });
                    }
                }
            });
        });
    }, 1000);
}

// Socket.IO handlers
function handleSocketConnection(io) {
    io.on('connection', (socket) => {
        console.log(`User connected: ${socket.id}`);

        // Handle user login
        socket.on('login', (email) => {
            userSessions.set(socket.id, {
                email: email,
                subscriptions: []
            });
            console.log(`User logged in: ${email}`);
            socket.emit('loginSuccess', {
                email: email,
                supportedStocks: SUPPORTED_STOCKS
            });
        });

        // Handle stock subscription
        socket.on('subscribe', (symbol) => {
            const userData = userSessions.get(socket.id);
            if (userData && SUPPORTED_STOCKS.includes(symbol)) {
                if (!userData.subscriptions.includes(symbol)) {
                    userData.subscriptions.push(symbol);
                    console.log(`${userData.email} subscribed to ${symbol}`);

                    // Send current price immediately
                    socket.emit('stockUpdate', {
                        symbol: symbol,
                        price: stockPrices[symbol],
                        previousPrice: stockPrices[symbol],
                        timestamp: new Date().toISOString()
                    });

                    socket.emit('subscriptionSuccess', { symbol: symbol });
                }
            } else if (!SUPPORTED_STOCKS.includes(symbol)) {
                socket.emit('error', { message: `Stock ${symbol} is not supported` });
            }
        });

        // Handle stock unsubscription
        socket.on('unsubscribe', (symbol) => {
            const userData = userSessions.get(socket.id);
            if (userData) {
                const index = userData.subscriptions.indexOf(symbol);
                if (index > -1) {
                    userData.subscriptions.splice(index, 1);
                    console.log(`${userData.email} unsubscribed from ${symbol}`);
                    socket.emit('unsubscribeSuccess', { symbol: symbol });
                }
            }
        });

        // Handle get subscriptions
        socket.on('getSubscriptions', () => {
            const userData = userSessions.get(socket.id);
            if (userData) {
                socket.emit('subscriptionsList', userData.subscriptions);
            }
        });

        // Handle disconnect
        socket.on('disconnect', () => {
            const userData = userSessions.get(socket.id);
            if (userData) {
                console.log(`User disconnected: ${userData.email}`);
            }
            userSessions.delete(socket.id);
        });
    });
}

module.exports = {
    SUPPORTED_STOCKS,
    stockPrices,
    startPriceUpdates,
    handleSocketConnection
};
