import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Battery, Trash2, MapPin, AlertTriangle, Power, Wifi, Settings, Video } from 'lucide-react';
import { MapContainer, TileLayer, Marker, Circle } from 'react-leaflet';
import { Icon, LatLng } from 'leaflet';
import { useBoatData } from '../../contexts/BoatDataContext';
import axios from 'axios';

// Custom icon for boat
const boatIcon = new Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});

const BoatControl = () => {
  const { t } = useTranslation();
  const { boatData } = useBoatData();
  const [isConnected, setIsConnected] = useState(true);
  const [operationalMode, setOperationalMode] = useState('auto');
  const [speed, setSpeed] = useState(5);
  const [direction, setDirection] = useState(0);
  const [streamUrl, setStreamUrl] = useState('');
  const [streamSettings, setStreamSettings] = useState<any[]>([]);
  const [streamError, setStreamError] = useState<string | null>(null);
  const [streamSuccess, setStreamSuccess] = useState<string | null>(null);

  // Default boat position in Dubai
  const boatPosition: LatLng = new LatLng(25.197197, 55.274376);
  const operationalRadius = 2000; // 2km radius

  useEffect(() => {
    setIsConnected(!!boatData);
    fetchStreamSettings();
  }, [boatData]);

  const fetchStreamSettings = async () => {
    try {
      const response = await axios.get('/api/stream-settings/active');
      setStreamSettings([response.data]); // Convert single object to array
    } catch (err) {
      setStreamError('Failed to load stream settings');
    }
  };

  const handleStreamSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await axios.post('/api/stream-settings', { url: streamUrl });
      setStreamSuccess('Stream settings updated successfully');
      setStreamUrl('');
      fetchStreamSettings();
    } catch (err) {
      setStreamError('Failed to update stream settings');
    }
  };

  const handleToggleStreamActive = async (id: string, currentActive: boolean) => {
    try {
      await axios.put(`/api/stream-settings/${id}/toggle`, {
        isActive: !currentActive
      });
      fetchStreamSettings();
    } catch (err) {
      setStreamError('Failed to update stream settings');
    }
  };

  const handleEmergencyStop = () => {
    // Handle emergency stop
    console.log('Emergency stop activated');
  };

  const handleModeChange = (mode: string) => {
    setOperationalMode(mode);
  };

  const handleSpeedChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSpeed(parseInt(e.target.value));
  };

  const handleDirectionChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setDirection(parseInt(e.target.value));
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800 mb-2">
          {t('admin.boatControl')}
        </h1>
        <p className="text-gray-600">
          Monitor and control the boat's operations in real-time
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Status Cards */}
        <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold flex items-center">
                <Battery className="mr-2" /> Battery Level
              </h3>
              <span className={`text-lg font-bold ${
                (boatData?.batteryLevel || 85) > 20 ? 'text-success-600' : 'text-error-600'
              }`}>
                {boatData?.batteryLevel || 85}%
              </span>
            </div>
            <div className="h-2 bg-gray-200 rounded-full">
              <div
                className={`h-full rounded-full ${
                  (boatData?.batteryLevel || 85) > 20 ? 'bg-success-500' : 'bg-error-500'
                }`}
                style={{ width: `${boatData?.batteryLevel || 85}%` }}
              ></div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold flex items-center">
                <Trash2 className="mr-2" /> Waste Capacity
              </h3>
              <span className={`text-lg font-bold ${
                (boatData?.wasteCapacity || 42) < 80 ? 'text-success-600' : 'text-error-600'
              }`}>
                {boatData?.wasteCapacity || 42}%
              </span>
            </div>
            <div className="h-2 bg-gray-200 rounded-full">
              <div
                className={`h-full rounded-full ${
                  (boatData?.wasteCapacity || 42) < 80 ? 'bg-success-500' : 'bg-error-500'
                }`}
                style={{ width: `${boatData?.wasteCapacity || 42}%` }}
              ></div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold flex items-center">
                <Wifi className="mr-2" /> Connection Status
              </h3>
              <span className={`px-2 py-1 text-sm font-semibold rounded-full ${
                isConnected ? 'bg-success-100 text-success-800' : 'bg-error-100 text-error-800'
              }`}>
                {isConnected ? 'Connected' : 'Disconnected'}
              </span>
            </div>
            <p className="text-sm text-gray-600">
              Signal Strength: Excellent
              <br />
              Last Update: Just now
            </p>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold flex items-center">
                <Settings className="mr-2" /> Operational Mode
              </h3>
              <span className={`px-2 py-1 text-sm font-semibold rounded-full ${
                operationalMode === 'auto' ? 'bg-primary-100 text-primary-800' : 'bg-warning-100 text-warning-800'
              }`}>
                {operationalMode === 'auto' ? 'Automatic' : 'Manual'}
              </span>
            </div>
            <div className="flex space-x-2">
              <button
                onClick={() => handleModeChange('auto')}
                className={`flex-1 py-2 px-3 rounded-md text-sm font-medium ${
                  operationalMode === 'auto'
                    ? 'bg-primary-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Auto
              </button>
              <button
                onClick={() => handleModeChange('manual')}
                className={`flex-1 py-2 px-3 rounded-md text-sm font-medium ${
                  operationalMode === 'manual'
                    ? 'bg-primary-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Manual
              </button>
            </div>
          </div>
        </div>

        {/* Stream Settings */}
        <div className="lg:col-span-2 bg-white rounded-lg shadow-sm p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold flex items-center">
              <Video className="mr-2" /> Stream Settings
            </h3>
          </div>

          {streamError && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
              <div className="flex items-center">
                <AlertTriangle className="h-4 w-4 mr-2" />
                <span>{streamError}</span>
              </div>
            </div>
          )}

          {streamSuccess && (
            <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4">
              <div className="flex items-center">
                <span>{streamSuccess}</span>
              </div>
            </div>
          )}

          <form onSubmit={handleStreamSubmit} className="mb-6">
            <div className="flex gap-4">
              <input
                type="url"
                placeholder="http://192.168.1.x:8080/video"
                value={streamUrl}
                onChange={(e) => setStreamUrl(e.target.value)}
                required
                className="flex-1 px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
              />
              <button
                type="submit"
                className="px-4 py-2 bg-primary text-white rounded-md hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-primary"
              >
                Add Stream URL
              </button>
            </div>
          </form>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Stream URL
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Last Updated
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {streamSettings.map((setting) => (
                  <tr key={setting._id || setting.streamUrl}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {setting.streamUrl}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          className="sr-only peer"
                          checked={setting.isActive}
                          onChange={() => handleToggleStreamActive(setting._id, setting.isActive)}
                        />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                      </label>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(setting.lastUpdated).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <button
                        onClick={() => {
                          setStreamUrl(setting.streamUrl);
                          setStreamSuccess(null);
                        }}
                        className="text-primary hover:text-primary-dark"
                      >
                        Edit
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Map */}
        <div className="lg:row-span-2 bg-white rounded-lg shadow-sm p-6 border border-gray-200">
          <h3 className="text-lg font-semibold mb-4 flex items-center">
            <MapPin className="mr-2" /> Location Tracking
          </h3>
          <div className="h-[400px] rounded-lg overflow-hidden mb-4">
            <MapContainer
              center={boatPosition}
              zoom={13}
              style={{ height: '100%', width: '100%' }}
            >
              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              />
              <Marker position={boatPosition} icon={boatIcon} />
              <Circle
                center={boatPosition}
                radius={operationalRadius}
                pathOptions={{ color: 'blue', fillColor: 'blue', fillOpacity: 0.1 }}
              />
            </MapContainer>
          </div>
          <div className="text-sm text-gray-600">
            <p>Current Location: 25.197197°N, 55.274376°E</p>
            <p>Operational Radius: 2km</p>
          </div>
        </div>

        {/* Controls */}
        <div className="lg:col-span-2 space-y-6">
          {/* Manual Controls */}
          <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
            <h3 className="text-lg font-semibold mb-4">Manual Controls</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Speed Control
                </label>
                <input
                  type="range"
                  min="0"
                  max="10"
                  value={speed}
                  onChange={handleSpeedChange}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                  disabled={operationalMode === 'auto'}
                />
                <div className="flex justify-between text-sm text-gray-600">
                  <span>0</span>
                  <span>Current: {speed}</span>
                  <span>10</span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Direction Control
                </label>
                <input
                  type="range"
                  min="0"
                  max="359"
                  value={direction}
                  onChange={handleDirectionChange}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                  disabled={operationalMode === 'auto'}
                />
                <div className="flex justify-between text-sm text-gray-600">
                  <span>0°</span>
                  <span>Current: {direction}°</span>
                  <span>359°</span>
                </div>
              </div>
            </div>
          </div>

          {/* Emergency Controls */}
          <div className="bg-error-50 rounded-lg p-6 border border-error-200">
            <div className="flex items-start">
              <AlertTriangle className="text-error-600 mr-3 flex-shrink-0" />
              <div>
                <h3 className="text-lg font-semibold text-error-800 mb-2">Emergency Controls</h3>
                <p className="text-sm text-error-600 mb-4">
                  Use these controls only in emergency situations. All operations will be immediately halted.
                </p>
                <button
                  onClick={handleEmergencyStop}
                  className="bg-error-600 text-white px-4 py-2 rounded-md hover:bg-error-700 transition-colors flex items-center"
                >
                  <Power size={18} className="mr-2" />
                  Emergency Stop
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BoatControl;