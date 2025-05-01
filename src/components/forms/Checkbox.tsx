import React from 'react';

interface CheckboxProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
}

const Checkbox: React.FC<CheckboxProps> = ({
  label,
  id,
  className = '',
  ...props
}) => {
  return (
    <div className="flex items-center">
      <input
        type="checkbox"
        id={id}
        className={`
          glass-checkbox
          ${className}
        `}
        {...props}
      />
      <label
        htmlFor={id}
        className="ml-2 block text-sm text-gray-700 dark:text-gray-300"
      >
        {label}
      </label>
    </div>
  );
};

export default Checkbox;