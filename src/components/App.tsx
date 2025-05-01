import React, { useEffect } from 'react';
import { API_CONFIG } from '../config/api';

const ApiDebug = () => {
  useEffect(() => {
    console.log('API Configuration:', {
      baseURL: API_CONFIG.baseURL,
      endpoints: API_CONFIG.endpoints,
      environment: import.meta.env.MODE,
      apiUrl: import.meta.env.VITE_API_URL
    });
  }, []);

  return null;
};

export default function App() {
  return (
    <>
      {import.meta.env.DEV && <ApiDebug />}
      {/* ... rest of your app ... */}
    </>
  );
} 