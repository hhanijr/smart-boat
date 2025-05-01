import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Bell, AlertTriangle, Battery, Trash2, Check, X, Search } from 'lucide-react';

// Mock data for notifications
const mockNotifications = [
  {
    id: 1,
    type: 'low_battery',
    message: 'Boat battery level is below 20%',
    severity: 'high',
    timestamp: new Date('2024-02-18T10:30:00'),
    resolved: false
  },
  {
    id: 2,
    type: 'full_capacity',
    message: 'Waste container is almost full (85%)',
    severity: 'medium',
    timestamp: new Date('2024-02-18T09:15:00'),
    resolved: false
  },
  {
    id: 3,
    type: 'maintenance',
    message: 'Scheduled maintenance is due in 2 days',
    severity: 'low',
    timestamp: new Date('2024-02-17T14:20:00'),
    resolved: true
  }
];

const NotificationsManagement = () => {
  const { t } = useTranslation();
  const [notifications, setNotifications] = useState(mockNotifications);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentTab, setCurrentTab] = useState('all');

  // Filter notifications
  const filteredNotifications = notifications.filter(notification => {
    const matchesSearch = notification.message.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (currentTab === 'all') return matchesSearch;
    if (currentTab === 'unresolved') return matchesSearch && !notification.resolved;
    if (currentTab === 'resolved') return matchesSearch && notification.resolved;
    return false;
  });

  // Handle resolve/unresolve
  const toggleResolved = (id: number) => {
    setNotifications(
      notifications.map(notification =>
        notification.id === id
          ? { ...notification, resolved: !notification.resolved }
          : notification
      )
    );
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

  // Get icon based on notification type
  const getIcon = (type: string) => {
    switch (type) {
      case 'low_battery':
        return <Battery className="text-error-600" />;
      case 'full_capacity':
        return <Trash2 className="text-warning-600" />;
      default:
        return <AlertTriangle className="text-primary-600" />;
    }
  };

  return (
    <div>
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold text-gray-800 mb-4 sm:mb-0">
          {t('admin.notifications')}
        </h1>
        <div className="relative">
          <input
            type="text"
            placeholder="Search notifications..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          />
          <Search size={18} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total Notifications</p>
              <h3 className="text-2xl font-bold text-gray-800">{notifications.length}</h3>
            </div>
            <div className="p-3 bg-primary-50 rounded-full">
              <Bell size={20} className="text-primary-600" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Unresolved</p>
              <h3 className="text-2xl font-bold text-gray-800">
                {notifications.filter(n => !n.resolved).length}
              </h3>
            </div>
            <div className="p-3 bg-error-50 rounded-full">
              <AlertTriangle size={20} className="text-error-600" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Resolved Today</p>
              <h3 className="text-2xl font-bold text-gray-800">
                {notifications.filter(n => n.resolved && n.timestamp.toDateString() === new Date().toDateString()).length}
              </h3>
            </div>
            <div className="p-3 bg-success-50 rounded-full">
              <Check size={20} className="text-success-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="mb-6 border-b border-gray-200">
        <nav className="flex space-x-8">
          <button
            onClick={() => setCurrentTab('all')}
            className={`py-4 px-1 border-b-2 font-medium text-sm ${
              currentTab === 'all'
                ? 'border-primary-500 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            All Notifications
          </button>
          <button
            onClick={() => setCurrentTab('unresolved')}
            className={`py-4 px-1 border-b-2 font-medium text-sm ${
              currentTab === 'unresolved'
                ? 'border-primary-500 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Unresolved
          </button>
          <button
            onClick={() => setCurrentTab('resolved')}
            className={`py-4 px-1 border-b-2 font-medium text-sm ${
              currentTab === 'resolved'
                ? 'border-primary-500 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Resolved
          </button>
        </nav>
      </div>

      {/* Notifications List */}
      <div className="space-y-4">
        {filteredNotifications.map((notification) => (
          <div
            key={notification.id}
            className={`bg-white rounded-lg shadow-sm p-6 border ${
              notification.resolved ? 'border-gray-200' : 'border-l-4 border-l-warning-500 border-y-gray-200 border-r-gray-200'
            }`}
          >
            <div className="flex items-start justify-between">
              <div className="flex items-start">
                <div className="mr-4">
                  {getIcon(notification.type)}
                </div>
                <div>
                  <h3 className="text-lg font-medium text-gray-900">{notification.message}</h3>
                  <p className="text-sm text-gray-500 mt-1">
                    {formatDate(notification.timestamp)}
                  </p>
                  <div className="mt-2">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      notification.severity === 'high'
                        ? 'bg-error-100 text-error-800'
                        : notification.severity === 'medium'
                        ? 'bg-warning-100 text-warning-800'
                        : 'bg-info-100 text-info-800'
                    }`}>
                      {notification.severity.charAt(0).toUpperCase() + notification.severity.slice(1)} Priority
                    </span>
                  </div>
                </div>
              </div>
              <button
                onClick={() => toggleResolved(notification.id)}
                className={`ml-4 p-2 rounded-md ${
                  notification.resolved
                    ? 'text-error-600 hover:bg-error-50'
                    : 'text-success-600 hover:bg-success-50'
                }`}
              >
                {notification.resolved ? <X size={20} /> : <Check size={20} />}
              </button>
            </div>
          </div>
        ))}

        {filteredNotifications.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            No notifications found matching your criteria.
          </div>
        )}
      </div>
    </div>
  );
};

export default NotificationsManagement;