import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import compression from 'compression';
import helmet from 'helmet';
import { SECURITY_CONFIG } from './config/security';
import { PERFORMANCE_CONFIG } from './config/performance';

const app = express();
const server = http.createServer(app);

// Configure Socket.IO with CORS and performance settings
const io = new Server(server, {
  cors: {
    origin: SECURITY_CONFIG.cors.allowedOrigins,
    methods: SECURITY_CONFIG.cors.allowedMethods,
    credentials: SECURITY_CONFIG.cors.credentials,
  },
  pingTimeout: PERFORMANCE_CONFIG.socket.pingTimeout,
  pingInterval: PERFORMANCE_CONFIG.socket.pingInterval,
  upgradeTimeout: PERFORMANCE_CONFIG.socket.upgradeTimeout,
  maxHttpBufferSize: PERFORMANCE_CONFIG.socket.maxHttpBufferSize,
});

// Middleware
app.use(helmet());
app.use(compression(PERFORMANCE_CONFIG.compression));
app.use(cors({
  origin: SECURITY_CONFIG.cors.allowedOrigins,
  methods: SECURITY_CONFIG.cors.allowedMethods,
  credentials: SECURITY_CONFIG.cors.credentials,
  maxAge: SECURITY_CONFIG.cors.maxAge,
}));

app.use(express.json());

// Health check endpoint
app.get('/health', (req, res) => {
  try {
    const healthData = {
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      memory: process.memoryUsage(),
      cpu: process.cpuUsage(),
      services: {
        database: 'connected',
        websocket: 'active',
      },
    };

    // Set cache headers
    res.set('Cache-Control', 'no-cache, no-store, must-revalidate');
    res.set('Pragma', 'no-cache');
    res.set('Expires', '0');

    // Set security headers
    Object.entries(SECURITY_CONFIG.api.headers).forEach(([key, value]) => {
      res.set(key, value);
    });

    res.status(200).json(healthData);
  } catch (error) {
    console.error('Health check error:', error);
    res.status(503).json({
      status: 'error',
      message: 'Service temporarily unavailable',
      timestamp: new Date().toISOString(),
    });
  }
});

// Clinics endpoint
app.get('/clinics', (req, res) => {
  try {
    // Mock data for now
    const clinics = [
      {
        id: 1,
        name: 'Clinic 1',
        location: { lat: 25.197197, lng: 55.274376 },
        status: 'active',
      },
      {
        id: 2,
        name: 'Clinic 2',
        location: { lat: 25.197197, lng: 55.274376 },
        status: 'active',
      },
    ];

    res.status(200).json(clinics);
  } catch (error) {
    console.error('Error fetching clinics:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch clinics',
      timestamp: new Date().toISOString(),
    });
  }
});

// Error handling middleware
app.use((err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Server error:', err);
  res.status(500).json({
    status: 'error',
    message: 'Internal server error',
    timestamp: new Date().toISOString(),
  });
});

// Socket.IO connection handling
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });

  socket.on('error', (error) => {
    console.error('Socket error:', error);
  });

  // Handle boat data updates
  socket.on('boatData', (data) => {
    // Broadcast the data to all connected clients
    io.emit('boatData', data);
  });
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
}); 