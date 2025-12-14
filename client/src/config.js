// API Configuration
const API_CONFIG = {
    // Base URL for API requests
    API_URL: window.location.origin,
    
    // API endpoints
    ENDPOINTS: {
        REGISTER: '/api/register',
        LOGIN: '/api/login'
    },
    
    // Socket.IO configuration
    SOCKET_URL: window.location.origin
};

// Helper function to get full API URL
function getApiUrl(endpoint) {
    return `${API_CONFIG.API_URL}${endpoint}`;
}
