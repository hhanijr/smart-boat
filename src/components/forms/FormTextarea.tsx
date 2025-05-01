import React, { TextareaHTMLAttributes } from 'react';
import { useFormContext } from 'react-hook-form';
import { AlertCircle } from 'lucide-react';

export interface FormTextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  name: string;
  label: string;
  error?: string;
}

const FormTextarea = ({ name, label, error, ...props }: FormTextareaProps) => {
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
        <textarea
          id={name}
          {...register(name)}
          {...props}
          className={`
            block w-full
            px-4 py-2.5
            bg-white dark:bg-gray-700
            border rounded-md
            transition-colors
            ${error ? 'border-error-500' : 'border-gray-300 dark:border-gray-600'}
            focus:outline-none focus:ring-2 focus:ring-primary-500
            placeholder:text-gray-400 dark:placeholder:text-gray-500
            text-gray-900 dark:text-white
            resize-y
            min-h-[100px]
          `}
        />
        {error && (
          <div className="absolute right-3 top-3 text-error-500">
            <AlertCircle size={20} />
          </div>
        )}
      </div>
      {errorMessage && (
        <p className="text-sm text-error-500 dark:text-error-400 mt-1">{errorMessage}</p>
      )}
    </div>
  );
};

export default FormTextarea;