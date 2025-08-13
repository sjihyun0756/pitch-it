// src/components/layouts/videos/VideoGrid.tsx

import React, { useEffect, useRef } from 'react';
import { OverlayScrollbarsComponent } from 'overlayscrollbars-react';
import { theme } from '../../../styles/theme';
import 'overlayscrollbars/overlayscrollbars.css';

interface VideoGridProps {
  remoteStreams: Map<string, MediaStream>;
  myKey: string;
  participants: string[];
  currentSpeakerId?: number | null;
  isPresentationActive?: boolean;
}

export const VideoGrid: React.FC<VideoGridProps> = ({
  remoteStreams,
  myKey,
  participants,
  currentSpeakerId,
  isPresentationActive,
}) => {
  const videoRefs = useRef<Map<string, HTMLVideoElement>>(new Map());

  useEffect(() => {
    // 스트림이 업데이트될 때마다 비디오 엘리먼트에 연결
    remoteStreams.forEach((stream, participantId) => {
      const videoElement = videoRefs.current.get(participantId);
      if (videoElement && videoElement.srcObject !== stream) {
        videoElement.srcObject = stream;
      }
    });
  }, [remoteStreams]);

  const otherParticipants = participants.filter(
    (id) => id.toString() !== myKey.toString(),
  );

  // 현재 발표자를 찾아서 첫 번째로 배치
  const sortedParticipants = [...otherParticipants].sort((a, b) => {
    if (isPresentationActive && currentSpeakerId) {
      const aIsCurrentSpeaker = Number(a) === currentSpeakerId;
      const bIsCurrentSpeaker = Number(b) === currentSpeakerId;
      
      if (aIsCurrentSpeaker && !bIsCurrentSpeaker) return -1;
      if (!aIsCurrentSpeaker && bIsCurrentSpeaker) return 1;
    }
    return 0;
  });

  return (
    <div className="w-full lg:w-[25%] order-2 lg:order-1 flex justify-center items-center">
      <OverlayScrollbarsComponent
        options={{ scrollbars: { theme: 'os-theme-dark' } }}
        className="w-full max-w-full overflow-x-auto md:overflow-visible"
      >
        <div className="flex flex-row lg:flex-col gap-4 px-1 pb-2 min-w-max justify-center">
          {sortedParticipants.map((participantId) => {
            const isCurrentSpeaker = isPresentationActive && Number(participantId) === currentSpeakerId;
            
            return (
              <div
                key={participantId}
                className={`border-2 rounded-2xl w-[150px] h-[90px] flex items-center justify-center transition-all duration-300 ${
                  isCurrentSpeaker 
                    ? `border-${theme.primary} bg-${theme.primary} bg-opacity-20 shadow-lg scale-105` 
                    : `border-${theme.primary} border-opacity-50`
                }`}
              >
                {isCurrentSpeaker && (
                  <div className={`absolute -top-2 -right-2 bg-${theme.primary} text-white text-xs px-2 py-1 rounded-full z-10`}>
                    🎤
                  </div>
                )}
                <video
                  ref={(el) => {
                    if (el) {
                      videoRefs.current.set(participantId.toString(), el);
                    }
                  }}
                  autoPlay
                  playsInline
                  className="w-full h-full object-cover rounded-2xl"
                />
              </div>
            );
          })}
        </div>
      </OverlayScrollbarsComponent>
    </div>
  );
};
