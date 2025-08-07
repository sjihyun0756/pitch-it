// src/components/layouts/videos/VideoGrid.tsx

import React, { useEffect, useRef } from 'react';
import { OverlayScrollbarsComponent } from 'overlayscrollbars-react';
import { theme } from '../../../styles/theme';
import 'overlayscrollbars/overlayscrollbars.css';

interface VideoGridProps {
  remoteStreams: Map<string, MediaStream>;
  myKey: string;
  participants: string[];
}

export const VideoGrid: React.FC<VideoGridProps> = ({
  remoteStreams,
  myKey,
  participants,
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

  return (
    <div className="w-full lg:w-[25%] order-2 lg:order-1 flex justify-center items-center">
      <OverlayScrollbarsComponent
        options={{ scrollbars: { theme: 'os-theme-dark' } }}
        className="w-full max-w-full overflow-x-auto md:overflow-visible"
      >
        <div className="flex flex-row lg:flex-col gap-4 px-1 pb-2 min-w-max justify-center">
          {otherParticipants.map((participantId) => (
            <div
              key={participantId}
              className={`border border-${theme.primary} rounded-2xl w-[150px] h-[90px] flex items-center justify-center`}
            >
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
          ))}
        </div>
      </OverlayScrollbarsComponent>
    </div>
  );
};
