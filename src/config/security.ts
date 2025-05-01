// Security configuration
export const SECURITY_CONFIG = {
  // Token configuration
  token: {
    storageKey: 'authToken',
    refreshKey: 'refreshToken',
    expiryKey: 'tokenExpiry',
    // Token expiry time in milliseconds (1 hour)
    expiryTime: 60 * 60 * 1000,
    // Refresh token expiry time in milliseconds (7 days)
    refreshExpiryTime: 7 * 24 * 60 * 60 * 1000
  },

  // Password configuration
  password: {
    minLength: 8,
    requireUppercase: true,
    requireLowercase: true,
    requireNumbers: true,
    requireSpecialChars: true,
    // Maximum password age in days
    maxAge: 90
  },

  // Rate limiting
  rateLimit: {
    maxRequests: 100,
    windowMs: 15 * 60 * 1000, // 15 minutes
    // Block duration in milliseconds (1 hour)
    blockDuration: 60 * 60 * 1000
  },

  // CORS configuration
  cors: {
    allowedOrigins: [
      'http://localhost:3000',
      'http://localhost:5000',
      process.env.VITE_FRONTEND_URL
    ].filter(Boolean),
    allowedMethods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization', 'x-auth-token'],
    exposedHeaders: ['x-auth-token'],
    credentials: true,
    maxAge: 86400 // 24 hours
  },

  // Session configuration
  session: {
    secret: process.env.SESSION_SECRET || 'your-secret-key',
    cookie: {
      secure: process.env.NODE_ENV === 'production',
      httpOnly: true,
      sameSite: 'strict',
      maxAge: 24 * 60 * 60 * 1000 // 24 hours
    }
  },

  // API security
  api: {
    // Headers that should be stripped from requests
    stripHeaders: [
      'x-powered-by',
      'server',
      'x-aspnet-version',
      'x-aspnetmvc-version'
    ],
    // Headers that should be added to responses
    securityHeaders: {
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'X-XSS-Protection': '1; mode=block',
      'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
      'Content-Security-Policy': "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self' data:; connect-src 'self' https: wss:;",
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'Permissions-Policy': 'camera=(), microphone=(), geolocation=()'
    }
  }
};

// Helper functions
export const securityHelpers = {
  // Validate password strength
  validatePassword: (password: string): boolean => {
    const { minLength, requireUppercase, requireLowercase, requireNumbers, requireSpecialChars } = SECURITY_CONFIG.password;
    
    if (password.length < minLength) return false;
    if (requireUppercase && !/[A-Z]/.test(password)) return false;
    if (requireLowercase && !/[a-z]/.test(password)) return false;
    if (requireNumbers && !/\d/.test(password)) return false;
    if (requireSpecialChars && !/[!@#$%^&*(),.?":{}|<>]/.test(password)) return false;
    
    return true;
  },

  // Check if token is expired
  isTokenExpired: (): boolean => {
    const expiryTime = localStorage.getItem(SECURITY_CONFIG.token.expiryKey);
    if (!expiryTime) return true;
    
    return Date.now() > parseInt(expiryTime);
  },

  // Check if refresh token is expired
  isRefreshTokenExpired: (): boolean => {
    const refreshExpiryTime = localStorage.getItem(SECURITY_CONFIG.token.refreshKey + '_expiry');
    if (!refreshExpiryTime) return true;
    
    return Date.now() > parseInt(refreshExpiryTime);
  },

  // Clear all security-related data
  clearSecurityData: (): void => {
    localStorage.removeItem(SECURITY_CONFIG.token.storageKey);
    localStorage.removeItem(SECURITY_CONFIG.token.refreshKey);
    localStorage.removeItem(SECURITY_CONFIG.token.expiryKey);
    localStorage.removeItem(SECURITY_CONFIG.token.refreshKey + '_expiry');
  },

  // Set token with expiry
  setToken: (token: string, refreshToken: string): void => {
    const expiryTime = Date.now() + SECURITY_CONFIG.token.expiryTime;
    const refreshExpiryTime = Date.now() + SECURITY_CONFIG.token.refreshExpiryTime;
    
    localStorage.setItem(SECURITY_CONFIG.token.storageKey, token);
    localStorage.setItem(SECURITY_CONFIG.token.refreshKey, refreshToken);
    localStorage.setItem(SECURITY_CONFIG.token.expiryKey, expiryTime.toString());
    localStorage.setItem(SECURITY_CONFIG.token.refreshKey + '_expiry', refreshExpiryTime.toString());
  }
};

export default SECURITY_CONFIG; 