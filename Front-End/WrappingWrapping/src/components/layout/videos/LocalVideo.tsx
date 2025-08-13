// src/components/layout/videos/LocalVideo.tsx

import React, { useEffect, useRef } from 'react';
import { theme } from '../../../styles/theme';

interface LocalVideoProps {
  localStream: MediaStream | null;
  className?: string;
  userId?: string; // 사용자 ID 추가
  isCurrentSpeaker?: boolean; // 현재 발표자 여부
}

export const LocalVideo: React.FC<LocalVideoProps> = ({
  localStream,
  className = '',
  userId,
  isCurrentSpeaker = false,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current && localStream) {
      videoRef.current.srcObject = localStream;
    }
  }, [localStream]);

  return (
    <div className="w-full h-full flex flex-col justify-center">

      <div
        className={`w-full h-full border-2 border-${theme.primary} rounded-xl flex items-center justify-center ${className} relative bg-black`}
      >
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="w-full h-full rounded-xl object-cover"
        />
        
        {/* 사용자 ID 표시 */}
        {userId && (
          <div className={`absolute top-4 left-4 px-3 py-1 rounded-full text-sm font-medium shadow-lg ${
            isCurrentSpeaker 
              ? 'bg-blue-600 text-white' 
              : 'bg-gray-700 text-white'
          }`}>
            👤 {userId}
            {isCurrentSpeaker && ' 🎤'}
          </div>
        )}
        
        {/* 스트림 상태 표시 */}
        <div className={`absolute top-4 right-4 px-2 py-1 rounded text-xs font-medium shadow-lg ${
          localStream ? 'bg-green-600 text-white' : 'bg-red-600 text-white'
        }`}>
          {localStream ? '●' : '○'}
        </div>
      </div>
    </div>
  );
};
