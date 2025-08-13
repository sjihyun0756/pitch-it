// src/components/layout/videos/LocalVideo.tsx

import React, { useEffect, useRef } from 'react';
import { theme } from '../../../styles/theme';

interface LocalVideoProps {
  localStream: MediaStream | null;
}

export const LocalVideo: React.FC<LocalVideoProps> = ({
  localStream,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current && localStream) {
      videoRef.current.srcObject = localStream;
    }
  }, [localStream]);

  return (
    <div className="flex-1 flex flex-col justify-center order-1 md:order-1 h-auto">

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
    </div>
  );
};
