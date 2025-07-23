```js
// Button.tsx
import React from 'react';

interface ButtonProps {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  size?: 'small' | 'medium' | 'large'; // size 정의. 이렇게 안하고 바로 클래스 넣어도 됨
}

const Button: React.FC<ButtonProps> = ({ 
  label, 
  onClick, 
  disabled = false, 
  size = 'medium' 
}) => {
  // 크기별 클래스 정의
  const sizeClasses = {
    small: 'px-2 py-1 text-sm',
    medium: 'px-4 py-2 text-base', 
    large: 'px-6 py-3 text-lg'
  };

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`
        ${sizeClasses[size]}
        bg-blue-500 text-white rounded 
        disabled:opacity-50 disabled:cursor-not-allowed
      `}
    >
      {label}
    </button>
  );
};

export default Button;
```
→ 이런 공통 컴포넌트들은 색상, 내부 패딩, 폰트, round 처리 등만 통일하고 크기는 설정 x