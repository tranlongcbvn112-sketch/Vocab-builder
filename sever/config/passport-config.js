const passport = require('passport');
const LocalStrategy = require('passport-local').Strategy;
const bcrypt = require('bcrypt'); 
const User = require('./../models/userModel'); 

passport.use(
    new LocalStrategy({ 
        usernameField: 'email' 
    }, 
    async (email, password, done) => {
        try {
            const user = await User.findOne({ email }).select('+password'); 

            if (!user) {
                return done(null, false, { message: 'Email not found.' });
            }
            const isMatch = await user.comparePassword(password);

            if (isMatch) {
                return done(null, user); 
            } else {
                return done(null, false, { message: 'Incorrect password.' });
            }

        } catch (err) {
            console.error("Passport Local Strategy Error:", err);
            return done(err); 
        }
    })
);
passport.serializeUser((user, done) => {
    done(null, user.id); 
});

passport.deserializeUser(async (id, done) => {
    try {
        const user = await User.findById(id); 
        done(null, user);
    } catch (err) {
        done(err, null);
    }
});

module.exports = passport;


