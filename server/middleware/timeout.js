const DEFAULT_TIMEOUT = 30; // 30 seconds
const LONG_OPERATION_TIMEOUT = 300; // 5 minutes

const longOperationPaths = [
  { path: '/files/upload', timeout: LONG_OPERATION_TIMEOUT },
  { path: '/live-stream', timeout: LONG_OPERATION_TIMEOUT },
  { path: '/boat/status', timeout: 60 }, // 1 minute
  { path: '/stats/range', timeout: 60 }
];

export const timeout = (defaultSeconds = DEFAULT_TIMEOUT) => {
  return (req, res, next) => {
    // Get custom timeout for specific paths
    const customTimeout = longOperationPaths.find(op => req.path.startsWith(op.path));
    const timeoutSeconds = customTimeout ? customTimeout.timeout : defaultSeconds;

    // Skip timeout for specific methods
    if (req.method === 'OPTIONS') {
      return next();
    }

    let isTimeout = false;
    const timeoutId = setTimeout(() => {
      isTimeout = true;
      res.status(408).json({
        message: 'Request timeout',
        error: `Request took longer than ${timeoutSeconds} seconds`,
        path: req.path,
        method: req.method
      });
    }, timeoutSeconds * 1000);

    // Store original end function
    const oldEnd = res.end;
    
    // Override end function
    res.end = function(...args) {
      // Clear timeout if response is being sent
      if (!isTimeout) {
        clearTimeout(timeoutId);
        // Call original end function
        oldEnd.apply(res, args);
      }
    };

    // Handle errors
    res.on('error', (err) => {
      clearTimeout(timeoutId);
      next(err);
    });

    // Add timeout info to request for logging
    req.timeout = timeoutSeconds;
    
    next();
  };
}; 