import { useEffect, useState } from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import AdminSidebar from '../../components/admin/AdminSidebar';
import AdminOverview from '../../components/admin/AdminOverview';
import ClinicsManagement from '../../components/admin/ClinicsManagement';
import VolunteersManagement from '../../components/admin/VolunteersManagement';
import DonationsManagement from '../../components/admin/DonationsManagement';
import BoatControl from '../../components/admin/BoatControl';
import NotificationsManagement from '../../components/admin/NotificationsManagement';
import AdminsManagement from '../../components/admin/AdminsManagement';
import LoadingOverlay from '../../components/layout/LoadingOverlay';

const AdminDashboard = () => {
  const { isAuthenticated, user, loading } = useAuth();
  const navigate = useNavigate();
  const [pageLoading, setPageLoading] = useState(true);

  useEffect(() => {
    const initializeDashboard = async () => {
      try {
        if (!loading && !isAuthenticated) {
          navigate('/login');
          return;
        }

        if (user?.role !== 'admin') {
          navigate('/');
          return;
        }

        setPageLoading(false);
      } catch (error) {
        console.error('Dashboard initialization error:', error);
        navigate('/login');
      }
    };

    initializeDashboard();
  }, [isAuthenticated, loading, user, navigate]);

  if (loading || pageLoading) {
    return <LoadingOverlay />;
  }

  if (!isAuthenticated || (user && user.role !== 'admin')) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="flex flex-col md:flex-row">
        <AdminSidebar />
        <main className="flex-1 p-6 mt-16">
          <Routes>
            <Route path="/" element={<AdminOverview />} />
            <Route path="/clinics" element={<ClinicsManagement />} />
            <Route path="/volunteers" element={<VolunteersManagement />} />
            <Route path="/donations" element={<DonationsManagement />} />
            <Route path="/boat" element={<BoatControl />} />
            <Route path="/notifications" element={<NotificationsManagement />} />
            <Route path="/admins" element={<AdminsManagement />} />
            <Route path="*" element={<Navigate to="/admin" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;