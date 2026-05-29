import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import apiRouter from './routes/index.js';
import { errorHandler } from './middlewares/errorHandler.js';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Security Middlewares
app.use(helmet());
app.use(cors({
  origin: '*', // Adjust this for production to match your frontend domain
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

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
