import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { 
  LayoutDashboard, 
  Users, 
  UserPlus, 
  DollarSign, 
  Ship, 
  Video, 
  Bell, 
  Settings,
  Menu,
  X
} from 'lucide-react';

const AdminSidebar = () => {
  const { t } = useTranslation();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const menuItems = [
    {
      path: '/admin',
      name: t('admin.dashboard'),
      icon: <LayoutDashboard size={20} />
    },
    {
      path: '/admin/clinics',
      name: t('admin.clinics'),
      icon: <Users size={20} />
    },
    {
      path: '/admin/volunteers',
      name: t('admin.volunteers'),
      icon: <UserPlus size={20} />
    },
    {
      path: '/admin/donations',
      name: t('admin.donations'),
      icon: <DollarSign size={20} />
    },
    {
      path: '/admin/boat',
      name: t('admin.boatControl'),
      icon: <Ship size={20} />
    },
    {
      path: '/admin/live-stream',
      name: t('admin.liveStream'),
      icon: <Video size={20} />
    },
    {
      path: '/admin/notifications',
      name: t('admin.notifications'),
      icon: <Bell size={20} />
    },
    {
      path: '/admin/admins',
      name: t('admin.admins'),
      icon: <Settings size={20} />
    }
  ];

  return (
    <>
      {/* Mobile Menu Toggle */}
      <div className="md:hidden p-4 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="flex items-center p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700"
        >
          {mobileMenuOpen ? <X size={24} className="text-gray-600 dark:text-gray-300" /> : <Menu size={24} className="text-gray-600 dark:text-gray-300" />}
          <span className="ml-2 font-medium text-gray-700 dark:text-gray-200">Menu</span>
        </button>
      </div>
      
      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden absolute top-16 left-0 right-0 bg-white dark:bg-gray-800 z-50 shadow-lg">
          <div className="py-2">
            {menuItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center py-3 px-4 ${
                  location.pathname === item.path
                    ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400 border-r-4 border-primary-500 dark:border-primary-400'
                    : 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
                }`}
                onClick={() => setMobileMenuOpen(false)}
              >
                <span className="mr-3">{item.icon}</span>
                <span>{item.name}</span>
              </Link>
            ))}
          </div>
        </div>
      )}
      
      {/* Desktop Sidebar */}
      <aside className="hidden md:block w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 h-[calc(100vh-4rem)] sticky top-16">
        <div className="py-8 px-6">
          <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-6">
            {t('admin.dashboard')}
          </h2>
          <nav className="space-y-1">
            {menuItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center py-3 px-4 rounded-md transition-colors ${
                  location.pathname === item.path
                    ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400'
                    : 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
                }`}
              >
                <span className="mr-3">{item.icon}</span>
                <span>{item.name}</span>
              </Link>
            ))}
          </nav>
        </div>
      </aside>
    </>
  );
};

export default AdminSidebar;