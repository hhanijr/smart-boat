import React from 'react';

interface SwitchProps {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
}

const Switch: React.FC<SwitchProps> = ({
  label,
  checked,
  onChange,
  disabled = false
}) => {
  return (
    <label className="inline-flex items-center cursor-pointer">
      <button
        role="switch"
        aria-checked={checked}
        onClick={() => !disabled && onChange(!checked)}
        className={`
          glass-switch
          ${checked ? '!bg-primary-500' : ''}
          ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
        `}
      >
        <span
          className={`
            glass-switch-slider
            ${checked ? 'translate-x-6' : 'translate-x-1'}
          `}
        />
      </button>
      <span className="ml-3 text-sm text-gray-700 dark:text-gray-300">
        {label}
      </span>
    </label>
  );
};

export default Switch;