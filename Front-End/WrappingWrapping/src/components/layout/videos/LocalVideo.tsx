// src/components/layout/videos/LocalVideo.tsx

import React, { useEffect, useRef } from 'react';
import { MicOff, VideoOff } from 'lucide-react';
import { theme } from '../../../styles/theme';

interface LocalVideoProps {
  localStream: MediaStream | null;
  onToggleMic?: () => void;
  onToggleVideo?: () => void;
  isMicOn?: boolean;
  isVideoOn?: boolean;
}

export const LocalVideo: React.FC<LocalVideoProps> = ({
  localStream,
  onToggleMic,
  onToggleVideo,
  isMicOn = true,
  isVideoOn = true,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current && localStream) {
      videoRef.current.srcObject = localStream;
    }
  }, [localStream]);

  return (
    <div className="flex-1 flex flex-col justify-center order-1 md:order-1 h-auto">
      <p className="mb-5 text-xl md:text-2xl font-light text-center md:text-center">
        <span className={`text-${theme.primary} font-medium`}>카메라</span> /{' '}
        <span className={`text-${theme.primary} font-medium`}>음성</span> 상태를
        점검하세요.
      </p>

      <div
        className={`w-full max-w-[800px] aspect-video border border-${theme.primary} rounded-3xl flex items-center justify-center mx-auto`}
      >
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="w-full h-full rounded-3xl object-cover"
        />
      </div>

      <div className="relative bottom-4 flex justify-center mt-6 space-x-5 md:space-x-7">
        <button
          onClick={onToggleMic}
          className={`bg-${theme.primary} p-2 rounded-full`}
        >
          <MicOff
            className={`text-${theme.myBlack} w-5 h-5`}
            strokeWidth={2.5}
          />
        </button>
        <button
          onClick={onToggleVideo}
          className={`bg-${theme.primary} p-2 rounded-full`}
        >
          <VideoOff
            className={`text-${theme.myBlack} w-5 h-5`}
            strokeWidth={2.5}
          />
        </button>
      </div>
    </div>
  );
};
