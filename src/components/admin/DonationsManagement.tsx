import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Search, DollarSign, ArrowUp, ArrowDown, Check, X } from 'lucide-react';

// Mock data for donations
const mockDonations = [
  {
    id: 1,
    donor: {
      name: 'John Smith',
      email: 'john.smith@example.com'
    },
    amount: 100,
    currency: 'USD',
    paymentType: 'one-time',
    paymentMethod: 'credit_card',
    status: 'completed',
    createdAt: new Date('2024-02-15')
  },
  {
    id: 2,
    donor: {
      name: 'Sarah Johnson',
      email: 'sarah.j@example.com'
    },
    amount: 50,
    currency: 'USD',
    paymentType: 'monthly',
    paymentMethod: 'paypal',
    status: 'pending',
    createdAt: new Date('2024-02-18')
  },
  {
    id: 3,
    donor: {
      name: 'Michael Brown',
      email: 'michael.b@example.com'
    },
    amount: 250,
    currency: 'USD',
    paymentType: 'one-time',
    paymentMethod: 'credit_card',
    status: 'completed',
    createdAt: new Date('2024-02-16')
  }
];

const DonationsManagement = () => {
  const { t } = useTranslation();
  const [donations, setDonations] = useState(mockDonations);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentTab, setCurrentTab] = useState('all');
  const [sortConfig, setSortConfig] = useState<{ key: string; direction: string } | null>(null);

  // Filter donations based on search and tab
  const filteredDonations = donations.filter(donation => {
    const matchesSearch = 
      donation.donor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      donation.donor.email.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (currentTab === 'all') return matchesSearch;
    if (currentTab === 'pending') return matchesSearch && donation.status === 'pending';
    if (currentTab === 'completed') return matchesSearch && donation.status === 'completed';
    return false;
  });

  // Sort donations
  const sortedDonations = [...filteredDonations].sort((a, b) => {
    if (!sortConfig) return 0;
    
    if (sortConfig.key === 'amount') {
      return sortConfig.direction === 'ascending'
        ? a.amount - b.amount
        : b.amount - a.amount;
    }
    
    if (sortConfig.key === 'date') {
      return sortConfig.direction === 'ascending'
        ? a.createdAt.getTime() - b.createdAt.getTime()
        : b.createdAt.getTime() - a.createdAt.getTime();
    }
    
    return 0;
  });

  // Handle sort
  const requestSort = (key: string) => {
    let direction = 'ascending';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'ascending') {
      direction = 'descending';
    }
    setSortConfig({ key, direction });
  };

  // Format currency
  const formatCurrency = (amount: number, currency: string) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency
    }).format(amount);
  };

  // Format date
  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    }).format(date);
  };

  return (
    <div>
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold text-gray-800 mb-4 sm:mb-0">
          {t('admin.donations')}
        </h1>
        <div className="relative">
          <input
            type="text"
            placeholder="Search donations..."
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
              <p className="text-sm text-gray-500">Total Donations</p>
              <h3 className="text-2xl font-bold text-gray-800">
                {formatCurrency(
                  donations.reduce((sum, donation) => sum + donation.amount, 0),
                  'USD'
                )}
              </h3>
            </div>
            <div className="p-3 bg-primary-50 rounded-full">
              <DollarSign size={20} className="text-primary-600" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Monthly Recurring</p>
              <h3 className="text-2xl font-bold text-gray-800">
                {formatCurrency(
                  donations
                    .filter(d => d.paymentType === 'monthly')
                    .reduce((sum, donation) => sum + donation.amount, 0),
                  'USD'
                )}
              </h3>
            </div>
            <div className="p-3 bg-success-50 rounded-full">
              <DollarSign size={20} className="text-success-600" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Pending Amount</p>
              <h3 className="text-2xl font-bold text-gray-800">
                {formatCurrency(
                  donations
                    .filter(d => d.status === 'pending')
                    .reduce((sum, donation) => sum + donation.amount, 0),
                  'USD'
                )}
              </h3>
            </div>
            <div className="p-3 bg-warning-50 rounded-full">
              <DollarSign size={20} className="text-warning-600" />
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
            All Donations
          </button>
          <button
            onClick={() => setCurrentTab('pending')}
            className={`py-4 px-1 border-b-2 font-medium text-sm ${
              currentTab === 'pending'
                ? 'border-primary-500 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Pending
          </button>
          <button
            onClick={() => setCurrentTab('completed')}
            className={`py-4 px-1 border-b-2 font-medium text-sm ${
              currentTab === 'completed'
                ? 'border-primary-500 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Completed
          </button>
        </nav>
      </div>

      {/* Donations Table */}
      <div className="bg-white shadow-sm rounded-lg overflow-hidden border border-gray-200">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Donor
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                <button 
                  onClick={() => requestSort('amount')}
                  className="flex items-center focus:outline-none"
                >
                  Amount
                  {sortConfig?.key === 'amount' && (
                    sortConfig.direction === 'ascending' ? 
                    <ArrowUp size={14} className="ml-1" /> : 
                    <ArrowDown size={14} className="ml-1" />
                  )}
                </button>
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Type
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Payment Method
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
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {sortedDonations.map((donation) => (
              <tr key={donation.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="font-medium text-gray-900">{donation.donor.name}</div>
                  <div className="text-sm text-gray-500">{donation.donor.email}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm font-medium text-gray-900">
                    {formatCurrency(donation.amount, donation.currency)}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                    donation.paymentType === 'monthly' 
                      ? 'bg-blue-100 text-blue-800'
                      : 'bg-gray-100 text-gray-800'
                  }`}>
                    {donation.paymentType === 'monthly' ? 'Monthly' : 'One-time'}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {donation.paymentMethod === 'credit_card' ? 'Credit Card' : 
                   donation.paymentMethod === 'paypal' ? 'PayPal' : 
                   'Bank Transfer'}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {formatDate(donation.createdAt)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                    donation.status === 'completed'
                      ? 'bg-green-100 text-green-800'
                      : donation.status === 'pending'
                      ? 'bg-yellow-100 text-yellow-800'
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {donation.status.charAt(0).toUpperCase() + donation.status.slice(1)}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default DonationsManagement;