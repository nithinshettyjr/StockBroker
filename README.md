# StockVue Pro - Premium Stock Broker Dashboard

A real-time stock tracking application with user authentication and live stock price updates.

## 📁 Project Structure

```
stocks/
│
├── client/                 # Frontend Application
│   └── src/               # Source files
│       ├── index.html     # Main HTML page
│       ├── app.js         # Client-side logic
│       ├── styles.css     # Styling
│       └── config.js      # API configuration
│
├── server/                 # Backend Application
│   ├── controllers/       # Business logic
│   │   ├── authController.js
│   │   └── stockController.js
│   ├── models/            # Data models
│   │   └── user.js
│   ├── routes/            # API routes
│   │   └── auth.js
│   ├── utils/             # Helper functions
│   │   └── auth.js
│   ├── index.js           # Server entry point
│   └── package.json       # Server dependencies
│
├── package.json           # Root scripts
└── README.md              # Documentation
```

## 🚀 Features

-   **User Authentication**: Register and login with email/password
-   **Real-time Updates**: Live stock price updates via WebSockets
-   **Multi-stock Tracking**: Subscribe to multiple stocks (GOOG, TSLA, AMZN, META, NVDA)
-   **Theme Support**: Seamless toggle between Dark and Light modes
-   **Responsive Design**: Optimized for both desktop and mobile devices
-   **Portfolio Management**: Subscribe to and track your favorite stocks

## 🛠️ Technology Stack

### Backend
-   Node.js & Express.js
-   Socket.IO for real-time communication
-   MVC architecture

### Frontend
-   HTML5, CSS3, Vanilla JavaScript
-   Socket.IO Client
-   Custom CSS with animations

## 📋 Prerequisites

-   [Node.js](https://nodejs.org/) (v14.0.0 or higher)
-   npm (Node Package Manager)

## 🔧 Installation

### Quick Start

```bash
# 1. Navigate to server directory
cd server

# 2. Install dependencies
npm install

# 3. Start the server
npm start
```

### Alternative: Run from root

```bash
# Install server dependencies
npm run install-server

# Start server
npm start
```

## 🏃 Usage

1.  **Start the server**:
    ```bash
    npm start
    ```

2.  **Access the application**:
    Open your browser and navigate to:
    ```
    http://localhost:3001
    ```

3.  **Create an account**:
    - Click "Register now"
    - Enter your email and password
    - Login with your credentials

4.  **Start tracking stocks**:
    - Subscribe to stocks from the dashboard
    - Watch real-time price updates

## 📡 API Endpoints

### Authentication

**POST** `/api/register` - Register a new user
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**POST** `/api/login` - Login user
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

## 🔌 WebSocket Events

### Client to Server
- `login` - User login with email
- `subscribe` - Subscribe to a stock symbol
- `unsubscribe` - Unsubscribe from a stock symbol
- `getSubscriptions` - Get list of subscribed stocks

### Server to Client
- `loginSuccess` - Login successful with supported stocks
- `stockUpdate` - Real-time stock price update
- `subscriptionSuccess` - Successfully subscribed to stock
- `unsubscribeSuccess` - Successfully unsubscribed from stock

## 🚀 Development

Run in development mode with auto-restart:

```bash
npm run dev
```

## 🔮 Future Enhancements

- [ ] Add MongoDB for persistent user storage
- [ ] Implement JWT authentication
- [ ] Add password reset functionality
- [ ] Real stock data integration (API)
- [ ] Historical price charts
- [ ] Price alerts and notifications

## 📝 License

MIT
    Open your browser and navigate to:
    `http://localhost:3001`

## 📂 Project Structure

```
├── public/             # Static frontend files
│   ├── index.html      # Main HTML file
│   ├── styles.css      # CSS styles
│   └── app.js          # Client-side JavaScript
├── server.js           # Backend server (Express + Socket.IO)
├── package.json        # Project dependencies and scripts
└── README.md           # Project documentation
```

## 🎮 How to Use

1.  **Login**: Use one of the demo accounts (Alice or Bob) or enter any email to sign in.
2.  **Subscribe**: Click on any stock in the "Available Stocks" section to add it to your watchlist.
3.  **Track**: Watch real-time price updates and chart movements in your portfolio grid.
4.  **Unsubscribe**: Click the "X" on a stock card or click the stock chip again to remove it.
5.  **Themes**: Click the sun/moon icon in the sidebar to switch themes.
