import { useState } from 'react';
import { Marker, Popup } from 'react-leaflet';
import { Icon } from 'leaflet';
import { Star, Phone, MapPin, Clock, Award } from 'lucide-react';

interface ClinicMarkerProps {
  clinic: {
    _id: string;
    name: string;
    location: {
      type: 'Point';
      coordinates: [number, number];
    };
    address: string;
    phone: string;
    email: string;
    vetDetails: {
      name: string;
      specialization: string;
    };
    ratings: Array<{
      rating: number;
      comment?: string;
      date: Date;
    }>;
    averageRating: number;
    approved: boolean;
    createdAt: Date;
    updatedAt: Date;
    operatingHours?: {
      [key: string]: { open: string; close: string };
    };
  };
  selected?: boolean;
  onClick?: () => void;
}

const clinicIcon = new Icon({
  iconUrl: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIzMiIgaGVpZ2h0PSIzMiIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9IiMxNmE1ZjgiIHN0cm9rZS13aWR0aD0iMiIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIj48cGF0aCBkPSJNMjIgMTJoLTRsLTMgOUg5bC0zLTloLTQiLz48cGF0aCBkPSJNNSAzaDEyYTIgMiAwIDAgMSAyIDJ2NmMwIDEuMS0uOSAyLTIgMkg1YTIgMiAwIDAgMS0yLTJWNWMwLTEuMS45LTIgMi0yeiIvPjxwYXRoIGQ9Ik04IDN2MiIvPjxwYXRoIGQ9Ik0xNiAzdjIiLz48cGF0aCBkPSJNMTIgMTF2MyIvPjxwYXRoIGQ9Ik0xMiAxNGgwIi8+PC9zdmc+',
  iconSize: [32, 32],
  iconAnchor: [16, 32],
  popupAnchor: [0, -32]
});

const selectedIcon = new Icon({
  iconUrl: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIzMiIgaGVpZ2h0PSIzMiIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9IiNlZjQ0NDQiIHN0cm9rZS13aWR0aD0iMiIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIj48cGF0aCBkPSJNMjIgMTJoLTRsLTMgOUg5bC0zLTloLTQiLz48cGF0aCBkPSJNNSAzaDEyYTIgMiAwIDAgMSAyIDJ2NmMwIDEuMS0uOSAyLTIgMkg1YTIgMiAwIDAgMS0yLTJWNWMwLTEuMS45LTIgMi0yeiIvPjxwYXRoIGQ9Ik04IDN2MiIvPjxwYXRoIGQ9Ik0xNiAzdjIiLz48cGF0aCBkPSJNMTIgMTF2MyIvPjxwYXRoIGQ9Ik0xMiAxNGgwIi8+PC9zdmc+',
  iconSize: [32, 32],
  iconAnchor: [16, 32],
  popupAnchor: [0, -32]
});

const ClinicMarker: React.FC<ClinicMarkerProps> = ({ clinic, selected, onClick }) => {
  const [isOpen, setIsOpen] = useState(false);

  const getCurrentDayHours = () => {
    const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    const today = days[new Date().getDay()];
    return clinic.operatingHours?.[today];
  };

  const isCurrentlyOpen = () => {
    const hours = getCurrentDayHours();
    if (!hours) return false;

    const now = new Date();
    const currentTime = now.getHours() * 100 + now.getMinutes();
    
    const [openHour, openMinute] = hours.open.split(':').map(Number);
    const [closeHour, closeMinute] = hours.close.split(':').map(Number);
    
    const openTime = openHour * 100 + openMinute;
    const closeTime = closeHour * 100 + closeMinute;
    
    return currentTime >= openTime && currentTime <= closeTime;
  };

  return (
    <Marker
      position={[clinic.location.coordinates[0], clinic.location.coordinates[1]]}
      icon={selected ? selectedIcon : clinicIcon}
      eventHandlers={{
        click: () => {
          setIsOpen(true);
          if (onClick) onClick();
        }
      }}
    >
      <Popup
        className="clinic-popup"
      >
        <div className="max-w-sm p-4">
          <h3 className="text-lg font-semibold mb-4">{clinic.name}</h3>
          
          <div className="space-y-3">
            <div className="flex items-center text-gray-600">
              <MapPin size={16} className="mr-2" />
              {clinic.address}
            </div>

            <div className="flex items-center text-gray-600">
              <Phone size={16} className="mr-2" />
              <a
                href={`tel:${clinic.phone}`}
                className="hover:text-primary-600"
              >
                {clinic.phone}
              </a>
            </div>

            <div className="flex items-center">
              <Star size={16} className="text-yellow-400 mr-1" />
              <span className="font-medium mr-1">
                {clinic.averageRating.toFixed(1)}
              </span>
              <span className="text-gray-500">
                ({clinic.ratings.length} reviews)
              </span>
            </div>

            {clinic.operatingHours && (
              <div className="flex items-center text-gray-600">
                <Clock size={16} className="mr-2" />
                <span className={isCurrentlyOpen() ? 'text-success-600' : 'text-error-600'}>
                  {isCurrentlyOpen() ? 'Open Now' : 'Closed'}
                </span>
                {getCurrentDayHours() && (
                  <>
                    <span className="mx-1">•</span>
                    {getCurrentDayHours()?.open} - {getCurrentDayHours()?.close}
                  </>
                )}
              </div>
            )}

            <div className="flex items-center text-gray-600">
              <Award size={16} className="mr-2" />
              <div>
                <span className="font-medium">{clinic.vetDetails.name}</span>
                <br />
                <span className="text-sm">{clinic.vetDetails.specialization}</span>
              </div>
            </div>
          </div>
        </div>
      </Popup>
    </Marker>
  );
};

export default ClinicMarker;