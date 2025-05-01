import React from 'react';

interface FloatingInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  icon?: React.ReactNode;
  error?: string;
}

const FloatingInput: React.FC<FloatingInputProps> = ({
  label,
  icon,
  error,
  id,
  className = '',
  ...props
}) => {
  return (
    <div className="relative">
      <div className="relative">
        {icon && (
          <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 transition-colors peer-focus:text-primary-500">
            {icon}
          </div>
        )}
        <input
          id={id}
          className={`
            peer
            w-full
            px-4 ${icon ? 'pl-10' : ''}
            py-3
            futuristic-input
            text-gray-900 dark:text-white
            placeholder-transparent
            ${error ? 'border-rescue-500 focus:border-rescue-500 focus:ring-rescue-500/20' : ''}
            ${className}
          `}
          placeholder={label}
          {...props}
        />
        <label
          htmlFor={id}
          className={`
            absolute
            left-4 ${icon ? 'left-10' : ''}
            -top-2.5
            bg-white dark:bg-gray-900
            px-1
            text-sm
            transition-all
            peer-placeholder-shown:text-base
            peer-placeholder-shown:text-gray-500
            peer-placeholder-shown:top-3.5
            peer-focus:-top-2.5
            peer-focus:text-sm
            peer-focus:text-primary-500
            ${error ? 'text-rescue-500 peer-focus:text-rescue-500' : 'text-gray-600'}
          `}
        >
          {label}
        </label>
      </div>
      {error && (
        <p className="mt-1 text-sm text-rescue-500">{error}</p>
      )}
    </div>
  );
};

export default FloatingInput;