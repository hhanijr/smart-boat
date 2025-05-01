import React from 'react';
import { useFormContext } from 'react-hook-form';
import { ChevronDown, AlertCircle } from 'lucide-react';
import { SelectHTMLAttributes } from 'react';

export interface FormSelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  name: string;
  label: string;
  options: Array<{ value: string; label: string }>;
  icon?: React.ReactNode;
  error?: string;
}

const FormSelect = ({ name, label, options, icon, error, ...props }: FormSelectProps) => {
  const {
    register,
    formState: { errors }
  } = useFormContext();

  const errorMessage = errors[name]?.message as string;

  return (
    <div className="space-y-1">
      <label htmlFor={name} className="block text-sm font-medium text-gray-700 dark:text-gray-300">
        {label}
      </label>
      <div className="relative">
        {icon && (
          <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500">
            {icon}
          </div>
        )}
        <select
          id={name}
          {...register(name)}
          {...props}
          className={`
            block w-full
            ${icon ? 'pl-10' : 'pl-4'}
            pr-10 py-2.5
            bg-white dark:bg-gray-700
            border rounded-md
            appearance-none
            transition-colors
            ${error ? 'border-error-500' : 'border-gray-300 dark:border-gray-600'}
            focus:outline-none focus:ring-2
            focus:ring-primary-500
            focus:border-transparent
            text-gray-900 dark:text-white
          `}
        >
          <option value="" className="dark:bg-gray-700">اختر...</option>
          {options.map(option => (
            <option key={option.value} value={option.value} className="dark:bg-gray-700">
              {option.label}
            </option>
          ))}
        </select>
        <div className="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none">
          {error ? (
            <AlertCircle size={20} className="text-error-500" />
          ) : (
            <ChevronDown size={20} className="text-gray-400 dark:text-gray-500" />
          )}
        </div>
      </div>
      {error && (
        <p className="text-sm text-error-500 dark:text-error-400 mt-1">{errorMessage}</p>
      )}
    </div>
  );
};

export default FormSelect;