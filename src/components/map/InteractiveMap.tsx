import { useEffect, useMemo, useCallback, lazy, Suspense, useRef, useReducer, memo } from 'react';
import { MapContainer, TileLayer, useMap, ZoomControl, Marker, useMapEvents } from 'react-leaflet';
import { LatLngBounds } from 'leaflet';
import { useBoatData } from '../../contexts/BoatDataContext';
import { RefreshCw, AlertTriangle, WifiOff, ServerOff, MapPin } from 'lucide-react';
import api from '../../config/axios';
import { API_CONFIG } from '../../config/api';
import 'leaflet/dist/leaflet.css';

// Enhanced debounce implementation with TypeScript support and cleanup
function createDebounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number,
  immediate = false
): ((...args: Parameters<T>) => void) & { cancel: () => void; flush: () => void } {
  let timeout: NodeJS.Timeout | null = null;
  let lastArgs: Parameters<T> | undefined;
  let lastThis: any = null;
  let result: ReturnType<T> | undefined;
  
  const debouncedFn = function(this: any, ...args: Parameters<T>) {
    lastThis = this;
    lastArgs = args;

    if (timeout) {
      clearTimeout(timeout);
    }

    if (immediate && !timeout) {
      result = func.apply(lastThis, lastArgs);
    }

    timeout = setTimeout(() => {
      if (!immediate && lastArgs) {
        result = func.apply(lastThis, lastArgs);
      }
      timeout = null;
      lastArgs = undefined;
      lastThis = null;
    }, wait);

    return result;
  };

  debouncedFn.cancel = function() {
    if (timeout) {
      clearTimeout(timeout);
      timeout = null;
      lastArgs = undefined;
      lastThis = null;
    }
  };

  debouncedFn.flush = function() {
    if (timeout && lastArgs) {
      result = func.apply(lastThis, lastArgs);
      debouncedFn.cancel();
    }
    return result;
  };

  return debouncedFn;
}

// Lazy load marker components
const BoatMarker = lazy(() => import('./BoatMarker'));
const ClinicMarker = lazy(() => import('./ClinicMarker'));

interface InteractiveMapProps {
  center?: [number, number];
  zoom?: number;
  height?: string;
  showBoat?: boolean;
  showClinics?: boolean;
  onClinicClick?: (clinicId: string) => void;
  ariaLabel?: string;
  defaultLocation?: [number, number];
  onMapClick?: (latlng: [number, number]) => void;
  onZoomChange?: (zoom: number) => void;
}

interface ServerHealthStatus {
  status: 'healthy' | 'unhealthy' | 'checking';
  lastChecked: Date;
  error?: string;
  errorType?: 'network' | 'server' | 'unknown';
}

interface ErrorDetails {
  message: string;
  type: 'network' | 'server' | 'data' | 'unknown';
  details?: string;
  action?: string;
}

interface MapState {
  clinics: any[];
  loading: boolean;
  error: ErrorDetails | null;
  serverHealth: ServerHealthStatus;
  retryCount: number;
  loadingProgress: number;
  showMapOnly: boolean;
  selectedLocation: [number, number] | null;
}

type MapAction =
  | { type: 'SET_CLINICS'; payload: any[] }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: ErrorDetails | null }
  | { type: 'SET_SERVER_HEALTH'; payload: ServerHealthStatus }
  | { type: 'INCREMENT_RETRY' }
  | { type: 'SET_LOADING_PROGRESS'; payload: number }
  | { type: 'SET_SHOW_MAP_ONLY'; payload: boolean }
  | { type: 'SET_SELECTED_LOCATION'; payload: [number, number] | null }
  | { type: 'RESET_STATE' };

const initialState: MapState = {
  clinics: [],
  loading: true,
  error: null,
  serverHealth: {
    status: 'checking',
    lastChecked: new Date()
  },
  retryCount: 0,
  loadingProgress: 0,
  showMapOnly: false,
  selectedLocation: null
};

const mapReducer = (state: MapState, action: MapAction): MapState => {
  switch (action.type) {
    case 'SET_CLINICS':
      return { ...state, clinics: action.payload, error: null };
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    case 'SET_SERVER_HEALTH':
      return { ...state, serverHealth: action.payload };
    case 'INCREMENT_RETRY':
      return { ...state, retryCount: state.retryCount + 1 };
    case 'SET_LOADING_PROGRESS':
      return { ...state, loadingProgress: action.payload };
    case 'SET_SHOW_MAP_ONLY':
      return { ...state, showMapOnly: action.payload, error: null };
    case 'SET_SELECTED_LOCATION':
      return { ...state, selectedLocation: action.payload };
    case 'RESET_STATE':
      return { ...initialState };
    default:
      return state;
  }
};

const MapController = ({ 
  bounds, 
  onBoundsChange,
  onZoomChange 
}: { 
  bounds: LatLngBounds;
  onBoundsChange?: (bounds: LatLngBounds) => void;
  onZoomChange?: (zoom: number) => void;
}) => {
  const mapInstance = useMap();
  const debouncedBoundsChangeRef = useRef<ReturnType<typeof createDebounce> | null>(null);
  const debouncedZoomChangeRef = useRef<ReturnType<typeof createDebounce> | null>(null);
  const resizeTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  
  useEffect(() => {
    if (onBoundsChange) {
      debouncedBoundsChangeRef.current = createDebounce((newBounds: LatLngBounds) => {
        onBoundsChange(newBounds);
      }, 300);
    }

    if (onZoomChange) {
      debouncedZoomChangeRef.current = createDebounce((zoom: number) => {
        onZoomChange(zoom);
      }, 250);
    }

    return () => {
      debouncedBoundsChangeRef.current?.cancel();
      debouncedZoomChangeRef.current?.cancel();
      if (resizeTimeoutRef.current) {
        clearTimeout(resizeTimeoutRef.current);
      }
    };
  }, [onBoundsChange, onZoomChange]);

  useEffect(() => {
    if (bounds.isValid()) {
      mapInstance.fitBounds(bounds, { padding: [50, 50] });
      resizeTimeoutRef.current = setTimeout(() => mapInstance.invalidateSize(), 100);
    }
  }, [bounds, mapInstance]);

  useEffect(() => {
    const handleMoveEnd = () => {
      if (debouncedBoundsChangeRef.current) {
        debouncedBoundsChangeRef.current(mapInstance.getBounds());
      }
    };

    const handleZoomEnd = () => {
      if (debouncedZoomChangeRef.current) {
        debouncedZoomChangeRef.current(mapInstance.getZoom());
      }
    };

    const handleResize = createDebounce(() => {
      mapInstance.invalidateSize();
    }, 250);

    mapInstance.on('moveend', handleMoveEnd);
    mapInstance.on('zoomend', handleZoomEnd);
    window.addEventListener('resize', handleResize);

    return () => {
      mapInstance.off('moveend', handleMoveEnd);
      mapInstance.off('zoomend', handleZoomEnd);
      window.removeEventListener('resize', handleResize);
      handleResize.cancel();
      debouncedBoundsChangeRef.current?.cancel();
      debouncedZoomChangeRef.current?.cancel();
    };
  }, [mapInstance]);

  return null;
};

const ErrorFallback = ({ 
  error, 
  onRetry,
  onContinueWithoutData
}: { 
  error: ErrorDetails; 
  onRetry: () => void;
  onContinueWithoutData?: () => void;
}) => {
  const getErrorIcon = () => {
    switch (error.type) {
      case 'network':
        return <WifiOff className="w-12 h-12 text-error-600 mb-4" />;
      case 'server':
        return <ServerOff className="w-12 h-12 text-error-600 mb-4" />;
      default:
        return <AlertTriangle className="w-12 h-12 text-error-600 mb-4" />;
    }
  };

  const getErrorMessage = () => {
    switch (error.type) {
      case 'network':
        return 'Unable to connect to the server. Please check your internet connection and try again.';
      case 'server':
        return 'The server is currently unavailable. Please try again later.';
      case 'data':
        return 'Unable to load clinic data. Please try again.';
      default:
        return error.message;
    }
  };

  return (
    <div 
      className="flex flex-col items-center justify-center h-full bg-gray-100 rounded-lg p-6"
      role="alert"
      aria-live="polite"
    >
      {getErrorIcon()}
      <p className="text-error-600 mb-2 text-center">{getErrorMessage()}</p>
      {error.details && (
        <p className="text-sm text-gray-600 mb-2 text-center">{error.details}</p>
      )}
      <div className="flex gap-4 mt-4">
        <button
          onClick={onRetry}
          className="flex items-center px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 transition-colors"
          aria-label="Retry loading map data"
        >
          <RefreshCw className="w-4 h-4 mr-2" />
          Retry
        </button>
        {onContinueWithoutData && (
          <button
            onClick={onContinueWithoutData}
            className="flex items-center px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors"
            aria-label="Continue without clinic data"
          >
            <MapPin className="w-4 h-4 mr-2" />
            Show Map Only
          </button>
        )}
      </div>
    </div>
  );
};

const LoadingOverlay = ({ message, progress }: { message?: string; progress?: number }) => (
  <div 
    className="absolute inset-0 flex flex-col items-center justify-center bg-white/80 z-50 transition-opacity duration-300"
    role="status"
    aria-live="polite"
  >
    <div className="relative">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      {progress !== undefined && (
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-sm font-medium">{progress}%</span>
        </div>
      )}
    </div>
    {message && (
      <p className="text-sm text-gray-600 mt-4 animate-pulse">{message}</p>
    )}
  </div>
);

const MapEvents = memo(({ onMapClick }: { onMapClick?: (latlng: [number, number]) => void }) => {
  useMapEvents({
    click: (e) => {
      if (onMapClick) {
        onMapClick([e.latlng.lat, e.latlng.lng]);
      }
    },
  });
  return null;
});

const MAX_RETRIES = 3;
const RETRY_DELAY = 1000;

const checkServerHealth = async (retryCount = 0): Promise<boolean> => {
  try {
    const response = await api.get(API_CONFIG.endpoints.health);
    return response.status === 200;
  } catch (err) {
    if (retryCount < MAX_RETRIES) {
      await new Promise(resolve => setTimeout(resolve, RETRY_DELAY));
      return checkServerHealth(retryCount + 1);
    }
    throw err;
  }
};

const fetchClinics = async (retryCount = 0): Promise<any[]> => {
  try {
    const response = await api.get(API_CONFIG.endpoints.clinics);
    if (!Array.isArray(response.data)) {
      throw new Error('Invalid clinics data format');
    }
    return response.data;
  } catch (err) {
    if (retryCount < MAX_RETRIES) {
      await new Promise(resolve => setTimeout(resolve, RETRY_DELAY));
      return fetchClinics(retryCount + 1);
    }
    throw err;
  }
};

const InteractiveMap: React.FC<InteractiveMapProps> = ({
  center = [24.7136, 46.6753],
  zoom = 13,
  height = '500px',
  showBoat = true,
  showClinics = true,
  onClinicClick,
  ariaLabel = 'Interactive map showing boat location and clinics',
  defaultLocation = [24.7136, 46.6753],
  onMapClick,
  onZoomChange
}) => {
  const { boatData } = useBoatData();
  const [state, dispatch] = useReducer(mapReducer, initialState);
  
  // Refs for debounced functions
  const fetchClinicsDebouncedRef = useRef<ReturnType<typeof createDebounce> | null>(null);
  const updateProgressDebouncedRef = useRef<ReturnType<typeof createDebounce> | null>(null);
  const checkServerHealthDebouncedRef = useRef<ReturnType<typeof createDebounce> | null>(null);
  const handleMapClickDebouncedRef = useRef<ReturnType<typeof createDebounce> | null>(null);

  const checkServerHealthWithDebounce = useCallback(async () => {
    try {
      const isHealthy = await checkServerHealth();
      dispatch({
        type: 'SET_SERVER_HEALTH',
        payload: {
          status: isHealthy ? 'healthy' : 'unhealthy',
          lastChecked: new Date()
        }
      });
      return isHealthy;
    } catch (err) {
      console.error('Server health check failed:', err);
      const errorType = err instanceof TypeError ? 'network' : 'server';
      dispatch({
        type: 'SET_SERVER_HEALTH',
        payload: {
          status: 'unhealthy',
          lastChecked: new Date(),
          error: err instanceof Error ? err.message : 'Unknown error',
          errorType
        }
      });
      return false;
    }
  }, []);

  useEffect(() => {
    checkServerHealthDebouncedRef.current = createDebounce(checkServerHealthWithDebounce, 1000);
    checkServerHealthDebouncedRef.current();

    const healthCheckInterval = setInterval(() => {
      checkServerHealthDebouncedRef.current?.flush();
    }, 30000);

    return () => {
      clearInterval(healthCheckInterval);
      checkServerHealthDebouncedRef.current?.cancel();
    };
  }, [checkServerHealthWithDebounce]);

  const fetchClinicsWithDebounce = useCallback(async () => {
    if (state.serverHealth.status !== 'healthy') return;

    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'SET_LOADING_PROGRESS', payload: 0 });
      
      const data = await fetchClinics();
      
      dispatch({ type: 'SET_LOADING_PROGRESS', payload: 100 });
      dispatch({ type: 'SET_CLINICS', payload: data });
    } catch (err) {
      console.error('Error fetching clinics:', err);
      const errorType = err instanceof TypeError ? 'network' : 'data';
      dispatch({
        type: 'SET_ERROR',
        payload: {
          message: err instanceof Error ? err.message : 'Failed to load clinics',
          type: errorType,
          details: errorType === 'network' ? 'Please check your internet connection' : 'Invalid data received from server',
          action: 'retry'
        }
      });
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }, [state.serverHealth.status]);

  useEffect(() => {
    if (showClinics && !state.showMapOnly) {
      fetchClinicsDebouncedRef.current = createDebounce(fetchClinicsWithDebounce, 500);
      updateProgressDebouncedRef.current = createDebounce((progress: number) => {
        dispatch({ type: 'SET_LOADING_PROGRESS', payload: progress });
      }, 100);

      fetchClinicsDebouncedRef.current();

      return () => {
        fetchClinicsDebouncedRef.current?.cancel();
        updateProgressDebouncedRef.current?.cancel();
      };
    }
  }, [showClinics, fetchClinicsWithDebounce, state.retryCount, state.showMapOnly]);

  const handleMapClick = useCallback((latlng: [number, number]) => {
    dispatch({ type: 'SET_SELECTED_LOCATION', payload: latlng });
    
    if (handleMapClickDebouncedRef.current) {
      handleMapClickDebouncedRef.current(latlng);
    }
  }, []);

  useEffect(() => {
    if (onMapClick) {
      handleMapClickDebouncedRef.current = createDebounce((latlng: [number, number]) => {
        onMapClick(latlng);
      }, 300);
    }

    return () => {
      handleMapClickDebouncedRef.current?.cancel();
    };
  }, [onMapClick]);

  const handleRetry = useCallback(() => {
    dispatch({ type: 'INCREMENT_RETRY' });
    dispatch({ type: 'SET_ERROR', payload: null });
    dispatch({ type: 'SET_SHOW_MAP_ONLY', payload: false });
  }, []);

  const handleContinueWithoutData = useCallback(() => {
    dispatch({ type: 'SET_SHOW_MAP_ONLY', payload: true });
    dispatch({ type: 'SET_ERROR', payload: null });
  }, []);

  const handleBoundsChange = useCallback((newBounds: LatLngBounds) => {
    console.log('Map bounds changed:', newBounds);
  }, []);

  const clinicMarkers = useMemo(() => {
    if (!showClinics || !Array.isArray(state.clinics) || state.showMapOnly) return null;

    return state.clinics.map(clinic => (
      <Suspense key={clinic._id} fallback={null}>
        <ClinicMarker
          clinic={clinic}
          onClick={() => onClinicClick?.(clinic._id)}
        />
      </Suspense>
    ));
  }, [state.clinics, showClinics, onClinicClick, state.showMapOnly]);

  const bounds = useMemo(() => {
    const points = [
      ...(showBoat && boatData?.location ? [[boatData.location.lat, boatData.location.lng]] : []),
      ...(showClinics && Array.isArray(state.clinics) && !state.showMapOnly ? state.clinics.map(clinic => clinic.location.coordinates) : [])
    ];

    if (points.length === 0) return new LatLngBounds(defaultLocation, defaultLocation);

    return new LatLngBounds(points);
  }, [center, boatData?.location, state.clinics, showBoat, showClinics, state.showMapOnly, defaultLocation]);

  if (state.error && !state.showMapOnly) {
    return (
      <ErrorFallback 
        error={state.error} 
        onRetry={handleRetry}
        onContinueWithoutData={handleContinueWithoutData}
      />
    );
  }

  return (
    <div 
      className="relative w-full" 
      style={{ height }}
      role="region"
      aria-label={ariaLabel}
    >
      {state.loading && <LoadingOverlay message="Loading map data..." progress={state.loadingProgress} />}
      
      <MapContainer
        center={center}
        zoom={zoom}
        style={{ height: '100%', width: '100%' }}
        className="rounded-lg"
        zoomControl={false}
      >
        <ZoomControl position="bottomright" />
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />
        
        <MapController 
          bounds={bounds} 
          onBoundsChange={handleBoundsChange}
          onZoomChange={onZoomChange}
        />

        <MapEvents onMapClick={handleMapClick} />

        {state.selectedLocation && (
          <Marker position={state.selectedLocation} />
        )}

        {showBoat && boatData?.location && (
          <Suspense fallback={null}>
            <BoatMarker
              position={[boatData.location.lat, boatData.location.lng]}
              batteryLevel={boatData.batteryLevel}
              wasteCapacity={boatData.wasteCapacity}
            />
          </Suspense>
        )}

        {clinicMarkers}
      </MapContainer>
    </div>
  );
};

export default memo(InteractiveMap);
