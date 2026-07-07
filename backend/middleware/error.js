/**
 * Centralized error handler.
 * Anything thrown / `next(err)` ends here.
 */
const errorHandler = (err, req, res, _next) => {
  // eslint-disable-next-line no-console
  console.error("🔥  API Error:", err.message);
  const status = err.status || err.statusCode || 500;
  res.status(status).json({
    message: err.message || "Internal Server Error",
    ...(process.env.NODE_ENV === "development" && { stack: err.stack }),
  });
};

module.exports = errorHandler;
