const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '..', '.env') }); 

const express = require('express');
const app = express();
const flash = require('connect-flash');

const DATABASE_URI = process.env.MONGODB_URI;
const PORT = process.env.PORT || 3000;
const SESSION_SECRET = process.env.SESSION_SECRET || 'fallback_session_key'; 
const JWT_SECRET_CHECK = process.env.JWT_SECRET; 

// Part 2: MONGOOSE(DATABASE)
// Import mongoose library
const mongoose = require('mongoose')
// case 1: connect to the database
mongoose.connect(DATABASE_URI) // Sẽ dùng biến DATABASE_URI đã được tải
.then(() => console.log('Connected to the database successfully'))
// case 2: connect Fail
.catch((error) => console.error('Database connection error:', error));

// Part 3: PASER (INPUT - GET THE INPUT FORM CLIENT'S REQUEST)
app.use(express.json()); 

// PART 4: CORES (VERY IMPORTANT - WITHOUT CORS, FRONTEND CANNOT CALL API)
// import cors library
const cors = require('cors');
// option 2: enable cors for specific client (private longer code but more secured)
const corsOptions = {
    origin: ['http://localhost:5173', 'http://localhost:8080'],
    credentials: true,
};
app.use(cors(corsOptions));
// Thư viện quản lý Session
const session = require('express-session');
// Thư viện xác thực
const passport = require('passport');

// 1. Cấu hình Session Middleware
app.use(session({
    secret: SESSION_SECRET, 
    resave: false, 
    saveUninitialized: false, 
    cookie: { 
        secure: false, 
        httpOnly: true, 
        maxAge: 1000 * 60 * 60 * 24 
    }
}));

// 2. Khởi tạo Passport
app.use(passport.initialize());
// 3. Cho phép Passport sử dụng Session
app.use(passport.session()); 

app.use(flash());


// 4. Import và cấu hình Passport Strategy
require('./config/passport')(passport); 
// import router
const vocabRoute = require('./api/routes/vocabRoute');
// import Auth Router
const authRoute = require('./api/routes/authRoute'); 

vocabRoute(app);
authRoute(app); 

// PART 6: START SEVER
// Listen to part to start the server
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
    
    // --- KIỂM TRA DEBUG CẤU HÌNH ---
    if (!JWT_SECRET_CHECK) {
        console.error("LỖI CẤU HÌNH CUỐI CÙNG: JWT_SECRET bị thiếu. Hãy kiểm tra lại file .env ở thư mục gốc.");
    } else {
        console.log(`Kiểm tra JWT_SECRET: ĐÃ TẢI THÀNH CÔNG. (Chiều dài: ${JWT_SECRET_CHECK.length})`);
    }
});