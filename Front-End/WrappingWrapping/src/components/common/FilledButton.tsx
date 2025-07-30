import { theme } from '../../styles/theme';

interface FilledButtonProps {
  label: string;
  onClick?: () => void;
  disabled?: boolean;
  size?: string;
}

const FilledButton: React.FC<FilledButtonProps> = ({
  label,
  onClick,
  disabled = false,
  size = null,
}) => {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`
        ${size}
        bg-${theme.primary} text-${theme.myWhite} rounded-full border border-transparent
        hover:bg-${theme.primaryLight} hover:border-transparent
        focus:outline-none
        disabled:opacity-50 disabled:hover:bg-${theme.primary} disabled:hover:opacity-50
      `}
    >
      {label}
    </button>
  );
};

export default FilledButton;
