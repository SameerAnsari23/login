// This is a centralized error handler
const errorHandler = (err, req, res, next) => {
  console.error(err.stack); // Log the error for debugging

  // Don't send stack traces to the client in production
  const statusCode = err.statusCode || 500;
  const message =
    process.env.NODE_ENV === 'production' && statusCode === 500
      ? 'Internal Server Error'
      : err.message;

  res.status(statusCode).json({
    error: message,
  });
};

module.exports = errorHandler;