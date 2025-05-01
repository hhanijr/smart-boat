import React from 'react';

interface GradientButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  variant?: 'primary' | 'rescue' | 'ocean' | 'neon';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  glass?: boolean;
}

const GradientButton: React.FC<GradientButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  glass = false,
  className = '',
  ...props
}) => {
  const baseClasses = 'relative overflow-hidden rounded-lg font-medium transition-all duration-300';
  
  const gradients = {
    primary: 'bg-gradient-to-r from-primary-500 via-primary-600 to-ocean-500 dark:from-primary-600 dark:via-primary-700 dark:to-ocean-600',
    rescue: 'bg-gradient-to-r from-rescue-500 via-rescue-600 to-primary-500 dark:from-rescue-600 dark:via-rescue-700 dark:to-primary-600',
    ocean: 'bg-gradient-to-r from-ocean-500 via-ocean-600 to-primary-500 dark:from-ocean-600 dark:via-ocean-700 dark:to-primary-600',
    neon: 'bg-gradient-to-r from-neon-500 via-neon-600 to-primary-500 dark:from-neon-600 dark:via-neon-700 dark:to-primary-600'
  };

  const shadows = {
    primary: 'shadow-glow dark:shadow-glow-ocean hover:shadow-glow-ocean dark:hover:shadow-glow',
    rescue: 'shadow-glow-rescue dark:shadow-glow hover:shadow-glow dark:hover:shadow-glow-rescue',
    ocean: 'shadow-glow-ocean dark:shadow-glow hover:shadow-glow dark:hover:shadow-glow-ocean',
    neon: 'shadow-glow-neon dark:shadow-glow hover:shadow-glow dark:hover:shadow-glow-neon'
  };

  const sizes = {
    sm: 'px-4 py-2 text-sm',
    md: 'px-6 py-3 text-base',
    lg: 'px-8 py-4 text-lg'
  };

  return (
    <button
      className={`
        ${baseClasses}
        ${glass ? 'glass-button dark:bg-gray-800 dark:border-gray-700' : gradients[variant]}
        ${!glass && shadows[variant]}
        ${sizes[size]}
        ${fullWidth ? 'w-full' : ''}
        ${className}
        ${glass ? 'text-primary-600 dark:text-primary-400' : 'text-white'}
        transform hover:scale-105
        disabled:opacity-50 disabled:cursor-not-allowed
        group
      `}
      {...props}
    >
      {children}
      <div className={`
        absolute inset-0 
        ${glass ? 'bg-primary-500/10 dark:bg-primary-400/10' : 'bg-white/20'} 
        opacity-0 
        group-hover:opacity-100 
        transition-opacity 
        duration-300
      `}></div>
    </button>
  );
};

export default GradientButton;