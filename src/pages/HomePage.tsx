import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Trash2, Heart, Wind, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useBoatData } from '../contexts/BoatDataContext';
import InteractiveMap from '../components/map/InteractiveMap';
import StatsCard from '../components/home/StatsCard';
import AwarenessCard from '../components/home/AwarenessCard';

const HomePage = () => {
  const { t } = useTranslation();
  const { boatData } = useBoatData();
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(true);
    }, 300);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="pt-16">
      {/* Hero Section */}
      <section
        className="relative h-[80vh] bg-cover bg-center flex items-center"
        style={{
          backgroundImage:
            'linear-gradient(rgba(0, 0, 0, 0.6), rgba(0, 0, 0, 0.6)), url(https://images.pexels.com/photos/1776134/pexels-photo-1776134.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2)',
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-black/30 to-black/60 dark:from-black/50 dark:to-black/80" />
        <div className={`container mx-auto px-4 text-white relative transition-opacity duration-700 ${isVisible ? 'opacity-100' : 'opacity-0'}`}>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-6 max-w-4xl">
            {t('home.heroTitle')}
          </h1>
          <p className="text-xl md:text-2xl mb-8 max-w-2xl text-gray-200">
            {t('home.heroSubtitle')}
          </p>
          <div className="flex flex-col sm:flex-row gap-4">
            <Link
              to="/volunteer"
              className="px-8 py-3 bg-primary-600 hover:bg-primary-700 text-white font-semibold rounded-md transition-all duration-300 transform hover:scale-105 hover:shadow-lg"
            >
              {t('nav.volunteer')}
            </Link>
            <Link
              to="/donate"
              className="px-8 py-3 bg-white/10 backdrop-blur-sm hover:bg-white/20 text-white font-semibold rounded-md transition-all duration-300 transform hover:scale-105 hover:shadow-lg border border-white/30"
            >
              {t('nav.donate')}
            </Link>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-gray-50 dark:bg-gray-900">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12 text-gray-800 dark:text-white">
            {t('home.statsTitle')}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <StatsCard 
              icon={<Trash2 size={32} className="text-primary-500 dark:text-primary-400" />}
              title={t('home.wasteCollected')}
              value={boatData?.wasteCollected ? `${boatData.wasteCollected} kg` : '1,250 kg'}
              description="Plastic, metal, and other debris removed from our oceans"
            />
            <StatsCard 
              icon={<Heart size={32} className="text-error-500 dark:text-error-400" />}
              title={t('home.creaturesRescued')}
              value={boatData?.creaturesRescued?.toString() || '342'}
              description="Marine animals saved from pollution and debris"
            />
            <StatsCard 
              icon={<Wind size={32} className="text-success-500 dark:text-success-400" />}
              title={t('home.emissionReduction')}
              value={boatData?.emissionReduction ? `${boatData.emissionReduction} tons` : '58 tons'}
              description="CO₂ equivalent emissions reduced through our operations"
            />
          </div>
        </div>
      </section>

      {/* Awareness Section */}
      <section className="py-16 bg-white dark:bg-gray-800 relative overflow-hidden">
        <div className="absolute inset-0 dark:bg-gradient-to-b dark:from-gray-800 dark:to-gray-900 pointer-events-none" />
        <div className="container mx-auto px-4 relative">
          <h2 className="text-3xl font-bold text-center mb-12 text-gray-800 dark:text-white">
            {t('home.awarenessTitle')}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <AwarenessCard
              title="Protecting Marine Life"
              description="Marine animals are suffering from plastic pollution. One small action from you can save them."
              image="https://images.pexels.com/photos/847393/pexels-photo-847393.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2"
            />
            <AwarenessCard
              title="Reducing Ocean Pollution"
              description="Over 8 million tons of plastic enter our oceans every year. Help us reverse this trend."
              image="https://images.pexels.com/photos/802221/pexels-photo-802221.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2"
            />
            <AwarenessCard
              title="Sustainable Technology"
              description="Our smart boats use renewable energy and AI to efficiently clean oceans without harm."
              image="https://images.pexels.com/photos/3651618/pexels-photo-3651618.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2"
            />
          </div>
        </div>
      </section>

      {/* Map Section */}
      <section className="py-16 bg-gray-50 dark:bg-gray-900">
        <div className="container mx-auto px-4">
          <div className="flex flex-col lg:flex-row justify-between items-start mb-8">
            <h2 className="text-3xl font-bold text-gray-800 dark:text-white mb-4 lg:mb-0">
              {t('home.mapTitle')}
            </h2>
            <div className="flex flex-wrap gap-3">
              <button className="px-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-md text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-all duration-300">
                {t('home.findNearestClinic')}
              </button>
              <button className="px-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-md text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-all duration-300">
                {t('home.highestRated')}
              </button>
              <button className="px-4 py-2 bg-primary-600 text-white rounded-md text-sm font-medium hover:bg-primary-700 dark:hover:bg-primary-500 transition-all duration-300 transform hover:scale-105">
                {t('home.viewBoatLocation')}
              </button>
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg dark:shadow-gray-900/50 overflow-hidden h-[500px] border border-gray-200 dark:border-gray-700">
            <InteractiveMap />
          </div>
          <div className="mt-6 text-center">
            <Link 
              to="/live-stream" 
              className="inline-flex items-center text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 font-medium transition-colors duration-300"
            >
              {t('nav.liveStream')}
              <ArrowRight size={16} className="ml-2 transform group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;