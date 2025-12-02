
const asyncHandler = require('express-async-handler'); 
const UserModel = require('../api/models/userModel'); 

const JWT_SECRET = process.env.JWT_SECRET; 
const jwt = require('jsonwebtoken');
const protect = asyncHandler(async (req, res, next) => {
    let token;

    if (!JWT_SECRET) {
        console.error("Configuration Error: JWT_SECRET is missing in Middleware.");
        return res.status(500).json({ message: "Internal server configuration error: JWT Secret is missing." });
    }

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        try {
            token = req.headers.authorization.split(' ')[1];

            const decoded = jwt.verify(token, JWT_SECRET); 

            const userIdFromToken = decoded.id;

            if (!userIdFromToken) {
                console.error("AUTH ERROR: Decoded token does not contain a valid 'id'.");
                res.status(401);
                throw new Error("Valid token but missing user ID.");
            }
            
            const user = await UserModel.findById(userIdFromToken).select('-password');

            if (!user) {
                return res.status(401).json({
                    message: "Unauthorized: User not found",
                    code: "INVALID_TOKEN"
                });
            }

            req.user = user; 
            req.userId = user._id; 

            next();
        } catch (error) {
            console.error("JWT Verification Error:", error.message); 
            
            return res.status(401).json({
                message: "Unauthorized: Invalid Token",
                details: error.message,
                code: "INVALID_TOKEN_OR_EXPIRED"
            });
        }
    } else if (!token) {
        return res.status(401).json({
            message: "Unauthorized: No token provided",
            code: "NO_TOKEN"
        });
    }
});

module.exports = { protect };