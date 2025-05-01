import { useState } from 'react';
import { Marker, Popup } from 'react-leaflet';
import { Icon } from 'leaflet';
import { Battery, Trash2 } from 'lucide-react';

interface BoatMarkerProps {
  position: [number, number];
  batteryLevel: number;
  wasteCapacity: number;
}

const boatIcon = new Icon({
  iconUrl: '/boat-icon.svg',
  iconSize: [32, 32],
  iconAnchor: [16, 32],
  popupAnchor: [0, -32],
  className: 'text-primary-600 drop-shadow-lg'
});

const isValidPosition = (position: [number, number]): boolean => {
  return (
    Array.isArray(position) &&
    position.length === 2 &&
    typeof position[0] === 'number' &&
    typeof position[1] === 'number' &&
    !isNaN(position[0]) &&
    !isNaN(position[1]) &&
    position[0] >= -90 && position[0] <= 90 &&
    position[1] >= -180 && position[1] <= 180
  );
};

const BoatMarker: React.FC<BoatMarkerProps> = ({ position, batteryLevel, wasteCapacity }) => {
  const [isHovered, setIsHovered] = useState(false);

  if (!isValidPosition(position)) {
    console.warn('Invalid position provided to BoatMarker:', position);
    return null;
  }

  return (
    <Marker
      position={position}
      icon={boatIcon}
      eventHandlers={{
        mouseover: () => setIsHovered(true),
        mouseout: () => setIsHovered(false),
      }}
    >
      {isHovered && (
        <Popup>
          <div className="p-2">
            <h3 className="font-semibold text-lg mb-2">EcoBoat Status</h3>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <Battery className="mr-2 text-gray-600" size={16} />
                  <span>Battery</span>
                </div>
                <span className={`font-medium ${
                  batteryLevel > 20 ? 'text-success-600' : 'text-error-600'
                }`}>
                  {batteryLevel}%
                </span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <Trash2 className="mr-2 text-gray-600" size={16} />
                  <span>Waste</span>
                </div>
                <span className={`font-medium ${
                  wasteCapacity < 80 ? 'text-success-600' : 'text-error-600'
                }`}>
                  {wasteCapacity}%
                </span>
              </div>
              <div className="text-sm text-gray-600">
                <strong>Location:</strong> {position[0].toFixed(6)}, {position[1].toFixed(6)}
              </div>
            </div>
          </div>
        </Popup>
      )}
    </Marker>
  );
};

export default BoatMarker;