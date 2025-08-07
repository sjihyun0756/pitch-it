// src/pages/Loading.tsx

import React from 'react';
import { theme } from '../styles/theme';

export const LoadingScreen: React.FC = () => {
  return (
    <div
      className={`min-h-screen w-full bg-${theme.myBlack} text-${theme.myWhite} flex items-center justify-center`}
    >
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 border-4 border-gray-600 border-t-primary rounded-full animate-spin"></div>
        <div className="text-xl">로딩 중...</div>
      </div>
    </div>
  );
};
