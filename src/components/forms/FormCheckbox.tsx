import { InputHTMLAttributes } from 'react';
import { useFormContext } from 'react-hook-form';

export interface FormCheckboxProps extends InputHTMLAttributes<HTMLInputElement> {
  name: string;
  label: string;
  error?: string;
}

const FormCheckbox = ({ name, label, error, ...props }: FormCheckboxProps) => {
  const {
    register,
    formState: { errors }
  } = useFormContext();

  const errorMessage = errors[name]?.message as string;

  return (
    <div className="relative">
      <div className="flex items-start">
        <div className="flex items-center h-5">
          <input
            id={name}
            type="checkbox"
            {...register(name)}
            {...props}
            className={`
              h-4 w-4
              rounded
              border
              ${error ? 'border-error-500' : 'border-gray-300 dark:border-gray-600'}
              text-primary-600
              focus:ring-2
              focus:ring-primary-500
              focus:border-transparent
              bg-white
              dark:bg-gray-700
            `}
          />
        </div>
        <div className="ml-3 text-sm">
          <label htmlFor={name} className="font-medium text-gray-700 dark:text-gray-200">
            {label}
          </label>
        </div>
      </div>
      {errorMessage && (
        <p className="mt-1 text-sm text-error-500">{errorMessage}</p>
      )}
    </div>
  );
};

export default FormCheckbox;