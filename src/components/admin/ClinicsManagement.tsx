import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  Check, 
  X, 
  MapPin, 
  Phone, 
  Star, 
  Info, 
  Search,
  ArrowUp,
  ArrowDown
} from 'lucide-react';
import api from '../../config/axios';

interface Clinic {
  _id: string;
  name: string;
  location: {
    type: string;
    coordinates: [number, number];
  };
  address: string;
  phone: string;
  email: string;
  vet: string;
  approved: boolean;
  rating: number;
  createdAt: string;
}

const ClinicsManagement = () => {
  const { t } = useTranslation();
  const [clinics, setClinics] = useState<Clinic[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedClinic, setSelectedClinic] = useState<Clinic | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [currentTab, setCurrentTab] = useState('all');
  const [sortConfig, setSortConfig] = useState<{ key: string; direction: string } | null>(null);

  useEffect(() => {
    fetchClinics();
  }, []);

  const fetchClinics = async () => {
    try {
      setLoading(true);
      const response = await api.get<Clinic[]>('/api/clinics/admin');
      setClinics(response.data);
      setError(null);
    } catch (err) {
      console.error('Failed to fetch clinics:', err);
      setError('Failed to load clinics');
    } finally {
      setLoading(false);
    }
  };

  const handleApproval = async (id: string, approve: boolean) => {
    try {
      await api.patch(`/api/clinics/${id}/approve`, { approved: approve });
      setClinics(clinics.map(clinic => 
        clinic._id === id ? { ...clinic, approved: approve } : clinic
      ));
    } catch (err) {
      console.error('Error updating clinic approval:', err);
      setError('Failed to update clinic status');
    }
  };

  const filteredClinics = clinics.filter(clinic => {
    const matchesSearch = clinic.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          clinic.location.coordinates.some(coord => coord.toString().includes(searchTerm.toLowerCase())) ||
                          clinic.vet.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (currentTab === 'all') return matchesSearch;
    if (currentTab === 'pending') return matchesSearch && !clinic.approved;
    if (currentTab === 'approved') return matchesSearch && clinic.approved;
    return false;
  });

  const sortedClinics = [...filteredClinics].sort((a, b) => {
    if (!sortConfig) return 0;
    
    if (sortConfig.key === 'name') {
      return sortConfig.direction === 'ascending'
        ? a.name.localeCompare(b.name)
        : b.name.localeCompare(a.name);
    }
    
    if (sortConfig.key === 'rating') {
      return sortConfig.direction === 'ascending'
        ? a.rating - b.rating
        : b.rating - a.rating;
    }
    
    if (sortConfig.key === 'date') {
      return sortConfig.direction === 'ascending'
        ? new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        : new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    }
    
    return 0;
  });

  const requestSort = (key: string) => {
    let direction = 'ascending';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'ascending') {
      direction = 'descending';
    }
    setSortConfig({ key, direction });
  };

  const viewDetails = (clinic: Clinic) => {
    setSelectedClinic(clinic);
    setShowDetailsModal(true);
  };

  const formatDate = (date: string) => {
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    }).format(new Date(date));
  };

  if (loading) {
    return <div className="text-center py-8">Loading...</div>;
  }

  if (error) {
    return <div className="text-center py-8 text-red-600">{error}</div>;
  }

  return (
    <div>
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold text-gray-800 mb-4 sm:mb-0">
          {t('admin.clinics')}
        </h1>
        <div className="relative">
          <input
            type="text"
            placeholder="Search clinics..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          />
          <Search size={18} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
        </div>
      </div>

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
            All Clinics
          </button>
          <button
            onClick={() => setCurrentTab('pending')}
            className={`py-4 px-1 border-b-2 font-medium text-sm ${
              currentTab === 'pending'
                ? 'border-primary-500 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Pending Approval
          </button>
          <button
            onClick={() => setCurrentTab('approved')}
            className={`py-4 px-1 border-b-2 font-medium text-sm ${
              currentTab === 'approved'
                ? 'border-primary-500 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Approved
          </button>
        </nav>
      </div>

      <div className="bg-white shadow-sm rounded-lg overflow-hidden border border-gray-200">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                <button 
                  onClick={() => requestSort('name')}
                  className="flex items-center focus:outline-none"
                >
                  Clinic Name
                  {sortConfig?.key === 'name' && (
                    sortConfig.direction === 'ascending' ? 
                    <ArrowUp size={14} className="ml-1" /> : 
                    <ArrowDown size={14} className="ml-1" />
                  )}
                </button>
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Location
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Veterinarian
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                <button 
                  onClick={() => requestSort('rating')}
                  className="flex items-center focus:outline-none"
                >
                  Rating
                  {sortConfig?.key === 'rating' && (
                    sortConfig.direction === 'ascending' ? 
                    <ArrowUp size={14} className="ml-1" /> : 
                    <ArrowDown size={14} className="ml-1" />
                  )}
                </button>
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                <button 
                  onClick={() => requestSort('date')}
                  className="flex items-center focus:outline-none"
                >
                  Date
                  {sortConfig?.key === 'date' && (
                    sortConfig.direction === 'ascending' ? 
                    <ArrowUp size={14} className="ml-1" /> : 
                    <ArrowDown size={14} className="ml-1" />
                  )}
                </button>
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {sortedClinics.length > 0 ? (
              sortedClinics.map((clinic) => (
                <tr key={clinic._id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="font-medium text-gray-900">{clinic.name}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center text-gray-600">
                      <MapPin size={16} className="mr-1 text-gray-400" />
                      {Array.isArray(clinic.location.coordinates) 
                        ? `${clinic.location.coordinates[1].toFixed(6)}, ${clinic.location.coordinates[0].toFixed(6)}`
                        : 'Invalid coordinates'}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-gray-600">
                    {clinic.vet}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <Star size={16} className="text-yellow-400 mr-1" />
                      <span>{clinic.rating}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-gray-600">
                    {formatDate(clinic.createdAt)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {clinic.approved ? (
                      <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                        Approved
                      </span>
                    ) : (
                      <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-yellow-100 text-yellow-800">
                        Pending
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex justify-end space-x-3">
                      <button
                        onClick={() => viewDetails(clinic)}
                        className="text-primary-600 hover:text-primary-900"
                      >
                        <Info size={18} />
                      </button>
                      {!clinic.approved && (
                        <button
                          onClick={() => handleApproval(clinic._id, true)}
                          className="text-green-600 hover:text-green-900"
                        >
                          <Check size={18} />
                        </button>
                      )}
                      {clinic.approved && (
                        <button
                          onClick={() => handleApproval(clinic._id, false)}
                          className="text-red-600 hover:text-red-900"
                        >
                          <X size={18} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={7} className="px-6 py-4 text-center text-gray-500">
                  No clinics found matching your criteria.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {showDetailsModal && selectedClinic && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-start">
                <h2 className="text-xl font-bold text-gray-800">{selectedClinic.name}</h2>
                <button
                  onClick={() => setShowDetailsModal(false)}
                  className="text-gray-400 hover:text-gray-500"
                >
                  <X size={20} />
                </button>
              </div>
              
              <div className="mt-6 space-y-4">
                <div className="flex items-start">
                  <MapPin size={20} className="text-gray-400 mt-1 mr-3" />
                  <div>
                    <p className="text-sm text-gray-500">Location</p>
                    <p className="font-medium">
                      <div className="flex items-center text-gray-600">
                        <MapPin size={16} className="mr-1 text-gray-400" />
                        {selectedClinic?.location?.coordinates && Array.isArray(selectedClinic.location.coordinates) 
                          ? `${selectedClinic.location.coordinates[1].toFixed(6)}, ${selectedClinic.location.coordinates[0].toFixed(6)}`
                          : 'Invalid coordinates'}
                      </div>
                    </p>
                  </div>
                </div>
                
                <div className="flex items-start">
                  <Phone size={20} className="text-gray-400 mt-1 mr-3" />
                  <div>
                    <p className="text-sm text-gray-500">Contact</p>
                    <p className="font-medium">{selectedClinic.phone}</p>
                    <p className="text-gray-600">{selectedClinic.email}</p>
                  </div>
                </div>
                
                <div className="flex items-start">
                  <Star size={20} className="text-yellow-400 mt-1 mr-3" />
                  <div>
                    <p className="text-sm text-gray-500">Rating</p>
                    <div className="flex items-center">
                      <span className="font-medium mr-2">{selectedClinic.rating}</span>
                      <div className="text-yellow-400">
                        {'★'.repeat(Math.floor(selectedClinic.rating))}
                        {selectedClinic.rating % 1 > 0 ? '½' : ''}
                      </div>
                    </div>
                  </div>
                </div>
                
                <div>
                  <p className="text-sm text-gray-500">Veterinarian</p>
                  <p className="font-medium">{selectedClinic.vet}</p>
                </div>
                
                <div>
                  <p className="text-sm text-gray-500">Application Date</p>
                  <p className="font-medium">{formatDate(selectedClinic.createdAt)}</p>
                </div>
                
                <div>
                  <p className="text-sm text-gray-500">Status</p>
                  {selectedClinic.approved ? (
                    <span className="px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                      Approved
                    </span>
                  ) : (
                    <span className="px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-yellow-100 text-yellow-800">
                      Pending
                    </span>
                  )}
                </div>
              </div>
              
              <div className="mt-8 flex justify-end space-x-4">
                <button
                  onClick={() => setShowDetailsModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                >
                  Close
                </button>
                {!selectedClinic.approved ? (
                  <button
                    onClick={() => {
                      handleApproval(selectedClinic._id, true);
                      setShowDetailsModal(false);
                    }}
                    className="px-4 py-2 bg-green-600 rounded-md text-white hover:bg-green-700"
                  >
                    Approve
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      handleApproval(selectedClinic._id, false);
                      setShowDetailsModal(false);
                    }}
                    className="px-4 py-2 bg-red-600 rounded-md text-white hover:bg-red-700"
                  >
                    Revoke Approval
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ClinicsManagement;