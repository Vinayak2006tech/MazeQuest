const express = require('express');
const dotenv = require('dotenv');
const helmet = require('helmet');
const cors = require('cors');

const connectDB = require('./config/db');
const seedAdmin = require('./utils/seedAdmin');
const authRoutes = require('./routes/authRoutes');
const adminRoutes = require('./routes/adminRoutes');
const errorHandler = require('./middleware/errorHandler');

// 1. Load environment variables from .env
dotenv.config();

// 2. Ensure critical environment variables are present before starting
if (!process.env.MONGO_URI) {
  console.error('Fatal Error: MONGO_URI is missing in .env');
  process.exit(1);
}
if (!process.env.JWT_SECRET) {
  console.error('Fatal Error: JWT_SECRET is missing in .env');
  process.exit(1);
}

const app = express();
const PORT = process.env.PORT || 5001;

// 3. Security & parsing middleware
app.use(helmet());

// Allow CLIENT_URL (without trailing slash), Vercel deployment, plus local Vite dev ports
const clientUrl = (process.env.CLIENT_URL || '').replace(/\/+$/, '');
const allowedOrigins = [
  clientUrl,
  'https://maze-quest-ten.vercel.app',
  'http://localhost:5173',
  'http://localhost:5174',
  'http://localhost:5175',
  'http://127.0.0.1:5173',
  'http://127.0.0.1:5174',
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like curl/Postman) or matching allowedOrigins
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error('Not allowed by CORS'));
    },
    credentials: true,
  })
);
app.use(express.json({ limit: '10kb' })); // Limit JSON body size to 10kb

// 4. Health check route
app.get('/', (req, res) => {
  res.status(200).json({ message: 'MazeQuest API is running' });
});

// 5. API routes
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);

// 6. 404 handler for unknown routes
app.use((req, res) => {
  res.status(404).json({ error: `Route not found: ${req.originalUrl}` });
});

// 7. Central JSON error handler
app.use(errorHandler);

// 8. Connect to MongoDB, seed default admin, and start server
const startServer = async () => {
  await connectDB();
  await seedAdmin();

  app.listen(PORT, () => {
    console.log(`MazeQuest server running on port ${PORT}`);
  });
};

startServer();
