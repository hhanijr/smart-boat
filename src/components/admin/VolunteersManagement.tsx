import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Check, X, MapPin, Search } from 'lucide-react';
import api from '../../config/axios';
import LoadingOverlay from '../layout/LoadingOverlay';

interface Volunteer {
  _id: string;
  name: string;
  email: string;
  phone: string;
  type: string;
  clinic?: {
    name: string;
    location: {
      type: string;
      coordinates: [number, number];
    };
  };
  status: string;
  createdAt: string;
}

const VolunteersManagement = () => {
  const { t } = useTranslation();
  const [volunteers, setVolunteers] = useState<Volunteer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentTab, setCurrentTab] = useState('all');

  useEffect(() => {
    fetchVolunteers();
  }, []);

  const fetchVolunteers = async () => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('Starting to fetch volunteers...');
      console.log('API URL:', '/api/volunteers');
      console.log('Auth token:', localStorage.getItem('token') ? 'Present' : 'Missing');
      
      // Add timeout to prevent infinite loading
      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error('Request timeout - Server might be down')), 5000);
      });
      
      const fetchPromise = api.get<Volunteer[]>('/api/volunteers', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        }
      });
      
      console.log('Fetch request sent, waiting for response...');
      
      const response = await Promise.race([fetchPromise, timeoutPromise]) as { 
        data: Volunteer[];
        status: number;
        statusText: string;
      };
      
      console.log('Response received:', {
        status: response.status,
        statusText: response.statusText,
        data: response.data
      });
      
      if (!response.data) {
        console.error('No data in response:', response);
        throw new Error('No data received from server');
      }
      
      if (!Array.isArray(response.data)) {
        console.error('Invalid data format:', response.data);
        throw new Error('Invalid data format received from server');
      }
      
      console.log('Setting volunteers data:', response.data);
      setVolunteers(response.data);
    } catch (err) {
      console.error('Error fetching volunteers:', err);
      let errorMessage = 'Failed to fetch volunteers';
      
      if (err instanceof Error) {
        console.error('Error details:', {
          message: err.message,
          name: err.name,
          stack: err.stack
        });
        
        if (err.message.includes('timeout')) {
          errorMessage = 'Server is not responding - Please check if the backend server is running';
        } else if (err.message.includes('Network Error')) {
          errorMessage = 'Network error - Unable to connect to the server. Please check your connection and ensure the backend is running.';
        } else if (err.message.includes('401')) {
          errorMessage = 'Authentication error - Please log in again';
        } else if (err.message.includes('403')) {
          errorMessage = 'Access denied - You do not have permission to view volunteers';
        } else if (err.message.includes('No data received')) {
          errorMessage = 'Server returned empty response - Please try again later';
        } else if (err.message.includes('Invalid data format')) {
          errorMessage = 'Server returned invalid data format - Please contact support';
        } else if (err.message.includes('CORS')) {
          errorMessage = 'CORS error - Please check server configuration';
        }
      }
      
      setError(errorMessage);
      setVolunteers([]);
    } finally {
      setLoading(false);
    }
  };

  const handleApproval = async (id: string, approve: boolean) => {
    try {
      await api.patch(`/api/volunteers/${id}/status`, {
        status: approve ? 'approved' : 'rejected'
      });
      
      setVolunteers(volunteers.map(volunteer => 
        volunteer._id === id 
          ? { ...volunteer, status: approve ? 'approved' : 'rejected' }
          : volunteer
      ));
    } catch (err) {
      console.error('Error updating volunteer status:', err);
      setError('Failed to update volunteer status');
    }
  };

  const filteredVolunteers = volunteers.filter(volunteer => {
    const matchesSearch = 
      volunteer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      volunteer.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      volunteer.type.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (currentTab === 'all') return matchesSearch;
    if (currentTab === 'pending') return matchesSearch && volunteer.status === 'pending';
    if (currentTab === 'approved') return matchesSearch && volunteer.status === 'approved';
    return false;
  });

  if (loading) {
    return <LoadingOverlay />;
  }

  if (error) {
    return (
      <div className="p-4 bg-error-50 border-l-4 border-error-500 text-error-700">
        <p>{error}</p>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white mb-4 sm:mb-0">
          {t('admin.volunteers')}
        </h1>
        <div className="relative">
          <input
            type="text"
            placeholder="Search volunteers..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
          />
          <Search size={18} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
        </div>
      </div>

      <div className="mb-6 border-b border-gray-200 dark:border-gray-700">
        <nav className="flex space-x-8">
          <button
            onClick={() => setCurrentTab('all')}
            className={`py-4 px-1 border-b-2 font-medium text-sm ${
              currentTab === 'all'
                ? 'border-primary-500 text-primary-600 dark:text-primary-400'
                : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
            }`}
          >
            All Volunteers
          </button>
          <button
            onClick={() => setCurrentTab('pending')}
            className={`py-4 px-1 border-b-2 font-medium text-sm ${
              currentTab === 'pending'
                ? 'border-primary-500 text-primary-600 dark:text-primary-400'
                : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
            }`}
          >
            Pending Approval
          </button>
          <button
            onClick={() => setCurrentTab('approved')}
            className={`py-4 px-1 border-b-2 font-medium text-sm ${
              currentTab === 'approved'
                ? 'border-primary-500 text-primary-600 dark:text-primary-400'
                : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
            }`}
          >
            Approved
          </button>
        </nav>
      </div>

      <div className="bg-white dark:bg-gray-800 shadow-sm rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700">
        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
          <thead className="bg-gray-50 dark:bg-gray-900">
            <tr>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Volunteer
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Type
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Contact
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Status
              </th>
              <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
            {filteredVolunteers.map((volunteer) => (
              <tr key={volunteer._id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="font-medium text-gray-900 dark:text-white">{volunteer.name}</div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">{volunteer.email}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                    volunteer.type === 'vet' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200' :
                    volunteer.type === 'engineer' ? 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200' :
                    'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200'
                  }`}>
                    {volunteer.type.charAt(0).toUpperCase() + volunteer.type.slice(1)}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-900 dark:text-white">{volunteer.phone}</div>
                  {volunteer.clinic && (
                    <div className="text-sm text-gray-500 dark:text-gray-400 flex items-center">
                      <MapPin size={14} className="mr-1" />
                      {typeof volunteer.clinic.location === 'object' && 'coordinates' in volunteer.clinic.location
                        ? `${volunteer.clinic.location.coordinates[1].toFixed(6)}, ${volunteer.clinic.location.coordinates[0].toFixed(6)}`
                        : volunteer.clinic.location}
                    </div>
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                    volunteer.status === 'approved' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' :
                    volunteer.status === 'rejected' ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200' :
                    'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                  }`}>
                    {volunteer.status.charAt(0).toUpperCase() + volunteer.status.slice(1)}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  {volunteer.status === 'pending' && (
                    <div className="flex justify-end space-x-3">
                      <button
                        onClick={() => handleApproval(volunteer._id, true)}
                        className="text-green-600 hover:text-green-900 dark:text-green-400 dark:hover:text-green-300"
                      >
                        <Check size={18} />
                      </button>
                      <button
                        onClick={() => handleApproval(volunteer._id, false)}
                        className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300"
                      >
                        <X size={18} />
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default VolunteersManagement;