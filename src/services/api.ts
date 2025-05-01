import axios, { type AxiosError, type AxiosInstance, type AxiosResponse } from 'axios';

// Create axios instance
const api: AxiosInstance = axios.create({
  baseURL: '/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true
});

// Response interceptor
api.interceptors.response.use(
  (response: AxiosResponse) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      // Handle unauthorized access
      localStorage.removeItem('token');
      window.location.href = '/login';
    } else if (error.response?.status === 429) {
      console.warn('Rate limit exceeded. Please try again later.');
    } else if (error.code === 'ECONNREFUSED') {
      console.error('Connection refused: Server is not running or not accessible. Please check if the server is running on port 5000.');
    } else if (error.response) {
      console.error('Server responded with error:', error.response.status, error.response.data);
    } else if (error.request) {
      console.error('No response received from server. Please check your network connection.');
    } else {
      console.error('Request error:', error.message);
    }
    return Promise.reject(error);
  }
);

// Check server connection
export const checkConnection = async (): Promise<boolean> => {
  try {
    const response = await api.get('/health');
    return response.status === 200;
  } catch (error: any) {
    if (error?.code === 'ECONNREFUSED') {
      console.error('Connection check failed: Server is not running or not accessible. Please check if the server is running on port 5000.');
    } else if (error?.response) {
      console.error('Connection check failed: Server responded with status', error.response.status);
    } else if (error?.request) {
      console.error('Connection check failed: No response received from server. Please check your network connection.');
    } else {
      console.error('Connection check failed:', error?.message || 'Unknown error');
    }
    return false;
  }
};

// Boat API
export const boatApi = {
  getStatus: () => api.get('/boat/status'),
  updateSettings: (settings: any) => api.patch('/boat/settings', settings)
};

// Clinic API
export const clinicApi = {
  getAll: () => api.get('/clinics'),
  getNearby: (lat: number, lng: number, maxDistance: number) => 
    api.get(`/clinics/nearby?lat=${lat}&lng=${lng}&maxDistance=${maxDistance}`),
  approve: (id: string, approved: boolean) => 
    api.patch(`/clinics/${id}/approve`, { approved }),
  addRating: (id: string, rating: number, comment?: string) => 
    api.post(`/clinics/${id}/ratings`, { rating, comment })
};

// Donation API
export const donationApi = {
  create: (data: any) => api.post('/donations', data),
  getAll: () => api.get('/donations')
};

// Volunteer API
export const volunteerApi = {
  apply: (data: any) => api.post('/volunteers', data),
  getAll: () => api.get('/volunteers'),
  checkEmail: (email: string) => api.get(`/volunteers/check-email?email=${email}`)
};

export default api;