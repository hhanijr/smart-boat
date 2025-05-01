import React from 'react';
import { ArrowRight } from 'lucide-react';

interface AwarenessCardProps {
  title: string;
  description: string;
  image: string;
}

const AwarenessCard: React.FC<AwarenessCardProps> = ({ title, description, image }) => {
  return (
    <div className="relative group overflow-hidden rounded-lg shadow-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 transition-all duration-300 hover:shadow-xl dark:hover:shadow-gray-900/30">
      <div 
        className="h-48 bg-cover bg-center relative"
        style={{ backgroundImage: `url(${image})` }}
      >
        <div className="absolute inset-0 bg-black/20 dark:bg-black/40 group-hover:bg-black/30 dark:group-hover:bg-black/50 transition-colors duration-300" />
      </div>
      <div className="p-6 dark:bg-gray-800/95">
        <h3 className="text-xl font-semibold text-gray-800 dark:text-gray-100 mb-2">{title}</h3>
        <p className="text-gray-600 dark:text-gray-300 mb-4">{description}</p>
        <button className="inline-flex items-center text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 font-medium transition-colors duration-300">
          Learn More
          <ArrowRight size={16} className="ml-2 group-hover:translate-x-1 transition-transform" />
        </button>
      </div>
    </div>
  );
};

export default AwarenessCard;