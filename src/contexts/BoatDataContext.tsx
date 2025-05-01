import { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';
import { BoatData } from '../types/boat';

type SocketErrorType = 'CONNECTION' | 'DATA' | 'AUTHENTICATION' | 'TIMEOUT' | 'NETWORK' | 'SERVER_HEALTH' | 'UNKNOWN';

interface SocketError {
  type: SocketErrorType;
  code?: string;
  message: string;
  details?: any;
  timestamp: Date;
  retryable: boolean;
}

interface BoatDataContextType {
  boatData: BoatData | null;
  isConnected: boolean;
  error: SocketError | null;
  retryCount: number;
  lastUpdate: Date | null;
  lastUpdateTime: Date | null;
  serverHealth: 'healthy' | 'unhealthy' | 'checking';
  connectionStatus: 'connecting' | 'connected' | 'disconnected' | 'error';
  connectionStats: {
    successfulConnections: number;
    failedConnections: number;
  };
  connectSocket: () => Promise<void>;
  connect: () => Promise<void>;
  disconnect: () => void;
  updateMissionStatus: (missionId: string, status: 'completed' | 'aborted') => void;
  updateCameraStatus: (status: 'online' | 'offline' | 'error') => void;
  clearError: () => void;
  isServerHealthy: boolean;
  retryConnection: () => Promise<void>;
}

const BoatDataContext = createContext<BoatDataContextType | null>(null);

const DEFAULT_BOAT_DATA: BoatData = {
  batteryLevel: 85,
  wasteCapacity: 42,
  location: { lat: 25.197197, lng: 55.274376 },
  status: 'active',
  speed: 0,
  direction: 0,
  lastUpdated: new Date(),
  telemetry: {
    speed: 0,
    heading: 0,
    depth: 0,
    temperature: {
      water: 20,
      ambient: 25
    },
    humidity: 60,
    windSpeed: 0,
    windDirection: 0
  },
  camera: {
    enabled: true,
    status: 'online',
    lastPing: new Date()
  }
};

// Data validation functions
const isValidBoatData = (data: Partial<BoatData>): boolean => {
  if (!data) return false;

  // Validate numeric fields
  if ('batteryLevel' in data && (typeof data.batteryLevel !== 'number' || data.batteryLevel < 0 || data.batteryLevel > 100)) return false;
  if ('wasteCapacity' in data && (typeof data.wasteCapacity !== 'number' || data.wasteCapacity < 0 || data.wasteCapacity > 100)) return false;
  if ('speed' in data && (typeof data.speed !== 'number' || data.speed < 0)) return false;
  if ('direction' in data && (typeof data.direction !== 'number' || data.direction < 0 || data.direction > 359)) return false;

  // Validate location
  if (data.location) {
    if (typeof data.location.lat !== 'number' || typeof data.location.lng !== 'number') return false;
    if (data.location.lat < -90 || data.location.lat > 90) return false;
    if (data.location.lng < -180 || data.location.lng > 180) return false;
  }

  return true;
};

export const BoatDataProvider = ({ children }: { children: React.ReactNode }) => {
  const [boatData, setBoatData] = useState<BoatData>(DEFAULT_BOAT_DATA);
  const [isConnected, setIsConnected] = useState(false);
  const [isServerHealthy] = useState(false);
  const [error, setError] = useState<SocketError | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);
  const [serverHealth] = useState<'healthy' | 'unhealthy' | 'checking'>('checking');

  const socketRef = useRef<Socket | null>(null);
  const isMountedRef = useRef(true);
  const retryTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const initialDataTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const healthCheckIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Create refs for functions that need to be referenced before declaration
  const connectRef = useRef<(() => Promise<void>) | null>(null);
  const handleReconnectRef = useRef<(() => Promise<void>) | null>(null);

  // Clear error
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  // Safe update function for handling partial updates
  const safeUpdateBoatData = useCallback((newData: Partial<BoatData>) => {
    try {
      if (!isValidBoatData(newData)) {
        console.error('Invalid boat data received:', newData);
        setError({
          type: 'DATA',
          message: 'Invalid boat data received',
          timestamp: new Date(),
          retryable: false
        });
        return;
      }

      setBoatData(prev => {
        const updatedData = { ...prev, ...newData };
        updatedData.lastUpdated = new Date();
        return updatedData;
      });
      setLastUpdate(new Date());
    } catch (err) {
      console.error('Error updating boat data:', err);
      setError({
        type: 'DATA',
        message: 'Error updating boat data',
        timestamp: new Date(),
        retryable: false
      });
    }
  }, []);

  // Mission status update handler
  const updateMissionStatus = useCallback((missionId: string, status: 'completed' | 'aborted') => {
    setBoatData(prev => {
      if (!prev.mission?.current || prev.mission.current.id !== missionId) {
        return prev;
      }

      const currentMission = { ...prev.mission.current };
      const history = Array.isArray(prev.mission?.history) ? [...prev.mission.history] : [];

      history.push({
        id: currentMission.id,
        type: currentMission.type,
        startTime: currentMission.startTime,
        endTime: new Date(),
        status: status,
        statistics: {
          wasteCollected: prev.wasteCollected || 0,
          distanceCovered: 0,
          duration: currentMission.startTime ? 
            (new Date().getTime() - currentMission.startTime.getTime()) / 1000 : 0
        }
      });

      return {
        ...prev,
        mission: {
          ...prev.mission,
          current: undefined,
          history
        },
        lastUpdated: new Date()
      };
    });
  }, []);

  // Camera status update handler
  const updateCameraStatus = useCallback((status: 'online' | 'offline' | 'error') => {
    safeUpdateBoatData({
      camera: {
        ...boatData.camera,
        status,
        lastPing: new Date()
      }
    });
  }, [boatData.camera, safeUpdateBoatData]);

  // Connect to socket with enhanced error handling and timeout
  const connectSocket = useCallback(async () => {
    if (socketRef.current?.connected) return;

    try {
      socketRef.current = io('/', {
        path: '/socket.io',
        reconnection: true,
        reconnectionAttempts: 5,
        reconnectionDelay: 1000,
        timeout: 20000,
        transports: ['websocket', 'polling'],
        autoConnect: false,
        forceNew: true,
        withCredentials: true
      });

      socketRef.current.on('connect', () => {
        console.log('Socket connected');
        setIsConnected(true);
        setError(null);
      });

      socketRef.current.on('disconnect', () => {
        console.log('Socket disconnected');
        setIsConnected(false);
      });

      socketRef.current.on('error', (error) => {
        console.error('Socket error:', error);
        setError({
          type: 'CONNECTION',
          message: 'Socket connection error',
          timestamp: new Date(),
          retryable: true
        });
      });

      socketRef.current.on('boatData', (data) => {
        console.log('Received boat data:', data);
        setBoatData(data);
        setLastUpdate(new Date());
      });
    } catch (error) {
      console.error('Socket connection error:', error);
      setError({
        type: 'CONNECTION',
        message: 'Failed to connect to server',
        timestamp: new Date(),
        retryable: true
      });
    }
  }, []);

  // Handle reconnection with enhanced error handling
  const handleReconnect = useCallback(async (): Promise<void> => {
    if (retryCount >= 5) {
      setError({
        type: 'CONNECTION',
        message: 'Maximum retry attempts reached',
        timestamp: new Date(),
        retryable: false
      });
      return;
    }

    setRetryCount(prev => prev + 1);
    await connectSocket();
  }, [connectSocket, retryCount]);

  // Disconnect from socket with cleanup
  const disconnect = useCallback(() => {
    if (socketRef.current?.connected) {
      try {
        socketRef.current.disconnect();
      } catch (err) {
        console.error('Error disconnecting socket:', err);
      } finally {
        socketRef.current = null;
        setIsConnected(false);
      }
    }

    // Clear all intervals and timeouts
    if (retryTimeoutRef.current) {
      clearTimeout(retryTimeoutRef.current);
      retryTimeoutRef.current = null;
    }
    if (initialDataTimeoutRef.current) {
      clearTimeout(initialDataTimeoutRef.current);
      initialDataTimeoutRef.current = null;
    }
    if (healthCheckIntervalRef.current) {
      clearInterval(healthCheckIntervalRef.current);
      healthCheckIntervalRef.current = null;
    }
  }, []);

  // Update function refs
  useEffect(() => {
    connectRef.current = connectSocket;
    handleReconnectRef.current = handleReconnect;
  }, [connectSocket, handleReconnect]);

  // Initialize connection
  useEffect(() => {
    isMountedRef.current = true;
    if (connectRef.current) {
      connectRef.current();
    }

    return () => {
      isMountedRef.current = false;
      disconnect();
    };
  }, [disconnect]);

  const contextValue = {
    boatData,
    isConnected,
    error,
    retryCount,
    lastUpdate,
    lastUpdateTime: lastUpdate,
    serverHealth,
    connectionStatus: (isConnected ? 'connected' : 'disconnected') as 'connecting' | 'connected' | 'disconnected' | 'error',
    connectionStats: {
      successfulConnections: retryCount,
      failedConnections: error ? 1 : 0
    },
    connectSocket: connectSocket,
    connect: connectSocket,
    disconnect,
    updateMissionStatus,
    updateCameraStatus,
    clearError,
    isServerHealthy,
    retryConnection: handleReconnect
  };

  return (
    <BoatDataContext.Provider value={contextValue}>
      {children}
    </BoatDataContext.Provider>
  );
};

export const useBoatData = () => {
  const context = useContext(BoatDataContext);
  if (!context) throw new Error('useBoatData must be used within a BoatDataProvider');
  return context;
};
