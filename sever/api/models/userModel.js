const mongoose = require('mongoose');
const bcrypt = require('bcrypt'); 

const UserSchema = new mongoose.Schema({
    username: {
        type: String,
        required: true, 
        unique: true,
        trim: true,
        minlength: [3, 'Username must be at least 3 characters'],
    },
    email: {
        type: String,
        required: true,
        unique: true, 
        trim: true,
        lowercase: true,
    },
    password: {
        type: String,
        required: true,
        minlength: [6, 'Password must be at least 6 characters'],
        maxlength: [20, 'Password cannot exceed 20 characters'],
        select: false, 
    },
    createdAt: {
        type: Date,
        default: Date.now,
    }
});

UserSchema.pre('save', async function (next) {
    const user = this;
    
    if (!user.isModified('password')) return next();

    try {
        const salt = await bcrypt.genSalt(10); 
        const hash = await bcrypt.hash(user.password, salt);
        user.password = hash;
        
        next(); 
    } catch (err) {
        next(err); 
    }
});

UserSchema.methods.comparePassword = async function (candidatePassword) {
    if (!this.password) {
        console.warn("Error: Attempted to compare password when password field was not selected from DB.");
        return false;
    }
    
    try {
        return await bcrypt.compare(candidatePassword, this.password);
    } catch (error) {
        throw error;
    }
};


const User = mongoose.model('User', UserSchema);

module.exports = User;