import React from 'react';

interface StatsCardProps {
  icon: React.ReactNode;
  title: string;
  value: string;
  description: string;
}

const StatsCard: React.FC<StatsCardProps> = ({ icon, title, value, description }) => {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-card dark:shadow-none border border-gray-200 dark:border-gray-700 p-6 transform hover:scale-105 transition-transform duration-300">
      <div className="flex items-center mb-4">
        <div className="p-3 rounded-full bg-gray-100 dark:bg-gray-700 transition-colors duration-300">
          {icon}
        </div>
      </div>
      <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-2">{title}</h3>
      <p className="text-3xl font-bold text-primary-600 dark:text-primary-400 mb-2">{value}</p>
      <p className="text-gray-600 dark:text-gray-400 text-sm">{description}</p>
    </div>
  );
};

export default StatsCard;