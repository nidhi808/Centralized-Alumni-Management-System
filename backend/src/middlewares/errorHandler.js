/**
 * Centralized Graceful Error Handler
 */
export const errorHandler = (err, req, res, next) => {
  console.error('[Server Error]', err.stack || err.message);

  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  res.status(statusCode).json({
    error: err.name || 'ServerError',
    message,
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
  });
};
