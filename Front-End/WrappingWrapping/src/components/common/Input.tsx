import React from 'react';
import { theme } from '../../styles/theme';

interface IconInputProps {
  icon?: React.ReactNode;
  placeholder?: string;
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  className?: string;
  type?: string;
  name: string;
  id?: string;
  required?: boolean;
  disabled?: boolean;
}

const IconInput: React.FC<IconInputProps> = ({
  icon,
  placeholder = '',
  value,
  onChange,
  className = '',
  type = 'text',
  name,
  id,
  required = false,
  disabled = false,
}) => {
  return (
    <div
      className={`relative flex items-center w-full
        bg-black/20 rounded-full overflow-hidden px-4
        ${className}
      `}
    >
      {icon && (
        <div
          className={`flex items-center justify-center py-3 bg-transparent opacity-80
        `}
        >
          {icon}
        </div>
      )}

      <input
        name={name}
        id={id}
        required={required}
        disabled={disabled}
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        className={`
          input-field flex-1 border-none outline-none p-3 bg-transparent placeholder-gray-500
          ${icon ? 'pl-2' : ''}
          ${disabled ? 'opacity-50' : ''}
        `}
      />
    </div>
  );
};

export default IconInput;
