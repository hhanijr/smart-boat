import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { AlertCircle } from 'lucide-react';

const NotFoundPage = () => {
  const { t } = useTranslation();

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4">
      <div className="text-center max-w-md">
        <div className="flex justify-center mb-6">
          <AlertCircle size={80} className="text-primary-500" />
        </div>
        <h1 className="text-6xl font-bold text-gray-800 mb-4">404</h1>
        <h2 className="text-2xl font-semibold text-gray-700 mb-4">
          {t('general.notFound')}
        </h2>
        <p className="text-gray-600 mb-8">
          We couldn't find the page you're looking for. The page might have been removed or the URL might be incorrect.
        </p>
        <Link
          to="/"
          className="px-6 py-3 bg-primary-600 text-white rounded-md font-medium hover:bg-primary-700 transition-colors inline-block"
        >
          {t('general.backToHome')}
        </Link>
      </div>
    </div>
  );
};

export default NotFoundPage;