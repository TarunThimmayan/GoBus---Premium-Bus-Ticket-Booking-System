import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDB } from './config/db.js';

// Route imports
import authRouter from './routes/auth.js';
import busesRouter from './routes/buses.js';
import bookingsRouter from './routes/bookings.js';
import adminRouter from './routes/admin.js';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Request logger for standard human-made feel
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} request to: ${req.url}`);
  next();
});

// API Routes
app.use('/api/auth', authRouter);
app.use('/api/buses', busesRouter);
app.use('/api/bookings', bookingsRouter);
app.use('/api/admin', adminRouter);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'healthy', timestamp: new Date().toISOString() });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Unhandled Error:', err.stack);
  res.status(500).json({ message: 'Something went wrong on the server!' });
});

// Start Server after DB initialization
async function startServer() {
  console.log('Connecting to MySQL...');
  await connectDB();
  
  app.listen(PORT, () => {
    console.log(`===================================================`);
    console.log(`Bus Ticket Booking System server is running on http://localhost:${PORT}`);
    console.log(`===================================================`);
  });
}

startServer();
