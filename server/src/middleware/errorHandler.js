function errorHandler(err, req, res, next) {
  const statusCode =
    res.statusCode && res.statusCode !== 200
      ? res.statusCode
      : err.statusCode || 500;

  console.error("API ERROR:", {
    message: err.message,
    path: req.originalUrl,
    method: req.method,
  });

  res.status(statusCode).json({
    success: false,
    message:
      statusCode === 500
        ? "Something went wrong on the server."
        : err.message,
  });
}

module.exports = errorHandler;
