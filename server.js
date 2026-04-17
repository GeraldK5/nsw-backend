const express = require('express');
const path = require('path');
const cors = require('cors');
const app = express();

const allowedOrigins = [
    'https://nsw.sti.go.ug',
    'http://localhost:3000',
];

app.use(cors({
    origin: (origin, callback) => {
        // Allow requests with no origin (e.g. mobile apps, curl, Postman)
        if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true);
        } else {
            callback(new Error(`CORS policy: origin '${origin}' is not allowed`));
        }
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
}));

app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads'))); // change to this on deployment on c-panel ->  express.static('/home/your-cpanel-username/public_html/uploads')

app.use('/api/users', require('./routes/userRoutes/userRoutes'));
app.use('/api/blogs', require('./routes/blogRoutes/blogRoutes'));

const PORT = process.env.PORT || 3002;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));