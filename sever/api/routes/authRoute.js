const authController = require('../controllers/authController');
const passport = require('passport');
module.exports = (app) => {
    app.route('/api/auth/register')
        .post(authController.register);

    app.route('/api/auth/login')
        .post(passport.authenticate('local', {
            failureRedirect: '/api/auth/failure',
            failureFlash: true 
        }), authController.loginSuccess); 
    app.route('/api/auth/failure')
        .get(authController.loginFailure);
    app.route('/api/auth/logout')
        .get(authController.logout); 
    app.route('/api/auth/check')
        .get((req, res) => {
            if (req.isAuthenticated() && req.user) {
               
                const user = req.user.toObject(); 
                delete user.password; 

                res.status(200).json({ isAuthenticated: true, user: user });
            } else {
                res.status(401).json({ isAuthenticated: false, user: null, message: 'Chưa đăng nhập' });
            }
        });
};