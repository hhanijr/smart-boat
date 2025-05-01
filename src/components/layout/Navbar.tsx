import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Menu, X, Globe, Moon, Sun, Ship } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

const Navbar = () => {
  const { t, i18n } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, user, logout } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('theme') === 'dark' ||
        (!localStorage.getItem('theme') && window.matchMedia('(prefers-color-scheme: dark)').matches);
    }
    return false;
  });

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setIsMenuOpen(false);
  }, [location]);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDarkMode]);

  const toggleDarkMode = () => {
    setIsDarkMode(!isDarkMode);
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const navLinks = [
    { name: t('nav.home'), path: '/' },
    { name: t('nav.about'), path: '/about' },
    { name: t('nav.volunteer'), path: '/volunteer' },
    { name: t('nav.donate'), path: '/donate' },
    { name: t('nav.liveStream'), path: '/live-stream' },
    { name: t('nav.statistics'), path: '/statistics' },
  ];

  return (
    <header
      className={`fixed top-0 w-full z-50 transition-all duration-500 overflow-hidden ${
        isScrolled 
          ? 'bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg shadow-lg'
          : 'bg-transparent'
      }`}
    >
      {/* Internal Glowing Elements */}
      <div className="absolute left-1/4 top-1/2 -translate-y-1/2 w-32 h-32 bg-[#40E0D0] rounded-full mix-blend-multiply filter blur-[32px] animate-pulse opacity-50"></div>
      <div className="absolute left-1/2 top-1/2 -translate-y-1/2 w-32 h-32 bg-[#87CEEB] rounded-full mix-blend-multiply filter blur-[32px] animate-pulse opacity-50 animation-delay-1000"></div>
      <div className="absolute right-1/4 top-1/2 -translate-y-1/2 w-32 h-32 bg-[#FFA500] rounded-full mix-blend-multiply filter blur-[32px] animate-pulse opacity-50 animation-delay-2000"></div>

      <div className="absolute inset-0 bg-gradient-to-r from-[#40E0D0] via-[#87CEEB] to-[#FFA500] dark:from-[#2C7A7B] dark:via-[#2B6CB0] dark:to-[#C05621] animate-gradient bg-[length:200%_auto] opacity-10"></div>
      <div className="absolute inset-0 bg-white/60 dark:bg-gray-900/60 backdrop-blur-sm"></div>
      
      <nav className="container mx-auto px-4 relative">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link
            to="/"
            className="flex items-center space-x-2 relative z-10 group"
          >
            <div className="relative">
              <Ship size={32} className="text-[#40E0D0] transform transition-all duration-300 group-hover:rotate-12 group-hover:scale-110 dark:text-[#2C7A7B]" />
              <div className="absolute inset-0 bg-[#40E0D0]/20 dark:bg-[#2C7A7B]/20 blur-lg animate-pulse-glow"></div>
            </div>
            <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-[#40E0D0] to-[#87CEEB] dark:from-[#2C7A7B] dark:to-[#2B6CB0] group-hover:scale-105 transition-transform">
              {t('general.appName')}
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-1">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all relative group overflow-hidden ${
                  location.pathname === link.path
                    ? 'text-[#40E0D0] dark:text-[#2C7A7B]'
                    : 'text-gray-700 dark:text-gray-300 hover:text-[#40E0D0] dark:hover:text-[#2C7A7B]'
                }`}
              >
                <span className="relative z-10">{link.name}</span>
                <div className="absolute inset-0 bg-gradient-to-r from-[#40E0D0]/10 to-[#87CEEB]/10 dark:from-[#2C7A7B]/10 dark:to-[#2B6CB0]/10 transform scale-x-0 group-hover:scale-x-100 transition-transform origin-left"></div>
                <div className="absolute bottom-0 left-0 h-0.5 w-full bg-gradient-to-r from-[#40E0D0] to-[#87CEEB] dark:from-[#2C7A7B] dark:to-[#2B6CB0] transform scale-x-0 group-hover:scale-x-100 transition-transform origin-left"></div>
              </Link>
            ))}
          </div>

          {/* Action Buttons */}
          <div className="flex items-center space-x-2">
            <button
              onClick={() => i18n.changeLanguage(i18n.language === 'en' ? 'ar' : 'en')}
              className="p-2 rounded-lg bg-gradient-to-r from-[#40E0D0]/10 to-[#87CEEB]/10 dark:from-[#2C7A7B]/10 dark:to-[#2B6CB0]/10 hover:from-[#40E0D0]/20 hover:to-[#87CEEB]/20 dark:hover:from-[#2C7A7B]/20 dark:hover:to-[#2B6CB0]/20 transition-all duration-300"
              aria-label="Toggle language"
            >
              <Globe size={20} className="text-[#40E0D0] dark:text-[#2C7A7B]" />
            </button>

            <button
              onClick={toggleDarkMode}
              className="p-2 rounded-lg bg-gradient-to-r from-[#40E0D0]/10 to-[#87CEEB]/10 dark:from-[#2C7A7B]/10 dark:to-[#2B6CB0]/10 hover:from-[#40E0D0]/20 hover:to-[#87CEEB]/20 dark:hover:from-[#2C7A7B]/20 dark:hover:to-[#2B6CB0]/20 transition-all duration-300"
              aria-label="Toggle dark mode"
            >
              {isDarkMode ? (
                <Sun size={20} className="text-[#40E0D0] dark:text-[#2C7A7B]" />
              ) : (
                <Moon size={20} className="text-[#40E0D0] dark:text-[#2C7A7B]" />
              )}
            </button>

            {isAuthenticated ? (
              <div className="relative group">
                <button 
                  onClick={() => navigate('/admin')}
                  className="px-4 py-2 rounded-lg bg-gradient-to-r from-[#40E0D0]/10 to-[#87CEEB]/10 dark:from-[#2C7A7B]/10 dark:to-[#2B6CB0]/10 hover:from-[#40E0D0]/20 hover:to-[#87CEEB]/20 dark:hover:from-[#2C7A7B]/20 dark:hover:to-[#2B6CB0]/20 transition-all duration-300 flex items-center space-x-2"
                >
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{t('nav.dashboard')}</span>
                </button>
                <div className="absolute right-0 mt-2 w-48 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 transform group-hover:translate-y-0 translate-y-2">
                  <div className="p-2 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 backdrop-blur-lg">
                    <div className="px-4 py-2 text-sm text-gray-600 dark:text-gray-400 border-b border-gray-200 dark:border-gray-700">
                      {user?.email}
                    </div>
                    <Link
                      to="/admin"
                      className="block px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-[#40E0D0]/10 dark:hover:bg-[#2C7A7B]/10 rounded-md transition-colors"
                    >
                      {t('nav.dashboard')}
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="w-full text-left px-4 py-2 text-sm text-[#FF6B6B] hover:bg-[#FF6B6B]/10 rounded-md transition-colors"
                    >
                      {t('nav.logout')}
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <Link
                to="/login"
                className="px-4 py-2 rounded-lg bg-gradient-to-r from-[#40E0D0] to-[#87CEEB] dark:from-[#2C7A7B] dark:to-[#2B6CB0] text-white font-medium hover:shadow-lg hover:scale-105 transition-all duration-300"
              >
                {t('nav.login')}
              </Link>
            )}

            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="p-2 rounded-lg bg-gradient-to-r from-[#40E0D0]/10 to-[#87CEEB]/10 dark:from-[#2C7A7B]/10 dark:to-[#2B6CB0]/10 hover:from-[#40E0D0]/20 hover:to-[#87CEEB]/20 dark:hover:from-[#2C7A7B]/20 dark:hover:to-[#2B6CB0]/20 transition-all duration-300 md:hidden"
              aria-label="Menu"
            >
              {isMenuOpen ? (
                <X size={24} className="text-[#40E0D0] dark:text-[#2C7A7B]" />
              ) : (
                <Menu size={24} className="text-[#40E0D0] dark:text-[#2C7A7B]" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        <div className={`md:hidden transition-all duration-300 ${isMenuOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0 pointer-events-none'}`}>
          <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg mt-2 py-3 px-2 rounded-lg border border-gray-200 dark:border-gray-700 shadow-lg">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`block px-4 py-2 rounded-lg text-sm font-medium transition-all relative overflow-hidden ${
                  location.pathname === link.path
                    ? 'bg-gradient-to-r from-[#40E0D0]/20 to-[#87CEEB]/20 dark:from-[#2C7A7B]/20 dark:to-[#2B6CB0]/20 text-[#40E0D0] dark:text-[#2C7A7B]'
                    : 'text-gray-700 dark:text-gray-300 hover:bg-gradient-to-r hover:from-[#40E0D0]/10 hover:to-[#87CEEB]/10 dark:hover:from-[#2C7A7B]/10 dark:hover:to-[#2B6CB0]/10'
                }`}
                onClick={() => setIsMenuOpen(false)}
              >
                {link.name}
              </Link>
            ))}
          </div>
        </div>
      </nav>
    </header>
  );
};

export default Navbar;