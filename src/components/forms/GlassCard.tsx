import React from 'react';

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  variant?: 'default' | 'solid';
}

const GlassCard: React.FC<GlassCardProps> = ({ 
  children, 
  className = '',
  variant = 'default'
}) => {
  return (
    <div
      className={`
        bg-white dark:bg-gray-800
        border border-gray-200 dark:border-gray-700
        rounded-2xl
        shadow-lg dark:shadow-gray-900/30
        ${className}
      `}
    >
      {children}
    </div>
  );
};

export default GlassCard;