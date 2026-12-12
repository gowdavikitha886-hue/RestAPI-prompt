/**
 * Centralized Error Handler Middleware
 *
 * Catches errors passed with next(err) or thrown in routes/controllers
 * and returns a consistent JSON error response.
 */

function errorHandler(err, req, res, next) {
  console.error('Error:', err.message);

  // Handle invalid JSON body errors from express.json().
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      success: false,
      message: 'Invalid JSON format in request body.'
    });
  }

  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal server error.';

  return res.status(statusCode).json({
    success: false,
    message
  });
}

module.exports = errorHandler;
