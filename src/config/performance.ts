// Performance configuration
export const PERFORMANCE_CONFIG = {
  // Caching configuration
  cache: {
    // Service Worker cache configuration
    sw: {
      name: 'app-cache-v1',
      urls: [
        '/',
        '/index.html',
        '/static/js/main.chunk.js',
        '/static/css/main.chunk.css',
        '/manifest.json',
        '/favicon.ico'
      ],
      // Cache strategies
      strategies: {
        static: {
          cacheName: 'static-cache-v1',
          expiration: {
            maxEntries: 100,
            maxAgeSeconds: 7 * 24 * 60 * 60 // 7 days
          }
        },
        dynamic: {
          cacheName: 'dynamic-cache-v1',
          expiration: {
            maxEntries: 50,
            maxAgeSeconds: 24 * 60 * 60 // 24 hours
          }
        }
      }
    },
    // Browser cache configuration
    browser: {
      maxAge: 7 * 24 * 60 * 60, // 7 days
      staleWhileRevalidate: 24 * 60 * 60, // 1 day
      // Cache control headers
      headers: {
        'Cache-Control': 'public, max-age=604800, stale-while-revalidate=86400'
      }
    },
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

  // Image optimization
  images: {
    // Lazy loading threshold
    lazyLoadThreshold: 100,
    // Image quality (0-100)
    quality: 80,
    // Supported formats
    formats: ['webp', 'avif', 'jpg', 'png'],
    // Sizes for responsive images
    sizes: [320, 640, 960, 1280, 1920],
    // Placeholder configuration
    placeholder: {
      blur: 20,
      backgroundColor: '#f3f4f6'
    },
    // Optimization settings
    optimization: {
      maxWidth: 1920,
      maxHeight: 1080,
      fit: 'inside',
      position: 'center',
      background: { r: 255, g: 255, b: 255, alpha: 1 }
    }
  },

  // Code splitting
  codeSplitting: {
    // Chunk size threshold (in bytes)
    chunkSizeThreshold: 244 * 1024, // 244KB
    // Preload critical chunks
    preloadCritical: true,
    // Dynamic imports
    dynamicImports: {
      // Components to load dynamically
      components: [
        'BoatMarker',
        'ClinicMarker',
        'ErrorFallback',
        'LoadingOverlay'
      ],
      // Routes to load dynamically
      routes: [
        '/dashboard',
        '/settings',
        '/profile'
      ]
    }
  },

  // API performance
  api: {
    // Request timeout (in milliseconds)
    timeout: 30000, // 30 seconds
    // Maximum number of concurrent requests
    maxConcurrent: 5,
    // Retry configuration
    retry: {
      maxRetries: 3,
      retryDelay: 1000, // 1 second
      retryStatusCodes: [408, 429, 500, 502, 503, 504]
    },
    // Cache configuration
    cache: {
      enabled: true,
      maxAge: 5 * 60 * 1000, // 5 minutes
      excludePaths: ['/auth', '/health'],
      strategies: {
        networkFirst: ['/api/boat/status'],
        cacheFirst: ['/api/static'],
        staleWhileRevalidate: ['/api/clinics'],
      }
    },
    rateLimit: {
      windowMs: 15 * 60 * 1000, // 15 minutes
      max: 100, // limit each IP to 100 requests per windowMs
    },
  },

  // Animation performance
  animation: {
    // Use hardware acceleration
    useHardwareAcceleration: true,
    // Reduce motion if user prefers
    respectReducedMotion: true,
    // Animation duration (in milliseconds)
    duration: {
      short: 150,
      medium: 300,
      long: 500
    },
    // Animation easing
    easing: {
      default: 'cubic-bezier(0.4, 0, 0.2, 1)',
      in: 'cubic-bezier(0.4, 0, 1, 1)',
      out: 'cubic-bezier(0, 0, 0.2, 1)',
      inOut: 'cubic-bezier(0.4, 0, 0.2, 1)'
    }
  },

  compression: {
    level: 6,
    threshold: 1024, // Only compress responses larger than 1KB
    filter: (req: any) => {
      if (req.headers['x-no-compression']) {
        return false;
      }
      return true;
    },
  },

  socket: {
    pingTimeout: 60000,
    pingInterval: 25000,
    upgradeTimeout: 30000,
    maxHttpBufferSize: 1e8, // 100MB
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

// Helper functions
export const performanceHelpers = {
  // Check if browser supports WebP
  supportsWebP: async (): Promise<boolean> => {
    const elem = document.createElement('canvas');
    if (elem.getContext && elem.getContext('2d')) {
      return elem.toDataURL('image/webp').indexOf('data:image/webp') === 0;
    }
    return false;
  },

  // Check if browser supports AVIF
  supportsAVIF: async (): Promise<boolean> => {
    const elem = document.createElement('img');
    elem.src = 'data:image/avif;base64,AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUIAAADybWV0YQAAAAAAAAAoaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAGxpYmF2aWYAAAAADnBpdG0AAAAAAAEAAAAeaWxvYwAAAABEAAABAAEAAAABAAABGgAAAB0AAAAoaWluZgAAAAAAAQAAABppbmZlAgAAAAABAABhdjAxQ29sb3IAAAAAamlwcnAAAABLaXBjbwAAABRpc3BlAAAAAAAAAAIAAAACAAAAEHBpeGkAAAAAAwgICAAAAAxhdjFDgQ0MAAAAABNjb2xybmNseAACAAIAAYAAAAAXaXBtYQAAAAAAAAABAAEEAQKDBAAAACVtZGF0EgAKCBgANogQEAwgMg8f8D///8WfhwB8+ErK42A=';
    return new Promise(resolve => {
      elem.onload = () => resolve(true);
      elem.onerror = () => resolve(false);
    });
  },

  // Get optimal image format
  getOptimalImageFormat: async (): Promise<string> => {
    if (await performanceHelpers.supportsAVIF()) return 'avif';
    if (await performanceHelpers.supportsWebP()) return 'webp';
    return 'jpg';
  },

  // Get optimal image size
  getOptimalImageSize: (width: number): number => {
    const { sizes } = PERFORMANCE_CONFIG.images;
    return sizes.reduce((prev, curr) => {
      return Math.abs(curr - width) < Math.abs(prev - width) ? curr : prev;
    });
  },

  // Check if user prefers reduced motion
  prefersReducedMotion: (): boolean => {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  },

  // Get animation duration based on user preferences
  getAnimationDuration: (type: 'short' | 'medium' | 'long'): number => {
    if (performanceHelpers.prefersReducedMotion()) {
      return 0;
    }
    return PERFORMANCE_CONFIG.animation.duration[type];
  }
};

export default PERFORMANCE_CONFIG; 