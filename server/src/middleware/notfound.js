function notFound(req, res, next) {
  res.status(404);

  next({
    message: `Route not found: ${req.originalUrl}`,
    statusCode: 404,
  });
}

module.exports = notFound;
