const User = require('../models/userModel');
const jwt = require('jsonwebtoken');

// Read directly from process.env after being loaded
const JWT_SECRET = process.env.JWT_SECRET; 


// Register Controller
exports.register = async (req, res) => {
    try {
        const newUser = new User(req.body); 	
        await newUser.save(); 	 	 	 	 	

        const userResponse = newUser.toObject();
        delete userResponse.password;

        res.status(201).json({ 
            message: 'Registration successful. Please log in.', 	 	 	 	        
            user: userResponse
        });

    } catch (err) {
        if (err.code === 11000) { 
            let field = 'Email';
            if (err.message.includes('username')) {
                field = 'Username';
            }
            return res.status(409).json({ message: `${field} already exists.` });
        }
        
        if (err.name === 'ValidationError') {
            return res.status(400).json({ message: err.message });
        }

        res.status(500).json({
            message: 'Internal server error',
            error: err.message
        });
    }
};

// Successful Login (Called after Passport authentication)
exports.loginSuccess = (req, res) => {
    const user = req.user.toObject();
    delete user.password;

    // IMPORTANT SECURITY CHECK
    if (!JWT_SECRET) {
        console.error("Configuration Error: JWT_SECRET is missing for token signing.");
        return res.status(500).json({ message: "Internal server configuration error." });
    }

    // Sign JWT Token
    const token = jwt.sign(
        { id: user._id }, 
        JWT_SECRET, 		 	
        { expiresIn: '1d' }
    );
    // ----------------------

    res.status(200).json({
        message: 'Login successful.',
        user: user,
        token: token, 
        userId: user._id
    });
};

// Login Failure
exports.loginFailure = (req, res) => {
    const message = req.session.messages ? req.session.messages[0] : 'Invalid Email or Password.';
    req.session.messages = []; 
    res.status(401).json({ message: message });
}

// Logout
exports.logout = (req, res, next) => {
    req.logout((err) => {
        if (err) { return next(err); }
        res.status(200).json({ message: 'Logout successful' });
    });
};