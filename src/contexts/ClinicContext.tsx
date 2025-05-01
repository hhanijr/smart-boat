import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { clinicApi } from '../services/api';

interface Clinic {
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
}

interface ClinicContextType {
  clinics: Clinic[];
  loading: boolean;
  error: Error | null;
  fetchClinics: () => Promise<void>;
  getNearby: (lat: number, lng: number, maxDistance: number) => Promise<Clinic[]>;
  approveClinic: (id: string, approved: boolean) => Promise<void>;
  addRating: (id: string, rating: number, comment?: string) => Promise<void>;
}

const ClinicContext = createContext<ClinicContextType | undefined>(undefined);

export function useClinic() {
  const context = useContext(ClinicContext);
  if (context === undefined) {
    throw new Error('useClinic must be used within a ClinicProvider');
  }
  return context;
}

interface ClinicProviderProps {
  children: ReactNode;
}

export function ClinicProvider({ children }: ClinicProviderProps) {
  const [clinics, setClinics] = useState<Clinic[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchClinics = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Add timeout to prevent infinite loading
      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error('Request timeout - Server might be down')), 5000);
      });
      
      const fetchPromise = clinicApi.getAll();
      const response = await Promise.race([fetchPromise, timeoutPromise]) as { data?: { docs?: Clinic[] } | Clinic[] };
      
      if (!response) {
        throw new Error('No response from server');
      }
      
      // Handle both possible response formats
      const clinicsData = Array.isArray(response.data) 
        ? response.data 
        : response.data?.docs || [];
      
      setClinics(clinicsData);
    } catch (err) {
      console.error('Failed to fetch clinics:', err);
      let errorMessage = 'Failed to fetch clinics';
      
      if (err instanceof Error) {
        if (err.message.includes('timeout')) {
          errorMessage = 'Server is not responding - Please check if the backend server is running';
        } else if (err.message.includes('Network Error')) {
          errorMessage = 'Network error - Unable to connect to the server. Please check your connection and ensure the backend is running.';
        } else if (err.message.includes('Server error')) {
          errorMessage = 'Server error - Please try again later or contact support if the problem persists';
        }
        setError(new Error(errorMessage));
      } else {
        setError(new Error('An unexpected error occurred while fetching clinics'));
      }
      
      setClinics([]); // Ensure clinics is always an array
    } finally {
      setLoading(false);
    }
  };

  const getNearby = async (lat: number, lng: number, maxDistance: number) => {
    try {
      const response = await clinicApi.getNearby(lat, lng, maxDistance);
      return response.data || [];
    } catch (err) {
      console.error('Failed to fetch nearby clinics:', err);
      throw new Error('Failed to fetch nearby clinics - Please check your connection');
    }
  };

  const approveClinic = async (id: string, approved: boolean) => {
    try {
      await clinicApi.approve(id, approved);
      setClinics(clinics.map(clinic => 
        clinic._id === id ? { ...clinic, approved } : clinic
      ));
    } catch (err) {
      console.error('Failed to update clinic approval:', err);
      throw new Error('Failed to update clinic approval - Please try again');
    }
  };

  const addRating = async (id: string, rating: number, comment?: string) => {
    try {
      const response = await clinicApi.addRating(id, rating, comment);
      setClinics(clinics.map(clinic =>
        clinic._id === id ? response.data : clinic
      ));
    } catch (err) {
      console.error('Failed to add rating:', err);
      throw new Error('Failed to add rating - Please try again');
    }
  };

  useEffect(() => {
    fetchClinics();
  }, []);

  return (
    <ClinicContext.Provider
      value={{
        clinics,
        loading,
        error,
        fetchClinics,
        getNearby,
        approveClinic,
        addRating
      }}
    >
      {children}
    </ClinicContext.Provider>
  );
}