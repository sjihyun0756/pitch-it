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
  excludeCurrentSpeaker?: boolean; // 현재 발표자를 제외할지 여부
}

export const VideoGrid: React.FC<VideoGridProps> = ({
  remoteStreams,
  myKey,
  participants,
  currentSpeakerId,
  isPresentationActive,
  excludeCurrentSpeaker = false,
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

  // excludeCurrentSpeaker가 true인 경우 현재 발표자 제외
  const filteredParticipants = excludeCurrentSpeaker && isPresentationActive && currentSpeakerId
    ? otherParticipants.filter(id => Number(id) !== currentSpeakerId)
    : otherParticipants;

  // 현재 발표자를 찾아서 첫 번째로 배치 (excludeCurrentSpeaker가 false인 경우에만)
  const sortedParticipants = excludeCurrentSpeaker 
    ? filteredParticipants
    : [...filteredParticipants].sort((a, b) => {
        if (isPresentationActive && currentSpeakerId) {
          const aIsCurrentSpeaker = Number(a) === currentSpeakerId;
          const bIsCurrentSpeaker = Number(b) === currentSpeakerId;
          
          if (aIsCurrentSpeaker && !bIsCurrentSpeaker) return -1;
          if (!aIsCurrentSpeaker && bIsCurrentSpeaker) return 1;
        }
        return 0;
      });

  return (
    <div className="w-full h-full flex justify-center items-start">
      <div className="w-full h-full border-2 border-gray-600 rounded-lg bg-gray-900 p-3">
        <div className="text-sm text-gray-300 mb-3 font-medium">
          참여자 ({filteredParticipants.length}명)
        </div>
        <OverlayScrollbarsComponent
          options={{ scrollbars: { theme: 'os-theme-dark' } }}
          className="w-full h-full overflow-y-auto"
        >
          <div className="grid grid-cols-2 lg:grid-cols-1 gap-3 lg:gap-4 p-2">
          {sortedParticipants.map((participantId) => {
            const isCurrentSpeaker = isPresentationActive && Number(participantId) === currentSpeakerId;
            
            return (
              <div
                key={participantId}
                className={`border-2 rounded-2xl w-full h-20 lg:h-20 flex items-center justify-center transition-all duration-300 relative ${
                  isCurrentSpeaker 
                    ? `border-${theme.primary} bg-${theme.primary} bg-opacity-20 shadow-lg scale-105` 
                    : `border-${theme.primary} border-opacity-50`
                }`}
              >
                {/* 사용자 ID 표시 */}
                <div className="absolute top-1 left-1 px-2 py-1 rounded text-xs font-medium bg-black bg-opacity-70 text-white z-10">
                  👤 {participantId}
                </div>
                
                {/* 현재 발표자 표시 */}
                {isCurrentSpeaker && (
                  <div className={`absolute -top-2 -right-2 bg-${theme.primary} text-white text-xs px-2 py-1 rounded-full z-10`}>
                    🎤
                  </div>
                )}
                
                {/* 스트림 상태 표시 */}
                <div className={`absolute bottom-1 right-1 px-2 py-1 rounded text-xs font-medium ${
                  remoteStreams.has(participantId) ? 'bg-green-600 text-white' : 'bg-red-600 text-white'
                }`}>
                  {remoteStreams.has(participantId) ? '●' : '○'}
                </div>
                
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
    </div>
  );
};
