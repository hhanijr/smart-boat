import React from 'react';

interface RadioProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
}

const Radio: React.FC<RadioProps> = ({
  label,
  id,
  className = '',
  ...props
}) => {
  return (
    <div className="flex items-center">
      <input
        type="radio"
        id={id}
        className={`
          glass-radio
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

export default Radio;