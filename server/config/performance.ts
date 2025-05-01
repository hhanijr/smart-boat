export const PERFORMANCE_CONFIG = {
  compression: {
    level: 6,
    threshold: 1024, // Only compress responses larger than 1KB
    filter: (req: any, res: any) => {
      if (req.headers['x-no-compression']) {
        return false;
      }
      return true;
    },
  },
  cache: {
    static: {
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      etag: true,
      lastModified: true,
    },
    dynamic: {
      maxAge: 60 * 60 * 1000, // 1 hour
      etag: true,
      lastModified: true,
    },
  },
  socket: {
    pingTimeout: 60000,
    pingInterval: 25000,
    upgradeTimeout: 30000,
    maxHttpBufferSize: 1e8, // 100MB
  },
  api: {
    timeout: 30000, // 30 seconds
    maxRetries: 3,
    retryDelay: 1000, // 1 second
    rateLimit: {
      windowMs: 15 * 60 * 1000, // 15 minutes
      max: 100, // limit each IP to 100 requests per windowMs
    },
  },
  logging: {
    level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
    format: 'combined',
    options: {
      stream: {
        write: (message: string) => {
          console.log(message.trim());
        },
      },
    },
  },
}; 