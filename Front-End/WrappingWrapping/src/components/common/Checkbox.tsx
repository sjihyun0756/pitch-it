import { FC } from 'react';
import { theme } from '../../styles/theme';

interface CheckboxProps {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

const Checkbox: FC<CheckboxProps> = ({ label, checked, onChange }) => {
  return (
    <div className="px-1 pb-1 flex items-center">
      <div
        className={`w-5 h-5 cursor-pointer border-2 border-${theme.primary} rounded-sm
          flex items-center justify-center transition-all duration-200
          ${checked ? `bg-${theme.primary}` : `hover:bg-${theme.primary} hover:bg-opacity-30`}`}
        onClick={() => onChange(!checked)}
      >
        {checked && (
          <img
            src="/src/assets/icons/check.svg"
            alt="check"
            className="w-6 h-6"
          />
        )}
      </div>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="sr-only" // 스크린 리더용으로 숨김
      />
      <label
        className="pl-3 my-1 mr-1 cursor-pointer select-none"
        onClick={() => onChange(!checked)}
      >
        {label}
      </label>
    </div>
  );
};

export default Checkbox;
