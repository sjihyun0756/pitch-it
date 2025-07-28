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
        bg-watermelon text-my-white rounded-full border-none
        hover:bg-watermelon-light hover:border-none
        focus:outline-none
        disabled:opacity-50 disabled:hover:bg-watermelon disabled:hover:opacity-50
      `}
    >
      {label}
    </button>
  );
};

export default FilledButton;
