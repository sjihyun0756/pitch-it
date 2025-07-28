interface LinedButtonProps {
  label: string;
  onClick?: () => void;
  disabled?: boolean;
  size?: string;
}

const LinedButton: React.FC<LinedButtonProps> = ({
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
        text-watermelon border border-watermelon rounded-full
        hover:bg-watermelon hover:border-watermelon hover:bg-opacity-10
        focus:outline-none
      disabled:border-watermelon disabled:border-opacity-50 disabled:text-watermelon disabled:text-opacity-50 disabled:hover:bg-transparent
      `}
    >
      {label}
    </button>
  );
};

export default LinedButton;
