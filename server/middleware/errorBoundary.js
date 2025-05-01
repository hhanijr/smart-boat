export const errorBoundary = (err, req, res, next) => {
  console.error('Error caught by boundary:', err);
  
  // Default error response
  const errorResponse = {
    status: 'error',
    message: 'Something went wrong. Please try again later.',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  };

  // Send appropriate status code
  res.status(err.status || 500).json(errorResponse);
};