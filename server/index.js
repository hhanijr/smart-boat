import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import { rateLimit } from 'express-rate-limit';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { exec } from 'child_process';
import { promisify } from 'util';
import connectDB from './config/database.js';
import config from './config/default.js';
import { securityMiddleware } from './middleware/security.js';
import authRoutes from './routes/auth.js';
import boatRoutes from './routes/boat.js';
import statsRoutes from './routes/stats.js';
import clinicsRoutes from './routes/clinics.js';
import donationsRoutes from './routes/donations.js';
import volunteersRoutes from './routes/volunteers.js';
import liveStreamRoutes from './routes/liveStream.js';
import filesRoutes from './routes/files.js';
import healthRoutes from './routes/health.js';
import { errorHandler } from './middleware/errorHandler.js';
import { errorBoundary } from './middleware/errorBoundary.js';
import initializeSocket from './socket/index.js';
import { timeout } from './middleware/timeout.js';
import { healthCheck } from './middleware/healthCheck.js';

dotenv.config();

const execAsync = promisify(exec);
const PORT = config.port;
console.log('Config loaded, port:', PORT); // Debug log

// Function to check if port is in use
const isPortInUse = async (port) => {
  try {
    const { stdout } = await execAsync(`netstat -ano | findstr :${port}`);
    return stdout.length > 0;
  } catch (error) {
    return false;
  }
};

// Function to kill process using a port
const killPort = async (port) => {
  try {
    const { stdout } = await execAsync(`netstat -ano | findstr :${port}`);
    const lines = stdout.split('\n');
    const pids = new Set();
    
    for (const line of lines) {
      if (line.includes(`:${port}`)) {
        const pid = line.split(/\s+/).pop().trim();
        if (pid && pid !== process.pid.toString()) {
          pids.add(pid);
        }
      }
    }

    for (const pid of pids) {
      try {
        await execAsync(`taskkill /F /PID ${pid}`);
        console.log(`Killed process ${pid} using port ${port}`);
      } catch (err) {
        console.error(`Failed to kill process ${pid}:`, err);
      }
    }
    
    return true;
  } catch (error) {
    console.error(`Failed to kill port ${port}:`, error);
    return false;
  }
};

// Connect to MongoDB and start server
(async () => {
  try {
    // Connect to MongoDB with retry logic
    let retryCount = 0;
    const maxRetries = 5;
    const retryDelay = 5000; // 5 seconds

    const connectWithRetry = async () => {
      try {
        await connectDB();
        console.log('MongoDB connected successfully');
      } catch (error) {
        console.error('MongoDB connection error:', error);
        if (retryCount < maxRetries) {
          retryCount++;
          console.log(`Retrying MongoDB connection in ${retryDelay/1000} seconds... (Attempt ${retryCount}/${maxRetries})`);
          setTimeout(connectWithRetry, retryDelay);
        } else {
          console.error('Max retries reached. Could not connect to MongoDB');
          process.exit(1);
        }
      }
    };

    await connectWithRetry();
    
    const app = express();
    const httpServer = createServer(app);

    // CORS configuration
    app.use(cors({
      origin: 'http://localhost:5173',
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'Cache-Control', 'Pragma', 'x-auth-token'],
      exposedHeaders: ['Content-Range', 'X-Content-Range'],
      credentials: true
    }));
    app.use(express.json({ limit: '50mb' }));
    app.use(express.urlencoded({ extended: true, limit: '50mb' }));
    app.use(helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
      crossOriginOpenerPolicy: { policy: 'same-origin-allow-popups' }
    }));
    app.use(compression());
    app.use(morgan('dev'));
    app.use(timeout(30)); // 30 seconds timeout

    // Add headers for image requests
    app.use((req, res, next) => {
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('X-Frame-Options', 'DENY');
      res.setHeader('X-XSS-Protection', '1; mode=block');
      
      // Handle image and media requests
      if (req.path.match(/\.(jpg|jpeg|png|gif|webp|mp4|webm|svg)$/i)) {
        res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
        res.setHeader('Cross-Origin-Embedder-Policy', 'credentialless');
        res.setHeader('Access-Control-Allow-Origin', '*');
        res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
        res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Range');
        res.setHeader('Access-Control-Expose-Headers', 'Content-Range, Accept-Ranges, Content-Length');
        res.setHeader('Cache-Control', 'public, max-age=31536000'); // Cache for 1 year
      }
      next();
    });

    // Rate limiting with in-memory store (for development)
    const limiter = rateLimit({
      windowMs: 15 * 60 * 1000, // 15 minutes
      max: 1000, // limit each IP to 1000 requests per windowMs
      standardHeaders: true,
      legacyHeaders: false,
    });

    // Specific rate limit for boat status endpoint
    const boatStatusLimiter = rateLimit({
      windowMs: 60 * 1000, // 1 minute
      max: 240, // increased from 120 to 240 requests per minute
      standardHeaders: true,
      legacyHeaders: false,
      message: 'Too many requests to boat status endpoint, please try again later'
    });

    // Apply rate limiting
    app.use(limiter);
    app.use('/boat/status', boatStatusLimiter);

    // Security middleware
    app.use(securityMiddleware);

    // Initialize socket handlers
    const io = initializeSocket(httpServer);
    global.io = io; // Store io instance globally for health checks

    // Routes
    app.use('/api/auth', authRoutes);
    app.use('/api/boat', boatRoutes);
    app.use('/api/stats', statsRoutes);
    app.use('/api/clinics', clinicsRoutes);
    app.use('/api/donations', donationsRoutes);
    app.use('/api/volunteers', volunteersRoutes);
    app.use('/api/stream-settings', liveStreamRoutes);
    app.use('/api/files', filesRoutes);
    app.use('/api', healthRoutes); // Mount health routes at /api

    // Root route handler
    app.get('/', (req, res) => {
      res.json({
        message: 'Welcome to the Smart Boat API',
        version: '1.0.0',
        endpoints: {
          auth: '/api/auth',
          boat: '/api/boat',
          stats: '/api/stats',
          clinics: '/api/clinics',
          donations: '/api/donations',
          volunteers: '/api/volunteers',
          stream: '/api/stream-settings',
          files: '/api/files',
          health: '/api/health',
          readiness: '/api/readiness',
          liveness: '/api/liveness'
        }
      });
    });

    // Error handling
    app.use(errorBoundary);
    app.use(errorHandler);

    // Start server with retry logic
    const startServer = async () => {
      try {
        // Check if port is in use
        const portInUse = await isPortInUse(PORT);
        if (portInUse) {
          console.log(`Port ${PORT} is in use. Trying to kill existing process...`);
          const killed = await killPort(PORT);
          if (!killed) {
            console.error(`Failed to free port ${PORT}. Please try a different port.`);
            process.exit(1);
          }
          // Wait for port to be freed
          await new Promise(resolve => setTimeout(resolve, 2000));
        }

        let server = null;
        try {
          server = httpServer.listen(PORT, '0.0.0.0', () => {
            console.log(`Server running on port ${PORT}`);
            console.log(`Server is accessible at:`);
            console.log(`- http://localhost:${PORT}`);
            console.log(`- http://127.0.0.1:${PORT}`);
            console.log(`- http://[your-local-ip]:${PORT}`);
          });

          // Handle server errors
          server.on('error', (error) => {
            if (error.code === 'EADDRINUSE') {
              console.error(`Port ${PORT} is already in use. Please try a different port.`);
              process.exit(1);
            } else {
              console.error('Server error:', error);
            }
          });

          // Handle process termination
          process.on('SIGTERM', () => {
            console.log('SIGTERM received. Shutting down gracefully...');
            server.close(() => {
              console.log('Server closed');
              process.exit(0);
            });
          });

          process.on('SIGINT', () => {
            console.log('SIGINT received. Shutting down gracefully...');
            server.close(() => {
              console.log('Server closed');
              process.exit(0);
            });
          });

        } catch (error) {
          console.error('Error starting server:', error);
          process.exit(1);
        }

        // Add connection middleware
        io.use((socket, next) => {
          try {
            // Generate session ID if missing
            if (!socket.handshake.auth.sid) {
              socket.handshake.auth.sid = socket.id;
            }
            next();
          } catch (error) {
            console.error('Socket middleware error:', error);
            next(error);
          }
        });

        // Socket connection handling
        io.on('connection', (socket) => {
          console.log('Client connected:', socket.id);
          
          socket.on('disconnect', (reason) => {
            console.log('Client disconnected:', socket.id, 'Reason:', reason);
          });

          socket.on('error', (error) => {
            console.error('Socket error:', error);
          });
        });

        // Handle socket.io errors
        io.engine.on('connection_error', (err) => {
          console.error('Socket.io connection error:', err);
        });

      } catch (error) {
        console.error('Error in server startup:', error);
        process.exit(1);
      }
    };

    await startServer();
  } catch (error) {
    console.error('Fatal error during startup:', error);
    process.exit(1);
  }
})();