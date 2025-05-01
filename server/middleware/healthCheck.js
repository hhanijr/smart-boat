import mongoose from 'mongoose';
import os from 'os';
import checkDiskSpace from 'check-disk-space';

const getDiskUsage = async () => {
  try {
    const { free, size } = await checkDiskSpace('C:\\'); // Using C: drive for Windows
    const used = size - free;
    const usedPercentage = (used / size) * 100;
    return {
      total: size,
      free,
      used,
      usedPercentage
    };
  } catch (error) {
    return {
      total: 0,
      free: 0,
      used: 0,
      usedPercentage: 0,
      error: error.message
    };
  }
};

const getSystemLoad = () => {
  const load = os.loadavg();
  return {
    '1m': load[0],
    '5m': load[1],
    '15m': load[2]
  };
};

const checkMongoDBStatus = async () => {
  try {
    const state = mongoose.connection.readyState;
    const isConnected = state === 1;
    const status = isConnected ? 'connected' : 'disconnected';
    
    let pingResult = false;
    if (isConnected) {
      try {
        await mongoose.connection.db.admin().ping();
        pingResult = true;
      } catch (error) {
        console.error('MongoDB ping failed:', error);
      }
    }

    return {
      status,
      state,
      host: mongoose.connection.host || 'not connected',
      database: mongoose.connection.name || 'not connected',
      collections: mongoose.connection.collections ? Object.keys(mongoose.connection.collections).length : 0,
      connections: mongoose.connection.states,
      ping: pingResult,
      ready: isConnected && pingResult
    };
  } catch (error) {
    return {
      status: 'error',
      error: error.message,
      state: mongoose.connection.readyState,
      ready: false
    };
  }
};

const checkWebSocketStatus = () => {
  try {
    if (!global.io || !global.io.engine) {
      return {
        status: 'not_initialized',
        connections: 0,
        error: 'WebSocket server not initialized',
        ready: false
      };
    }

    const connections = global.io.engine.clientsCount;
    const isActive = connections >= 0;
    const transports = global.io.engine.transports.map(t => ({
      name: t.name,
      ready: t.readyState === 'open'
    }));

    return {
      status: isActive ? 'active' : 'inactive',
      connections,
      transport: transports,
      pingTimeout: global.io.engine.pingTimeout,
      pingInterval: global.io.engine.pingInterval,
      ready: isActive && transports.some(t => t.ready)
    };
  } catch (error) {
    return {
      status: 'error',
      error: error.message,
      connections: 0,
      ready: false
    };
  }
};

const checkStreamStatus = () => {
  const streamUrl = process.env.STREAM_URL;
  return {
    status: streamUrl ? 'configured' : 'not_configured',
    url: streamUrl || null,
    ready: !!streamUrl
  };
};

export const healthCheck = async (req, res) => {
  const start = process.hrtime();

  const disk = await getDiskUsage();
  const memoryUsed = os.totalmem() - os.freemem();
  const memoryThreshold = os.totalmem() * 0.8;
  const loadThreshold = os.cpus().length * 2;

  const healthcheck = {
    status: 'ok',
    timestamp: Date.now(),
    uptime: process.uptime(),
    pid: process.pid,
    message: 'OK',
    services: {
      database: await checkMongoDBStatus(),
      websocket: checkWebSocketStatus(),
      stream: checkStreamStatus()
    },
    system: {
      platform: process.platform,
      arch: process.arch,
      version: process.version,
      cpus: os.cpus().length,
      load: getSystemLoad(),
      memory: {
        total: os.totalmem(),
        free: os.freemem(),
        used: memoryUsed,
        heapUsed: process.memoryUsage().heapUsed,
        heapTotal: process.memoryUsage().heapTotal,
        external: process.memoryUsage().external,
        rss: process.memoryUsage().rss
      },
      disk
    }
  };

  const issues = [];

  if (memoryUsed > memoryThreshold) {
    issues.push('High memory usage');
  }

  if (os.loadavg()[0] > loadThreshold) {
    issues.push('High system load');
  }

  if (disk.usedPercentage > 90) {
    issues.push('Low disk space');
  }

  const servicesReady = Object.entries(healthcheck.services).every(([service, status]) => {
    if (service === 'stream') return true;
    if (service === 'database') return status.status === 'connected';
    if (service === 'websocket') return status.status !== 'not_initialized';
    return true;
  });

  if (!servicesReady) {
    issues.push('One or more services are not ready');
  }

  if (issues.length) {
    healthcheck.status = issues.includes('One or more services are not ready') ? 'error' : 'warning';
    healthcheck.message = issues.join(' | ');
  }

  const diff = process.hrtime(start);
  healthcheck.responseTimeMs = diff[0] * 1000 + diff[1] / 1e6;

  res.status(200).json(healthcheck);
}; 