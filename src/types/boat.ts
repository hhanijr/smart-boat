export interface BoatData {
  batteryLevel: number;
  wasteCapacity: number;
  location: {
    lat: number;
    lng: number;
  };
  status: string;
  speed: number;
  direction: number;
  cameraIp?: string;
  lastUpdated?: Date;
  wasteCollected?: number;
  creaturesRescued?: number;
  emissionReduction?: number;
  telemetry?: {
    speed: number;
    heading: number;
    depth: number;
    temperature?: {
      water?: number;
      ambient?: number;
    };
    humidity?: number;
    windSpeed?: number;
    windDirection?: number;
  };
  camera?: {
    enabled?: boolean;
    ipAddress?: string;
    streamUrl?: string;
    status?: 'online' | 'offline' | 'error';
    lastPing?: Date;
  };
  mission?: {
    current?: {
      id?: string;
      type?: 'patrol' | 'cleanup' | 'rescue' | 'maintenance';
      startTime?: Date;
      estimatedEndTime?: Date;
      status?: 'preparing' | 'in_progress' | 'completed' | 'aborted';
      area?: {
        type: string;
        coordinates: number[];
      };
    };
    history?: Array<{
      id?: string;
      type?: 'patrol' | 'cleanup' | 'rescue' | 'maintenance';
      startTime?: Date;
      endTime?: Date;
      status?: 'completed' | 'aborted';
      statistics?: {
        wasteCollected?: number;
        distanceCovered?: number;
        duration?: number;
      };
    }>;
  };
} 