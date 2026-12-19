// Runs when no route matches the URL
const notFound = (req, res, next) => {
  res.status(404);
  next(new Error(`Route not found: ${req.originalUrl}`));
};

// Central error handler: every error in the app ends up here
const errorHandler = (err, req, res, next) => {
  // Use the status we set earlier, or 500 (server error) by default
  let statusCode = res.statusCode && res.statusCode !== 200 ? res.statusCode : 500;
  let message = err.message;

  // Mongoose validation failed (e.g. a required field is missing)
  if (err.name === "ValidationError") {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((e) => e.message)
      .join(", ");
  }

  // MongoDB "duplicate key" error (e.g. same email twice)
  if (err.code === 11000) {
    statusCode = 409;
    message =
      err.keyPattern && err.keyPattern.email
        ? "Email is already registered"
        : "This record already exists";
  }

  // An id that is not a valid MongoDB id
  if (err.name === "CastError") {
    statusCode = 400;
    message = "Invalid id";
  }

  res.status(statusCode).json({ message });
};

module.exports = { notFound, errorHandler };