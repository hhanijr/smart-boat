import React from 'react';
import { ChevronDown } from 'lucide-react';

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  error?: string;
  options: Array<{ value: string; label: string }>;
}

const Select: React.FC<SelectProps> = ({
  label,
  error,
  options,
  id,
  className = '',
  ...props
}) => {
  return (
    <div className="relative">
      <div className="relative">
        <select
          id={id}
          className={`
            peer
            w-full
            glass-select
            ${error ? 'border-rescue-500 focus:border-rescue-500 focus:ring-rescue-500/20' : ''}
            ${className}
          `}
          {...props}
        >
          <option value="">{label}</option>
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDown className="glass-select-icon" size={20} />
        <label
          htmlFor={id}
          className={`
            absolute
            left-4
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

export default Select;