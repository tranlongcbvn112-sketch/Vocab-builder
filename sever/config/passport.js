const LocalStrategy = require('passport-local').Strategy;
const User = require('../api/models/userModel');
const mongoose = require('mongoose');

module.exports = function(passport) {
    passport.use(new LocalStrategy({usernameField: 'email'},
        async (email, password, done) => {
            try {
                const user = await User.findOne({ email }).select('+password');

                if (!user) {
                    return done(null, false, { message: 'Incorrect email.' });
                }
                const isMatch = await user.comparePassword(password);
                if (isMatch) {
                    return done(null, user);
                } else {
                    return done(null, false, { message: 'Incorrect password.' });
                }
            } catch (err) {
                return done(err);
            }
        }
    ));
    passport.serializeUser((user, done) => {
        done(null, user.id);
    });
    passport.deserializeUser(async (id, done) => {
        try{
            const user = await User.findById(id).select('-password');
            done(null, user);

        } catch(err) {
            done(err, null);
        }
    });
};
