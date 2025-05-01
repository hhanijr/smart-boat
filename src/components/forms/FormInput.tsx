import React from 'react';
import { useFormContext } from 'react-hook-form';
import { AlertCircle } from 'lucide-react';
import { InputHTMLAttributes } from 'react';

export interface FormInputProps extends InputHTMLAttributes<HTMLInputElement> {
  name: string;
  label: string;
  icon?: React.ReactNode;
  error?: string;
}

const FormInput: React.FC<FormInputProps> = ({
  name,
  label,
  icon,
  type = 'text',
  error,
  ...props
}) => {
  const {
    register,
    formState: { errors }
  } = useFormContext();

  const errorMessage = errors[name]?.message as string;

  // Determine autocomplete value based on input type and name
  const getAutocompleteValue = () => {
    switch (type) {
      case 'email':
        return 'email';
      case 'tel':
        return 'tel';
      case 'number':
        if (name === 'cardNumber') return 'cc-number';
        if (name === 'cvv') return 'cc-csc';
        if (name === 'expiryDate') return 'cc-exp';
        if (name === 'amount') return 'transaction-amount';
        return 'off';
      default:
        if (name === 'name') return 'name';
        if (name === 'username') return 'username';
        if (name === 'password') return 'current-password';
        if (name === 'newPassword') return 'new-password';
        if (name === 'confirmPassword') return 'new-password';
        if (name === 'address') return 'street-address';
        if (name === 'city') return 'address-level2';
        if (name === 'state') return 'address-level1';
        if (name === 'zip') return 'postal-code';
        if (name === 'country') return 'country';
        if (name === 'phone') return 'tel';
        return 'off';
    }
  };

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
        <input
          id={name}
          type={type}
          autoComplete={getAutocompleteValue()}
          {...register(name)}
          {...props}
          className={`
            block w-full
            ${icon ? 'pl-10' : 'pl-4'}
            pr-10 py-2.5
            bg-white dark:bg-gray-700
            border rounded-md
            transition-colors
            ${error ? 'border-error-500 focus:border-error-500 focus:ring-error-500/20' : 'border-gray-300 dark:border-gray-600 focus:border-primary-500 focus:ring-primary-500/20 dark:focus:border-primary-400 dark:focus:ring-primary-400/20'}
            focus:outline-none focus:ring-2
            placeholder:text-gray-400 dark:placeholder:text-gray-500
            text-gray-900 dark:text-white
          `}
        />
        {error && (
          <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-error-500">
            <AlertCircle size={20} />
          </div>
        )}
      </div>
      {error && (
        <p className="text-sm text-error-500 dark:text-error-400 mt-1">{error}</p>
      )}
    </div>
  );
};

export default FormInput;