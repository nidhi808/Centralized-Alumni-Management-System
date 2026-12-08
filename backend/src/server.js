import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import apiRouter from './routes/index.js';
import { errorHandler } from './middlewares/errorHandler.js';
import { generalLimiter } from './middlewares/rateLimiter.js';

const app = express();
const PORT = process.env.PORT || 5000;
const isProduction = process.env.NODE_ENV === 'production';

// Trust first reverse proxy hop (Render / Railway / Cloud Run / Nginx) for accurate rate-limit client IP
app.set('trust proxy', 1);

const productionOrigins = [
  process.env.CLIENT_URL,
  'https://alumniconnexie.web.app',
  'https://alumni-management-system-xie.firebaseapp.com',
  'https://alumniconnect-55eb6.web.app',
  'https://alumniconnect-55eb6.firebaseapp.com',
].filter(Boolean);

const devOrigins = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:4173',
  'http://localhost:3000',
  'http://localhost:5000',
];

const allowedOrigins = isProduction
  ? productionOrigins
  : [...productionOrigins, ...devOrigins];

// Security Middlewares
app.use(helmet());
app.use(cors({
  origin: (origin, callback) => {
    // Allow non-browser / server-to-server requests (no Origin header) or strictly whitelisted browser origins
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error(`CORS policy violation: Access denied for origin ${origin}`));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// Global Rate Limiter for general API traffic
app.use('/api', generalLimiter);

// Request parsing & Logging
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));
app.use(morgan(isProduction ? 'combined' : 'dev'));

// Main API Mount
app.use('/api', apiRouter);

// Fallback Route for Undefined Endpoints
app.use((req, res) => {
  res.status(404).json({
    error: 'NotFound',
    message: `Cannot find requested route ${req.method} ${req.url}`,
  });
});

// Centralized Graceful Error Handler
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`=============================================`);
  console.log(`🚀 AlumniConneXIE Backend Running!`);
  console.log(`📡 Port: ${PORT}`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🛡️ Allowed CORS Origins: ${allowedOrigins.join(', ')}`);
  console.log(`=============================================`);
});

export default app;
