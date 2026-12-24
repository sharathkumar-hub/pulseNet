import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDB } from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import emergencyRoutes from './routes/emergencyRoutes.js';
import hospitalRoutes from './routes/hospitalRoutes.js';
import bloodBankRoutes from './routes/bloodBankRoutes.js';
import pharmacyRoutes from './routes/pharmacyRoutes.js';
import donorRoutes from './routes/donorRoutes.js';
import identityRoutes from './routes/identityRoutes.js';
import bloodOrderRoutes from './routes/bloodOrderRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import paymentRoutes from './routes/paymentRoutes.js';
import realtimeRoutes from './routes/realtimeRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import { seedInitialDatabaseIfEmpty } from './seed/seedDatabase.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
const rawAllowedOrigins = (process.env.CLIENT_ORIGIN || '')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

const defaultAllowedOrigins = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:5174',
  'http://127.0.0.1:5174',
  'http://localhost:3000',
  'http://127.0.0.1:3000',
];

const allowedOriginsSet = new Set([...rawAllowedOrigins, ...defaultAllowedOrigins]);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps, curl, Postman, server-to-server)
      if (!origin) return callback(null, true);

      // Allow any localhost / 127.0.0.1 port in development
      const isLocalhost = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
      if (isLocalhost || allowedOriginsSet.has(origin)) {
        return callback(null, true);
      }
      return callback(null, false);
    },
    credentials: true,
  })
);

// Capture raw body for cryptographic webhook signature verification (Razorpay)
app.use(
  express.json({
    verify: (req: any, _res, buf) => {
      req.rawBody = buf.toString();
    },
  })
);

// Request logger for API calls
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    if (req.originalUrl.startsWith('/api') && !req.originalUrl.includes('/realtime/stream')) {
      console.log(`[PulseNet API] ${req.method} ${req.originalUrl} -> ${res.statusCode} (${duration}ms)`);
    }
  });
  next();
});

// API Routes Mount
app.use('/api/auth', authRoutes);
app.use('/api/emergency', emergencyRoutes);
app.use('/api/hospitals', hospitalRoutes);
app.use('/api/blood-banks', bloodBankRoutes);
app.use('/api/pharmacies', pharmacyRoutes);
app.use('/api/medicines', pharmacyRoutes);
app.use('/api/donors', donorRoutes);
app.use('/api/identity', identityRoutes);
app.use('/api/blood-orders', bloodOrderRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/realtime', realtimeRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/admin', adminRoutes);

// Health Check Endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'online',
    system: 'PulseNet Emergency Healthcare Backend',
    timestamp: new Date().toISOString(),
  });
});

// Error handling fallback
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('[PulseNet Server Error]:', err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
  });
});

// Start Server & Connect Database
async function start() {
  try {
    await connectDB();
    
    // Automatically seed initial data if collections are empty (guarantees out-of-the-box working evaluation)
    await seedInitialDatabaseIfEmpty();

    app.listen(PORT, () => {
      console.log(`[PulseNet Server] REST API listening on http://localhost:${PORT}`);
      console.log(`[PulseNet Server] Health check available at http://localhost:${PORT}/api/health`);
    });
  } catch (err) {
    console.error('[PulseNet Server] Failed to start backend:', err);
    process.exit(1);
  }
}

start();
