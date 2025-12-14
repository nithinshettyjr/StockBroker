// Initialize Socket.IO
const socket = io();

// DOM Elements
const loginScreen = document.getElementById('loginScreen');
const dashboard = document.getElementById('dashboard');
const loginForm = document.getElementById('loginForm');
const emailInput = document.getElementById('emailInput');
const userEmailSpan = document.getElementById('userEmail');
const userAvatar = document.getElementById('userAvatar');
const userName = document.getElementById('userName');
const logoutBtn = document.getElementById('logoutBtn');
const stockOptions = document.getElementById('stockOptions');
const portfolioGrid = document.getElementById('portfolioGrid');
const toastContainer = document.getElementById('toastContainer');
const themeToggle = document.getElementById('themeToggle');
const menuToggle = document.getElementById('menuToggle');
const sidebar = document.getElementById('sidebar');

// Stats
const gainersCount = document.getElementById('gainersCount');
const losersCount = document.getElementById('losersCount');
const subscribedCount = document.getElementById('subscribedCount');
const lastUpdate = document.getElementById('lastUpdate');

// Date/Time
const currentDate = document.getElementById('currentDate');
const currentTime = document.getElementById('currentTime');
const greeting = document.getElementById('greeting');

// Stock Data
const companyNames = {
    'GOOG': 'Alphabet Inc.',
    'TSLA': 'Tesla Inc.',
    'AMZN': 'Amazon.com Inc.',
    'META': 'Meta Platforms Inc.',
    'NVDA': 'NVIDIA Corp.'
};

const stockColors = {
    'GOOG': 'linear-gradient(135deg, #4285f4, #34a853)',
    'TSLA': 'linear-gradient(135deg, #e31937, #c41230)',
    'AMZN': 'linear-gradient(135deg, #ff9900, #ffb84d)',
    'META': 'linear-gradient(135deg, #0668e1, #1877f2)',
    'NVDA': 'linear-gradient(135deg, #76b900, #a8d600)'
};

// State
let currentUser = null;
let subscribedStocks = new Set();
let stockData = {};
let priceHistory = {};

// Theme Management
function initTheme() {
    const savedTheme = localStorage.getItem('stockvue-theme') || 'dark';
    document.documentElement.setAttribute('data-theme', savedTheme);
}

function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('stockvue-theme', newTheme);
    showToast(`Switched to ${newTheme} mode`, 'info');
}

initTheme();

// Event Listeners
themeToggle?.addEventListener('click', toggleTheme);

menuToggle?.addEventListener('click', () => {
    sidebar?.classList.toggle('open');
});

// Update Date/Time
function updateDateTime() {
    const now = new Date();
    const hours = now.getHours();

    // Greeting
    if (hours < 12) {
        greeting.textContent = 'Morning';
    } else if (hours < 17) {
        greeting.textContent = 'Afternoon';
    } else {
        greeting.textContent = 'Evening';
    }

    // Date
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    currentDate.textContent = now.toLocaleDateString('en-US', options);

    // Time
    currentTime.textContent = now.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    });
}

setInterval(updateDateTime, 1000);
updateDateTime();

// Toast Notification
function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;

    let icon = 'fa-circle-info';
    if (type === 'success') icon = 'fa-circle-check';
    if (type === 'error') icon = 'fa-circle-exclamation';

    toast.innerHTML = `
        <i class="fas ${icon}"></i>
        <span>${message}</span>
    `;

    toastContainer.appendChild(toast);

    setTimeout(() => {
        toast.style.animation = 'toastIn 0.3s ease reverse';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// Generate Sparkline SVG Path
function generateSparkline(history) {
    if (!history || history.length < 2) {
        return { path: 'M0,30 L100,30', area: 'M0,30 L100,30 L100,60 L0,60 Z' };
    }

    const min = Math.min(...history);
    const max = Math.max(...history);
    const range = max - min || 1;

    const points = history.map((val, i) => {
        const x = (i / (history.length - 1)) * 100;
        const y = 60 - ((val - min) / range) * 50;
        return `${x},${y}`;
    });

    const path = `M${points.join(' L')}`;
    const area = `M0,60 L${points.join(' L')} L100,60 Z`;

    return { path, area };
}

// Render Stock Options
function renderStockOptions(stocks) {
    stockOptions.innerHTML = stocks.map(stock => `
        <div class="stock-chip ${subscribedStocks.has(stock) ? 'subscribed' : ''}" data-symbol="${stock}">
            <div class="chip-icon" style="background: ${stockColors[stock]}">
                ${stock.charAt(0)}
            </div>
            <div class="chip-info">
                <div class="chip-ticker">${stock}</div>
                <div class="chip-name">${companyNames[stock]}</div>
            </div>
            <div class="chip-status">
                <i class="fas ${subscribedStocks.has(stock) ? 'fa-check' : 'fa-plus'}"></i>
            </div>
        </div>
    `).join('');

    document.querySelectorAll('.stock-chip').forEach(chip => {
        chip.addEventListener('click', () => {
            const symbol = chip.dataset.symbol;
            if (subscribedStocks.has(symbol)) {
                socket.emit('unsubscribe', symbol);
            } else {
                socket.emit('subscribe', symbol);
            }
        });
    });
}

// Render Portfolio
function renderPortfolio() {
    if (subscribedStocks.size === 0) {
        portfolioGrid.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">
                    <i class="fas fa-chart-pie"></i>
                </div>
                <h3>No stocks in watchlist</h3>
                <p>Subscribe to stocks above to start tracking</p>
            </div>
        `;
        return;
    }

    portfolioGrid.innerHTML = Array.from(subscribedStocks).map(symbol => {
        const data = stockData[symbol] || { price: 0, previousPrice: 0, timestamp: '' };
        const history = priceHistory[symbol] || [];
        const change = data.price - data.previousPrice;
        const changePercent = data.previousPrice ? ((change / data.previousPrice) * 100) : 0;
        const isPositive = change >= 0;
        const sparkline = generateSparkline(history);

        return `
            <div class="stock-card ${isPositive ? 'positive' : 'negative'}" data-symbol="${symbol}">
                <div class="card-header">
                    <div class="card-logo" style="background: ${stockColors[symbol]}">
                        ${symbol.charAt(0)}
                    </div>
                    <div class="card-title">
                        <div class="card-ticker">${symbol}</div>
                        <div class="card-company">${companyNames[symbol]}</div>
                    </div>
                    <button class="card-remove" data-symbol="${symbol}">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="card-price">
                    <div class="price-value">$${data.price.toFixed(2)}</div>
                    <div class="price-change ${isPositive ? 'positive' : 'negative'}">
                        <i class="fas ${isPositive ? 'fa-arrow-up' : 'fa-arrow-down'}"></i>
                        ${isPositive ? '+' : ''}${change.toFixed(2)} (${isPositive ? '+' : ''}${changePercent.toFixed(2)}%)
                    </div>
                </div>
                <div class="card-sparkline">
                    <svg class="sparkline-svg" viewBox="0 0 100 60" preserveAspectRatio="none">
                        <path class="sparkline-area" d="${sparkline.area}"/>
                        <path class="sparkline-path" d="${sparkline.path}"/>
                    </svg>
                </div>
                <div class="card-footer">
                    <div class="card-time">
                        <i class="fas fa-clock"></i>
                        ${data.timestamp ? new Date(data.timestamp).toLocaleTimeString() : '--:--:--'}
                    </div>
                    <div class="card-live">
                        <span class="card-live-dot"></span>
                        LIVE
                    </div>
                </div>
            </div>
        `;
    }).join('');

    document.querySelectorAll('.card-remove').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            socket.emit('unsubscribe', btn.dataset.symbol);
        });
    });
}

// Update Stock Card
function updateStockCard(symbol, data) {
    const card = document.querySelector(`.stock-card[data-symbol="${symbol}"]`);
    if (!card) return;

    // Update price history
    if (!priceHistory[symbol]) priceHistory[symbol] = [];
    priceHistory[symbol].push(data.price);
    if (priceHistory[symbol].length > 20) priceHistory[symbol].shift();

    const change = data.price - data.previousPrice;
    const changePercent = data.previousPrice ? ((change / data.previousPrice) * 100) : 0;
    const isPositive = change >= 0;
    const sparkline = generateSparkline(priceHistory[symbol]);

    // Update classes
    card.className = `stock-card ${isPositive ? 'positive' : 'negative'}`;
    card.classList.add(isPositive ? 'flash-up' : 'flash-down');
    setTimeout(() => card.classList.remove('flash-up', 'flash-down'), 600);

    // Update price
    card.querySelector('.price-value').textContent = `$${data.price.toFixed(2)}`;

    // Update change
    const changeEl = card.querySelector('.price-change');
    changeEl.className = `price-change ${isPositive ? 'positive' : 'negative'}`;
    changeEl.innerHTML = `
        <i class="fas ${isPositive ? 'fa-arrow-up' : 'fa-arrow-down'}"></i>
        ${isPositive ? '+' : ''}${change.toFixed(2)} (${isPositive ? '+' : ''}${changePercent.toFixed(2)}%)
    `;

    // Update sparkline
    card.querySelector('.sparkline-path').setAttribute('d', sparkline.path);
    card.querySelector('.sparkline-area').setAttribute('d', sparkline.area);

    // Update timestamp
    card.querySelector('.card-time').innerHTML = `
        <i class="fas fa-clock"></i>
        ${new Date(data.timestamp).toLocaleTimeString()}
    `;

    // Update last update time
    lastUpdate.textContent = new Date().toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit'
    });
}

// Update Stats
function updateStats() {
    let gainers = 0;
    let losers = 0;

    subscribedStocks.forEach(symbol => {
        const data = stockData[symbol];
        if (data) {
            if (data.price >= data.previousPrice) gainers++;
            else losers++;
        }
    });

    gainersCount.textContent = gainers;
    losersCount.textContent = losers;
    subscribedCount.textContent = subscribedStocks.size;
}

// Login Form
const loginFormContainer = document.getElementById('loginFormContainer');
const registerFormContainer = document.getElementById('registerFormContainer');
const registerForm = document.getElementById('registerForm');
const showRegisterLink = document.getElementById('showRegister');
const showLoginLink = document.getElementById('showLogin');
const passwordInput = document.getElementById('passwordInput');
const registerEmail = document.getElementById('registerEmail');
const registerPassword = document.getElementById('registerPassword');
const confirmPassword = document.getElementById('confirmPassword');

// Toggle between login and registration forms
showRegisterLink?.addEventListener('click', (e) => {
    e.preventDefault();
    loginFormContainer.classList.add('hidden');
    registerFormContainer.classList.remove('hidden');
});

showLoginLink?.addEventListener('click', (e) => {
    e.preventDefault();
    registerFormContainer.classList.add('hidden');
    loginFormContainer.classList.remove('hidden');
});

// Registration Form
registerForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = registerEmail.value.trim();
    const password = registerPassword.value;
    const confirmPwd = confirmPassword.value;

    if (!email || !password || !confirmPwd) {
        showToast('Please fill in all fields', 'error');
        return;
    }

    if (password !== confirmPwd) {
        showToast('Passwords do not match', 'error');
        return;
    }

    if (password.length < 6) {
        showToast('Password must be at least 6 characters', 'error');
        return;
    }

    try {
        const response = await fetch(getApiUrl(API_CONFIG.ENDPOINTS.REGISTER), {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email, password })
        });

        const data = await response.json();

        if (response.ok) {
            showToast('Registration successful! Please login', 'success');
            registerForm.reset();
            registerFormContainer.classList.add('hidden');
            loginFormContainer.classList.remove('hidden');
            emailInput.value = email;
        } else {
            showToast(data.error || 'Registration failed', 'error');
        }
    } catch (error) {
        console.error('Registration error:', error);
        showToast('Network error. Please try again', 'error');
    }
});

// Login Form
loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = emailInput.value.trim();
    const password = passwordInput.value;

    if (!email || !password) {
        showToast('Please enter email and password', 'error');
        return;
    }

    try {
        const response = await fetch(getApiUrl(API_CONFIG.ENDPOINTS.LOGIN), {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email, password })
        });

        const data = await response.json();

        if (response.ok) {
            // Successfully authenticated, now connect to socket
            socket.emit('login', email);
        } else {
            showToast(data.error || 'Login failed', 'error');
        }
    } catch (error) {
        console.error('Login error:', error);
        showToast('Network error. Please try again', 'error');
    }
});

// Logout
logoutBtn.addEventListener('click', () => {
    currentUser = null;
    subscribedStocks.clear();
    stockData = {};
    priceHistory = {};
    loginScreen.classList.remove('hidden');
    dashboard.classList.add('hidden');
    emailInput.value = '';
    showToast('Logged out successfully', 'success');
    socket.disconnect();
    socket.connect();
});

// Socket Events
socket.on('loginSuccess', (data) => {
    currentUser = data.email;
    const name = data.email.split('@')[0];
    const capitalizedName = name.charAt(0).toUpperCase() + name.slice(1);

    userEmailSpan.textContent = data.email;
    userAvatar.textContent = name.charAt(0).toUpperCase();
    userName.textContent = capitalizedName;

    loginScreen.classList.add('hidden');
    dashboard.classList.remove('hidden');

    renderStockOptions(data.supportedStocks);
    renderPortfolio();
    updateStats();
    showToast(`Welcome back, ${capitalizedName}!`, 'success');
});

socket.on('subscriptionSuccess', (data) => {
    subscribedStocks.add(data.symbol);
    priceHistory[data.symbol] = [];
    renderStockOptions(Object.keys(companyNames));
    renderPortfolio();
    updateStats();
    showToast(`Subscribed to ${data.symbol}`, 'success');
});

socket.on('unsubscribeSuccess', (data) => {
    subscribedStocks.delete(data.symbol);
    delete stockData[data.symbol];
    delete priceHistory[data.symbol];
    renderStockOptions(Object.keys(companyNames));
    renderPortfolio();
    updateStats();
    showToast(`Unsubscribed from ${data.symbol}`, 'info');
});

socket.on('stockUpdate', (data) => {
    stockData[data.symbol] = data;

    if (document.querySelector(`.stock-card[data-symbol="${data.symbol}"]`)) {
        updateStockCard(data.symbol, data);
    } else {
        renderPortfolio();
    }

    updateStats();
});

socket.on('error', (data) => {
    showToast(data.message, 'error');
});

socket.on('connect', () => {
    console.log('Connected to server');
});

socket.on('disconnect', () => {
    console.log('Disconnected');
    showToast('Connection lost. Reconnecting...', 'error');
});

socket.on('reconnect', () => {
    showToast('Reconnected!', 'success');
    if (currentUser) {
        socket.emit('login', currentUser);
    }
});

// Close sidebar when clicking outside on mobile
document.addEventListener('click', (e) => {
    if (window.innerWidth <= 992) {
        if (!sidebar?.contains(e.target) && !menuToggle?.contains(e.target)) {
            sidebar?.classList.remove('open');
        }
    }
});
