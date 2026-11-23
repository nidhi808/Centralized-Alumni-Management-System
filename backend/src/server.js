import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import apiRouter from './routes/index.js';
import { errorHandler } from './middlewares/errorHandler.js';
import { generalLimiter } from './middlewares/rateLimiter.js';

const app = express();
const PORT = process.env.PORT || 5000; // Live reload

// Allowed Origins Whitelist (Fixing Wildcard CORS)
const allowedOrigins = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:3000',
  'http://localhost:5000',
  process.env.CLIENT_URL,
  'https://alumniconnexie.web.app',
  'https://alumni-management-system-xie.firebaseapp.com',
  'https://alumniconnect-55eb6.web.app',
  'https://alumniconnect-55eb6.firebaseapp.com'
].filter(Boolean);

// Security Middlewares
app.use(helmet());
app.use(cors({
  origin: (origin, callback) => {
    // Allow non-browser requests (e.g., Postman, curl, server-to-server) or matched origins
    if (!origin || allowedOrigins.includes(origin) || process.env.NODE_ENV !== 'production') {
      callback(null, true);
    } else {
      callback(new Error(`CORS policy violation: Access denied for origin ${origin}`));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Global Rate Limiter for general API traffic
app.use('/api', generalLimiter);

// Request parsing & Logging
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));

// Main API Mount
app.use('/api', apiRouter);

// Fallback Route for Undefined Enpoints
app.use((req, res, next) => {
  res.status(404).json({
    error: 'NotFound',
    message: `Cannot find requested route ${req.method} ${req.url}`
  });
});

// Centralized Graceful Error Handler
app.use(errorHandler);

// Listen on Port
app.listen(PORT, () => {
  console.log(`=============================================`);
  console.log(`🚀 AlumniConneXIE Backend Running!`);
  console.log(`📡 Port: ${PORT}`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`=============================================`);
});

export default app;
