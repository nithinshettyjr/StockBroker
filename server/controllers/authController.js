const UserModel = require('../models/user');
const { hashPassword, verifyPassword } = require('../utils/auth');

// Register a new user
async function register(req, res) {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ error: 'Email and password are required' });
        }

        if (password.length < 6) {
            return res.status(400).json({ error: 'Password must be at least 6 characters' });
        }

        // Check if user already exists
        if (UserModel.exists(email)) {
            return res.status(400).json({ error: 'Email already registered' });
        }

        // Hash and store password
        const hashedPassword = hashPassword(password);
        const user = UserModel.create(email, hashedPassword);

        console.log(`User registered: ${email}`);
        res.status(201).json({
            success: true,
            message: 'Registration successful'
        });
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ error: 'Server error during registration' });
    }
}

// Login user
async function login(req, res) {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ error: 'Email and password are required' });
        }

        // Find user
        const user = UserModel.findByEmail(email);
        if (!user) {
            return res.status(401).json({ error: 'Invalid email or password' });
        }

        // Verify password
        if (!verifyPassword(password, user.password)) {
            return res.status(401).json({ error: 'Invalid email or password' });
        }

        console.log(`User logged in: ${email}`);
        res.json({
            success: true,
            email: user.email,
            message: 'Login successful'
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'Server error during login' });
    }
}

module.exports = {
    register,
    login
};
