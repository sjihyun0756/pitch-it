// src/components/layout/videos/VideoSmallLists.tsx

import { useEffect, useRef } from 'react';
import type { VideoTrackInfo } from '../../../types/interfaces/rooms';
import { getIndexByParticipantId } from '../../../utils/roomUtils';
import { useRoomStore } from '../../../stores/useRoomStore';

interface VideoSmallListsProps {
  videoTracks: VideoTrackInfo[];
  myKey?: string; // 현재 사용자 식별자
}

const VideoSmallLists = ({ videoTracks, myKey }: VideoSmallListsProps) => {
  return (
    <div>
      <div className="flex flex-wrap gap-4 justify-center">
        {videoTracks.map((track) => (
          <VideoSmallItem key={track.trackSid} track={track} myKey={myKey} />
        ))}
      </div>
    </div>
  );
};

// 개별 비디오 아이템 컴포넌트
const VideoSmallItem = ({
  track,
  myKey,
}: {
  track: VideoTrackInfo;
  myKey?: string;
}) => {
  const { myParticipantId } = useRoomStore();
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (!videoRef.current || !track.track) return;

    track.track.attach(videoRef.current);
    return () => track.track.detach();
  }, [track.track]);

  // 여러 방법으로 본인 확인
  const isMe =
    track.participantIdentity === myKey || // LiveKit의 myKey와 비교
    track.participantIdentity === myParticipantId || // 스토어의 ID와 비교
    track.participantIdentity.toString() === myParticipantId || // 문자열 변환 후 비교
    track.type === 'local'; // 로컬 트랙이면 본인

  console.log('디버깅:', {
    participantIdentity: track.participantIdentity,
    myKey,
    myParticipantId,
    isMe,
    trackType: track.type,
  });

  return (
    <div className="mb-4">
      <div style={{ fontSize: 12, marginBottom: 4 }}>
        {getIndexByParticipantId(track.participantIdentity) + 1}번 참가자
        {isMe && <span className="text-watermelon font-bold"> (나)</span>}
      </div>
      <video
        ref={videoRef}
        className="w-[150px] h-[100px] scale-x-[-1] bg-black rounded"
        style={{ objectFit: 'cover' }}
        autoPlay
        playsInline
        muted
      />
    </div>
  );
};

export default VideoSmallLists;
