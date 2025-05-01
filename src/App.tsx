import { useEffect, useState, lazy, Suspense } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AlertTriangle } from 'lucide-react';
import { AnimatePresence } from 'framer-motion';
import axiosInstance from './config/api';

// Layout components
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import ScrollToTop from './components/utils/ScrollToTop';
import PageTransition from './components/layout/PageTransition';
import LoadingOverlay from './components/layout/LoadingOverlay';

// Lazy loaded pages
const HomePage = lazy(() => import('./pages/HomePage'));
const AboutPage = lazy(() => import('./pages/AboutPage'));
const VolunteerPage = lazy(() => import('./pages/VolunteerPage'));
const DonatePage = lazy(() => import('./pages/DonatePage'));
const LiveStreamPage = lazy(() => import('./pages/LiveStreamPage'));
const StatisticsPage = lazy(() => import('./pages/StatisticsPage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

// Context providers
import { BoatDataProvider } from '@/contexts/BoatDataContext';
import { AuthProvider } from '@/contexts/AuthContext';
import { ClinicProvider } from '@/contexts/ClinicContext';

// Error Boundary
import ErrorBoundary from './components/utils/ErrorBoundary';

interface HealthCheckResponse {
  status: string;
  timestamp: string;
  services: {
    database: string;
    websocket: string;
    stream: string;
  };
}

function App() {
  const { i18n } = useTranslation();
  const location = useLocation();
  const [isRTL, setIsRTL] = useState(i18n.language === 'ar');
  const [connectionError, setConnectionError] = useState<Error | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    document.documentElement.dir = isRTL ? 'rtl' : 'ltr';
    document.documentElement.lang = i18n.language;
  }, [isRTL, i18n.language]);

  useEffect(() => {
    setIsRTL(i18n.language === 'ar');
  }, [i18n.language]);

  useEffect(() => {
    const verifyConnection = async () => {
      try {
        const response = await axiosInstance.get('/api/health');
        const data: HealthCheckResponse = response.data;
        
        if (data.status !== 'ok' && data.status !== 'warning') {
          throw new Error('Server reported unhealthy status');
        }
        
        // Check individual services with more flexible conditions
        if (!data.services.database || data.services.database === 'disconnected') {
          throw new Error('Database connection is not available');
        }
        if (!data.services.websocket || data.services.websocket === 'inactive') {
          throw new Error('WebSocket service is not active');
        }
        
        console.log('Server health check passed:', data);
        setConnectionError(null);
      } catch (error) {
        console.error('Server health check failed:', error);
        setConnectionError(error instanceof Error ? error : new Error('Unknown error occurred'));
      } finally {
        setIsLoading(false);
      }
    };

    // Verify connection on mount and every 30 seconds
    verifyConnection();
    const interval = setInterval(verifyConnection, 30000);

    return () => clearInterval(interval);
  }, []);

  if (isLoading) {
    return <LoadingOverlay />;
  }

  return (
    <ErrorBoundary>
      <AuthProvider>
        <BoatDataProvider>
          <ClinicProvider>
            <div className={`min-h-screen flex flex-col bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 ${isRTL ? 'font-arabic' : ''}`}>
              <Navbar />
              {connectionError && (
                <div className="bg-error-50 dark:bg-error-900/50 border-l-4 border-error-500 p-4" role="alert">
                  <div className="flex items-center">
                    <AlertTriangle className="text-error-500 mr-2" aria-hidden="true" />
                    <div>
                      <p className="text-error-700 dark:text-error-200 font-medium">
                        Unable to connect to the server
                      </p>
                      {process.env.NODE_ENV === 'development' && (
                        <p className="text-error-600 dark:text-error-300 text-sm mt-1">
                          {connectionError.message}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )}
              <main className="flex-grow">
                <ScrollToTop />
                <AnimatePresence mode="wait">
                  <PageTransition key={location.pathname}>
                    <Suspense fallback={<LoadingOverlay />}>
                      <Routes>
                        <Route path="/" element={<HomePage />} />
                        <Route path="/about" element={<AboutPage />} />
                        <Route path="/volunteer" element={<VolunteerPage />} />
                        <Route path="/donate" element={<DonatePage />} />
                        <Route path="/live-stream" element={<LiveStreamPage />} />
                        <Route path="/statistics" element={<StatisticsPage />} />
                        <Route path="/login" element={<LoginPage />} />
                        <Route path="/admin/*" element={<AdminDashboard />} />
                        <Route path="*" element={<NotFoundPage />} />
                      </Routes>
                    </Suspense>
                  </PageTransition>
                </AnimatePresence>
              </main>
              <Footer />
            </div>
          </ClinicProvider>
        </BoatDataProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}

export default App;
