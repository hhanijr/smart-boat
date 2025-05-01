import { useTranslation } from 'react-i18next';
import { 
  Users, 
  UserPlus, 
  DollarSign, 
  Ship, 
  Battery, 
  Trash2,
  AlertTriangle
} from 'lucide-react';
import { useBoatData } from '../../contexts/BoatDataContext';

// Mock data for demonstration
const mockData = {
  pendingClinics: 5,
  pendingVolunteers: 12,
  recentDonations: 8,
  totalDonations: 15750,
  alerts: [
    { id: 1, type: 'low_battery', message: 'Boat battery level is below 20%', timestamp: new Date() },
    { id: 2, type: 'full_capacity', message: 'Waste container is almost full (85%)', timestamp: new Date() }
  ]
};

const AdminOverview = () => {
  const { t } = useTranslation();
  const { boatData } = useBoatData();
  const statistics = mockData;

  // Format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0
    }).format(amount);
  };

  // Format date
  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-800 mb-2">
          {t('admin.dashboard')}
        </h1>
        <p className="text-gray-600">
          Welcome back, Admin. Here's what's happening today.
        </p>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-gray-500 text-sm mb-1">{t('admin.pendingApprovals')}</p>
              <h3 className="text-2xl font-bold text-gray-800">{statistics.pendingClinics}</h3>
            </div>
            <div className="p-3 bg-primary-50 rounded-full">
              <Users size={20} className="text-primary-700" />
            </div>
          </div>
          <p className="text-sm text-gray-600 mt-2">Clinics awaiting approval</p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-gray-500 text-sm mb-1">{t('admin.volunteers')}</p>
              <h3 className="text-2xl font-bold text-gray-800">{statistics.pendingVolunteers}</h3>
            </div>
            <div className="p-3 bg-green-50 rounded-full">
              <UserPlus size={20} className="text-green-700" />
            </div>
          </div>
          <p className="text-sm text-gray-600 mt-2">New volunteer applications</p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-gray-500 text-sm mb-1">{t('admin.donations')}</p>
              <h3 className="text-2xl font-bold text-gray-800">{statistics.recentDonations}</h3>
            </div>
            <div className="p-3 bg-accent-50 rounded-full">
              <DollarSign size={20} className="text-accent-700" />
            </div>
          </div>
          <p className="text-sm text-gray-600 mt-2">Recent donations</p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-gray-500 text-sm mb-1">Total Donations</p>
              <h3 className="text-2xl font-bold text-gray-800">{formatCurrency(statistics.totalDonations)}</h3>
            </div>
            <div className="p-3 bg-blue-50 rounded-full">
              <DollarSign size={20} className="text-blue-700" />
            </div>
          </div>
          <p className="text-sm text-gray-600 mt-2">Total funds raised</p>
        </div>
      </div>

      {/* Boat Status */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100 mb-8">
        <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
          <Ship size={20} className="mr-2" />
          {t('admin.boatControl')}
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div>
            <p className="text-gray-600 mb-2 flex items-center">
              <Battery size={18} className="mr-2" /> Battery Level
            </p>
            <div className="relative pt-1">
              <div className="overflow-hidden h-4 mb-2 text-xs flex rounded-full bg-gray-200">
                <div 
                  style={{ width: `${boatData?.batteryLevel || 85}%` }} 
                  className={`shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center ${
                    (boatData?.batteryLevel || 85) > 50 ? 'bg-success-500' : 
                    (boatData?.batteryLevel || 85) > 20 ? 'bg-warning-500' : 'bg-error-500'
                  }`}
                ></div>
              </div>
              <p className="text-right text-sm font-medium">{boatData?.batteryLevel || 85}%</p>
            </div>
          </div>
          
          <div>
            <p className="text-gray-600 mb-2 flex items-center">
              <Trash2 size={18} className="mr-2" /> Waste Capacity
            </p>
            <div className="relative pt-1">
              <div className="overflow-hidden h-4 mb-2 text-xs flex rounded-full bg-gray-200">
                <div 
                  style={{ width: `${boatData?.wasteCapacity || 42}%` }} 
                  className={`shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center ${
                    (boatData?.wasteCapacity || 42) < 50 ? 'bg-success-500' : 
                    (boatData?.wasteCapacity || 42) < 80 ? 'bg-warning-500' : 'bg-error-500'
                  }`}
                ></div>
              </div>
              <p className="text-right text-sm font-medium">{boatData?.wasteCapacity || 42}%</p>
            </div>
          </div>
          
          <div className="md:col-span-2 lg:col-span-1">
            <p className="text-gray-600 mb-2">Status</p>
            <div className="bg-success-50 text-success-800 py-2 px-4 rounded-md flex items-center">
              <div className="h-3 w-3 bg-success-500 rounded-full mr-2"></div>
              <span>Active - Currently operating</span>
            </div>
          </div>
        </div>
      </div>

      {/* Alerts & Notifications */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
        <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
          <AlertTriangle size={20} className="mr-2" />
          Alerts & Notifications
        </h2>
        
        {statistics.alerts.length > 0 ? (
          <div className="space-y-4">
            {statistics.alerts.map(alert => (
              <div 
                key={alert.id} 
                className={`p-4 rounded-md ${
                  alert.type === 'low_battery' ? 'bg-error-50 text-error-800' : 
                  alert.type === 'full_capacity' ? 'bg-warning-50 text-warning-800' : 
                  'bg-primary-50 text-primary-800'
                }`}
              >
                <div className="flex justify-between items-start">
                  <div className="flex">
                    <AlertTriangle 
                      size={20} 
                      className={alert.type === 'low_battery' ? 'text-error-600 mr-2' : 'text-warning-600 mr-2'} 
                    />
                    <div>
                      <p className="font-medium">{alert.message}</p>
                      <p className="text-sm mt-1 opacity-80">{formatDate(alert.timestamp)}</p>
                    </div>
                  </div>
                  <button className="text-sm font-medium hover:underline">
                    Resolve
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-600">No active alerts at this time.</p>
        )}
      </div>
    </div>
  );
};

export default AdminOverview;